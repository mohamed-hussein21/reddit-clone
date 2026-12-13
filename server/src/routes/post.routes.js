
import { Router } from 'express';

import { voteOnPost, getPostVote } from '../controllers/vote.controller.js';
import {
    createPost,
    getPostById,
    updatePost,
    deletePost
} from '../controllers/post.controller.js';
import { summarizePost } from '../controllers/ai.controller.js';
import {
    getHomeFeed,
    getPopularFeed
} from '../controllers/feed.controller.js';

import { protect, optionalAuth } from '../middlewares/auth.js';
import { upload } from '../middlewares/upload.js';
import { isOwner } from '../middlewares/isOwner.js';
import { aiLimiter } from '../middlewares/rateLimiter.js';

const router = Router();

router.get('/feed', protect, getHomeFeed);
router.get('/popular', getPopularFeed);

router.post('/', protect, upload.single('image'), createPost);

// optionalAuth allows guests to access public and restricted posts.
// Private community access is checked inside the service.
router.get('/:id', optionalAuth, getPostById);

router.patch('/:id', protect, isOwner, upload.single('image'), updatePost);
router.delete('/:id', protect, isOwner, deletePost);

router.post('/:id/summary', protect, aiLimiter, summarizePost);
router.post('/:id/vote', protect, voteOnPost);
router.get('/:id/vote', protect, getPostVote);

export default router;
