import { Router } from 'express';
import { protect } from '../middlewares/auth.js';
import { isModerator, isCommunityOwner } from '../middlewares/isModerator.js';
import {
  getModerators,
  removePost,
  removeComment,
  addModerator,
  removeModerator,
  transferOwnership,
  searchMembers,
} from '../controllers/moderation.controller.js';

// Mounted on /api/communities (next to community.routes.js)
const router = Router();

router.get('/:id/moderators', getModerators);
router.get('/:id/members/search', protect, isCommunityOwner, searchMembers);
router.post('/:id/moderators', protect, isCommunityOwner, addModerator);
router.delete('/:id/moderators/:userId', protect, isCommunityOwner, removeModerator);
router.patch('/:id/owner', protect, isCommunityOwner, transferOwnership);

router.delete('/:id/mod/posts/:postId', protect, isModerator, removePost);
router.delete('/:id/mod/comments/:commentId', protect, isModerator, removeComment);

export default router;
