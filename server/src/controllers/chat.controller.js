import * as chatService from '../services/chat.service.js';
import { startConversationSchema, sendMessageSchema } from '../validators/chat.validator.js';

function validate(schema, data) {
  return schema.safeParse(data ?? {});
}

// GET /api/chat/conversations
export async function getMyConversations(req, res, next) {
  try {
    const conversations = await chatService.getMyConversations(req.user._id);
    res.json(conversations);
  } catch (error) {
    next(error);
  }
}

// POST /api/chat/conversations   { username }
export async function startConversation(req, res, next) {
  try {
    const result = validate(startConversationSchema, req.body);

    if (!result.success) {
      return res.status(400).json({ message: 'Invalid data', errors: result.error.issues });
    }

    const conversation = await chatService.startConversation(req.user._id, result.data.username);
    res.json(conversation);
  } catch (error) {
    next(error);
  }
}

// GET /api/chat/conversations/:id/messages?before=<messageId>
export async function getMessages(req, res, next) {
  try {
    const before = typeof req.query.before === 'string' ? req.query.before : undefined;
    const data = await chatService.getMessages(req.params.id, req.user._id, before);
    res.json(data);
  } catch (error) {
    next(error);
  }
}

// POST /api/chat/conversations/:id/messages   { text }
export async function sendMessage(req, res, next) {
  try {
    const result = validate(sendMessageSchema, req.body);

    if (!result.success) {
      return res.status(400).json({ message: 'Invalid data', errors: result.error.issues });
    }

    const message = await chatService.sendMessage(req.params.id, req.user._id, result.data.text);
    res.status(201).json(message);
  } catch (error) {
    next(error);
  }
}

// GET /api/chat/unread-count
export async function getUnreadCount(req, res, next) {
  try {
    const count = await chatService.getUnreadCount(req.user._id);
    res.json({ count });
  } catch (error) {
    next(error);
  }
}

// POST /api/chat/conversations/:id/read
export async function markAsRead(req, res, next) {
  try {
    const result = await chatService.markAsRead(req.params.id, req.user._id);
    res.json(result);
  } catch (error) {
    next(error);
  }
}
