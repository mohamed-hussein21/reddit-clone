import * as moderationService from '../services/moderation.service.js';
import { targetUserSchema } from '../validators/moderation.validator.js';

// DELETE /api/communities/:id/mod/posts/:postId
export async function removePost(req, res, next) {
  try {
    await moderationService.removePost(req.community, req.params.postId);

    res.json({ message: 'Post removed by moderator' });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/communities/:id/mod/comments/:commentId
export async function removeComment(req, res, next) {
  try {
    await moderationService.removeComment(req.community, req.params.commentId);

    res.json({ message: 'Comment removed by moderator' });
  } catch (error) {
    next(error);
  }
}

// GET /api/communities/:id/moderators
export async function getModerators(req, res, next) {
  try {
    const moderators = await moderationService.getModerators(req.params.id);

    res.json(moderators);
  } catch (error) {
    next(error);
  }
}

// Sends 400 with the zod errors, returns null if invalid
function readUserId(req, res) {
  const result = targetUserSchema.safeParse(req.body || {});

  if (!result.success) {
    res.status(400).json({ message: 'Invalid user id', errors: result.error.issues });
    return null;
  }

  return result.data.userId;
}

// POST /api/communities/:id/moderators   { userId }
export async function addModerator(req, res, next) {
  try {
    const userId = readUserId(req, res);
    if (!userId) return;

    const membership = await moderationService.addModerator(req.community, userId);

    res.status(201).json({ message: 'Moderator added', moderator: membership.user });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/communities/:id/moderators/:userId
export async function removeModerator(req, res, next) {
  try {
    await moderationService.removeModerator(req.community, req.params.userId);

    res.json({ message: 'Moderator removed' });
  } catch (error) {
    next(error);
  }
}

// PATCH /api/communities/:id/owner   { userId }
export async function transferOwnership(req, res, next) {
  try {
    const userId = readUserId(req, res);
    if (!userId) return;

    const community = await moderationService.transferOwnership(req.community, userId);

    res.json({ message: 'Ownership transferred', owner: community.creator });
  } catch (error) {
    next(error);
  }
}

// GET /api/communities/:id/members/search?q=
export async function searchMembers(req, res, next) {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';

    if (!q) {
      return res.json([]);
    }

    if (q.length > 30) {
      return res.status(400).json({ message: 'Search keyword is too long' });
    }

    const members = await moderationService.searchMembers(req.community, q);

    res.json(members);
  } catch (error) {
    next(error);
  }
}
