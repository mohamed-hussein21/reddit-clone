import mongoose from 'mongoose';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { getIO } from '../sockets/index.js';

const MESSAGES_PAGE_SIZE = 30;
const publicUserFields = 'username displayName avatar karma';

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
function toSummary(conversation, userId, lastMessage = null, unreadCount = 0) {
  const other = conversation.participants.find((p) => String(p._id) !== String(userId));

  return {
    _id: conversation._id,
    otherUser: other ?? null,
    lastMessage,
    lastMessageAt: conversation.lastMessageAt,
    unreadCount,
  };
}

// Messages someone else sent that this user has not read yet
function unreadFilter(userId) {
  return { sender: { $ne: userId }, readBy: { $ne: userId } };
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

  const [lastMessage, unreadCount] = await Promise.all([
    Message.findOne({ conversation: conversation._id })
      .sort({ createdAt: -1 })
      .select('text sender createdAt'),
    Message.countDocuments({ conversation: conversation._id, ...unreadFilter(userId) }),
  ]);

  return toSummary(conversation, userId, lastMessage, unreadCount);
}

// My conversations, the most recent first, each with its last message
export async function getMyConversations(userId) {
  const conversations = await Conversation.find({ participants: userId })
    .sort({ lastMessageAt: -1 })
    .limit(50)
    .populate('participants', publicUserFields);

  const ids = conversations.map((c) => c._id);

  const [lastMessages, unreadGroups] = await Promise.all([
    Promise.all(
      ids.map((id) =>
        Message.findOne({ conversation: id })
          .sort({ createdAt: -1 })
          .select('text sender createdAt')
      )
    ),
    // One query for all conversations: { _id: conversationId, count }
    Message.aggregate([
      { $match: { conversation: { $in: ids }, ...unreadFilter(userId) } },
      { $group: { _id: '$conversation', count: { $sum: 1 } } },
    ]),
  ]);

  const unreadByConversation = new Map(unreadGroups.map((g) => [String(g._id), g.count]));

  return conversations.map((c, i) =>
    toSummary(c, userId, lastMessages[i], unreadByConversation.get(String(c._id)) ?? 0)
  );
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
    .select('conversation sender text readBy createdAt');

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
    readBy: [],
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

// Total unread messages in all my conversations (the badge next to "Chat")
export async function getUnreadCount(userId) {
  const conversationIds = await Conversation.find({ participants: userId }).distinct('_id');

  return Message.countDocuments({
    conversation: { $in: conversationIds },
    ...unreadFilter(userId),
  });
}

// I opened the conversation: mark the other user's messages as read by me,
// then tell both users in real time (the sender shows "Seen", my other tabs clear their badge)
export async function markAsRead(conversationId, userId) {
  const conversation = await findMyConversation(conversationId, userId);

  const result = await Message.updateMany(
    { conversation: conversation._id, ...unreadFilter(userId) },
    { $addToSet: { readBy: userId } }
  );

  if (result.modifiedCount > 0) {
    const io = getIO();
    if (io) {
      for (const participant of conversation.participants) {
        io.to(`user:${participant}`).emit('conversation:read', {
          conversation: conversation._id,
          readerId: userId,
        });
      }
    }
  }

  return { marked: result.modifiedCount };
}
