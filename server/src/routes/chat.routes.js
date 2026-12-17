import { Router } from 'express';
import { protect } from '../middlewares/auth.js';
import {
  getMyConversations,
  startConversation,
  getMessages,
  sendMessage,
  getUnreadCount,
  markAsRead,
} from '../controllers/chat.controller.js';

// Mounted on /api/chat. Every chat endpoint needs a logged-in user.
const router = Router();

router.use(protect);

router.get('/conversations', getMyConversations);
router.post('/conversations', startConversation);
router.get('/conversations/:id/messages', getMessages);
router.post('/conversations/:id/messages', sendMessage);
router.post('/conversations/:id/read', markAsRead);
router.get('/unread-count', getUnreadCount);

export default router;
