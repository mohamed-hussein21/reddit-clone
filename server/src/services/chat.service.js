import mongoose from 'mongoose';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { getIO } from '../sockets/index.js';

const MESSAGES_PAGE_SIZE = 30;
const publicUserFields = 'username displayName avatar';

// Same key for (A, B) and (B, A)
function makeKey(idA, idB) {
  return [String(idA), String(idB)].sort().join('_');
}

// Conversation the user is part of, or 404 (we never say "it exists but it is not yours")
async function findMyConversation(conversationId, userId) {
  if (!mongoose.isValidObjectId(conversationId)) {
    throw new ApiError(400, 'Invalid conversation id');
  }

  const conversation = await Conversation.findOne({
    _id: conversationId,
    participants: userId,
  });

  if (!conversation) {
    throw new ApiError(404, 'Conversation not found');
  }

  return conversation;
}

// Shape sent to the client: the other user instead of the participants array
function toSummary(conversation, userId, lastMessage = null) {
  const other = conversation.participants.find((p) => String(p._id) !== String(userId));

  return {
    _id: conversation._id,
    otherUser: other ?? null,
    lastMessage,
    lastMessageAt: conversation.lastMessageAt,
  };
}

// Open the conversation with a user (create it the first time)
export async function startConversation(userId, username) {
  const other = await User.findOne({ username }).select('_id');

  if (!other) {
    throw new ApiError(404, 'User not found');
  }

  if (other._id.equals(userId)) {
    throw new ApiError(400, 'You cannot chat with yourself');
  }

  const participantsKey = makeKey(userId, other._id);

  // upsert: find it, or create it in the same atomic operation
  const conversation = await Conversation.findOneAndUpdate(
    { participantsKey },
    { $setOnInsert: { participants: [userId, other._id], participantsKey } },
    { new: true, upsert: true }
  ).populate('participants', publicUserFields);

  const lastMessage = await Message.findOne({ conversation: conversation._id })
    .sort({ createdAt: -1 })
    .select('text sender createdAt');

  return toSummary(conversation, userId, lastMessage);
}

// My conversations, the most recent first, each with its last message
export async function getMyConversations(userId) {
  const conversations = await Conversation.find({ participants: userId })
    .sort({ lastMessageAt: -1 })
    .limit(50)
    .populate('participants', publicUserFields);

  const lastMessages = await Promise.all(
    conversations.map((c) =>
      Message.findOne({ conversation: c._id })
        .sort({ createdAt: -1 })
        .select('text sender createdAt')
    )
  );

  return conversations.map((c, i) => toSummary(c, userId, lastMessages[i]));
}

// Messages of a conversation, newest page first.
// ?before=<messageId> loads the older page (cursor pagination).
export async function getMessages(conversationId, userId, before) {
  await findMyConversation(conversationId, userId);

  const filter = { conversation: conversationId };

  if (before) {
    if (!mongoose.isValidObjectId(before)) {
      throw new ApiError(400, 'Invalid cursor');
    }
    filter._id = { $lt: before };
  }

  const messages = await Message.find(filter)
    .sort({ _id: -1 })
    .limit(MESSAGES_PAGE_SIZE + 1)
    .select('conversation sender text createdAt');

  const hasMore = messages.length > MESSAGES_PAGE_SIZE;
  if (hasMore) messages.pop();

  // Oldest first, the order a chat window shows them
  return { messages: messages.reverse(), hasMore };
}

// Save the message, then push it in real time to both users
export async function sendMessage(conversationId, userId, text) {
  const conversation = await findMyConversation(conversationId, userId);

  const message = await Message.create({
    conversation: conversation._id,
    sender: userId,
    text,
  });

  conversation.lastMessageAt = message.createdAt;
  await conversation.save();

  const payload = {
    _id: message._id,
    conversation: message.conversation,
    sender: message.sender,
    text: message.text,
    createdAt: message.createdAt,
  };

  // Each user's sockets are in the room "user:<id>" (see sockets/index.js).
  // Sending to the sender too keeps their other open tabs up to date.
  const io = getIO();
  if (io) {
    for (const participant of conversation.participants) {
      io.to(`user:${participant}`).emit('message:new', payload);
    }
  }

  return payload;
}
