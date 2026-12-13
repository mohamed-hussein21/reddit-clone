import mongoose from 'mongoose';
import Post from '../models/Post.js';
import Comment from '../models/Comment.js';
import { ApiError } from '../utils/ApiError.js';
import Community from '../models/Community.js';
import Membership from '../models/Membership.js';
import User from '../models/User.js';

// Moderator removes a post from their community
export async function removePost(community, postId) {
  // The post must belong to THIS community, so a moderator of
  // one community can't remove posts from another one
  const post = await Post.findOne({ _id: postId, community: community._id });

  if (!post || post.isDeleted) {
    throw new ApiError(404, 'Post not found in this community');
  }

  post.isRemoved = true;
  await post.save();
}

// Moderator removes a comment from their community
export async function removeComment(community, commentId) {
  const comment = await Comment.findById(commentId).populate('post', 'community');

  if (!comment || !comment.post || !comment.post.community.equals(community._id)) {
    throw new ApiError(404, 'Comment not found in this community');
  }

  // Only count it down once (it may already be deleted or removed)
  const wasVisible = !comment.isDeleted && !comment.isRemoved;

  comment.isRemoved = true;
  await comment.save();

  if (wasVisible) {
    await Post.updateOne({ _id: comment.post._id }, { $inc: { commentsCount: -1 } });
  }
}

// Public list of the moderators of a community (for the sidebar,
// and so the frontend knows who can see the Remove buttons)
export async function getModerators(communityId) {
  const exists = await Community.exists({ _id: communityId });

  if (!exists) {
    throw new ApiError(404, 'Community not found');
  }

  const memberships = await Membership.find({ community: communityId, role: 'moderator' })
    .populate('user', 'username displayName avatar')
    .lean();

  return memberships.map((membership) => membership.user).filter(Boolean);
}

// Finds the membership of a user in a community, or 404
async function findMember(communityId, userId, session = null) {
  const membership = await Membership.findOne({ community: communityId, user: userId }).session(
    session
  );

  if (!membership) {
    throw new ApiError(404, 'This user is not a member of the community');
  }

  return membership;
}

// A moderator promotes a member to moderator
export async function addModerator(community, userId) {
  const membership = await findMember(community._id, userId);

  if (membership.role === 'moderator') {
    throw new ApiError(409, 'This user is already a moderator');
  }

  membership.role = 'moderator';
  await membership.save();

  return membership.populate('user', 'username displayName avatar');
}

// The owner turns a moderator back into a normal member
export async function removeModerator(community, userId) {
  if (community.creator.equals(userId)) {
    throw new ApiError(400, 'The owner is always a moderator');
  }

  const membership = await findMember(community._id, userId);

  if (membership.role !== 'moderator') {
    throw new ApiError(409, 'This user is not a moderator');
  }

  membership.role = 'member';
  await membership.save();
}

// The owner gives the community to another member.
// Both changes happen in one transaction: either both are saved or none.
export async function transferOwnership(community, newOwnerId) {
  if (community.creator.equals(newOwnerId)) {
    throw new ApiError(400, 'This user is already the owner');
  }

  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const membership = await findMember(community._id, newOwnerId, session);

      // The new owner must be a moderator (the old owner stays a moderator)
      membership.role = 'moderator';
      await membership.save({ session });

      await Community.updateOne({ _id: community._id }, { creator: newOwnerId }, { session });
    });
  } finally {
    await session.endSession();
  }

  return Community.findById(community._id).populate('creator', 'username displayName avatar');
}

// Search the members (not moderators) of a community by username or display name.
// Used for the suggestions under the "Add moderator" box.
export async function searchMembers(community, query) {
  // Escape regex characters so the keyword is matched as plain text
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(escaped, 'i');

  return Membership.aggregate([
    { $match: { community: community._id, role: 'member' } },
    {
      $lookup: {
        from: User.collection.name,
        localField: 'user',
        foreignField: '_id',
        as: 'user',
      },
    },
    { $unwind: '$user' },
    { $match: { $or: [{ 'user.username': regex }, { 'user.displayName': regex }] } },
    { $sort: { 'user.username': 1 } },
    { $limit: 8 },
    {
      $project: {
        _id: '$user._id',
        username: '$user.username',
        displayName: '$user.displayName',
        avatar: '$user.avatar',
      },
    },
  ]);
}
