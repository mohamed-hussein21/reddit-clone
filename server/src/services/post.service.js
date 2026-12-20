import Post from '../models/Post.js';
import Community from '../models/Community.js';
import Membership from '../models/Membership.js';

import { uploadImage, deleteImage } from './image.service.js';
import { checkCommunityAccess } from './community.service.js';

// Create Post
export const createPost = async (data, userId, imageFile) => {
    const community = await Community.findById(data.community);

    if (!community) {
        const error = new Error('Community not found');
        error.statusCode = 404;
        throw error;
    }

    if (['private', 'restricted'].includes(community.type)) {
        const isMember = await Membership.exists({
            user: userId,
            community: community._id
        });

        if (!isMember) {
            const error = new Error(
                'You must be a member of this community'
            );
            error.statusCode = 403;
            throw error;
        }
    }

    let imageData = {};

    if (imageFile) {
        const uploadedImage = await uploadImage(imageFile.buffer);

        imageData = {
            image: uploadedImage.url,
            imagePublicId: uploadedImage.publicId
        };
    }

    const post = await Post.create({
        ...data,
        ...imageData,
        author: userId
    });

    return post;
};

// Get Post by ID
export const getPostById = async (postId, userId) => {
    const post = await Post.findOne({
        _id: postId,
        isDeleted: false,
        isRemoved: false
    })
        .populate('author', 'username displayName avatar')
        .populate('community', 'name title icon');

    if (!post) {
        const error = new Error('Post not found');
        error.statusCode = 404;
        throw error;
    }

    // Check whether the current user can access this post's community.
    await checkCommunityAccess(userId, post.community._id);

    return post;
};

// Update Post
export const updatePost = async (post, data, imageFile) => {
    const allowedFields = ['title', 'body', 'type', 'url'];

    const contentChanged =
        (data.title !== undefined && data.title !== post.title) ||
        (data.body !== undefined && data.body !== post.body);

    let hasChanges = false;

    allowedFields.forEach((field) => {
        if (data[field] !== undefined && data[field] !== post[field]) {
            post[field] = data[field];
            hasChanges = true;
        }
    });

    let oldImagePublicId = null;

    if (imageFile) {
        const uploadedImage = await uploadImage(imageFile.buffer);

        oldImagePublicId = post.imagePublicId;
        post.image = uploadedImage.url;
        post.imagePublicId = uploadedImage.publicId;

        hasChanges = true;
    } else if (data.removeImage && post.image) {
        oldImagePublicId = post.imagePublicId;
        post.image = '';
        post.imagePublicId = '';

        hasChanges = true;
    }

    if (contentChanged) {
        post.aiSummary = '';
    }

    if (hasChanges) {
        post.isEdited = true;
    }

    await post.save();

    if (oldImagePublicId) {
        try {
            await deleteImage(oldImagePublicId);
        } catch (error) {
            console.error(
                'Failed to delete old Cloudinary image:',
                error.message
            );
        }
    }

    return post;
};

// Delete Post
export const deletePost = async (post) => {
    post.isDeleted = true;
    await post.save();

    return {
        message: 'Post deleted successfully'
    };
};