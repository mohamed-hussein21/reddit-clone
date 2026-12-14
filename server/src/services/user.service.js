
import User from '../models/User.js';
import Post from '../models/Post.js';
import Comment from '../models/Comment.js';
import Membership from '../models/Membership.js';
import Community from '../models/Community.js';

const publicFields =
    'username displayName bio avatar banner karma createdAt';

export async function getProfile(username) {
    return await User.findOne({
        username: username.toLowerCase()
    }).select(publicFields);
}

export async function updateProfile(userId, data) {
    return await User.findByIdAndUpdate(
        userId,
        data,
        {
            new: true,
            runValidators: true
        }
    ).select(publicFields);
}

export async function getUserPosts(userId) {
    const privateIds = await Community.distinct('_id', {
        type: 'private'
    });

    return await Post.find({
        author: userId,
        isDeleted: false,
        isRemoved: false,
        community: { $nin: privateIds }
    })
        .populate('community', 'name')
        .sort({ createdAt: -1 });
}

export async function getUserComments(userId) {
    const privateIds = await Community.distinct('_id', {
        type: 'private'
    });

    const comments = await Comment.find({
        author: userId,
        isDeleted: false,
        isRemoved: false
    })
        .populate({
            path: 'post',
            select: 'title community',
            match: {
                isDeleted: false,
                isRemoved: false,
                community: { $nin: privateIds }
            },
            populate: {
                path: 'community',
                select: 'name'
            }
        })
        .sort({ createdAt: -1 });

    return comments.filter(comment =>
        comment.post && comment.post.community
    );
}

export async function getUserCommunities(userId) {
    return await Membership.find({
        user: userId
    }).populate('community');
}
