import mongoose from 'mongoose';

const URL_IN_TEXT_REGEX = /https?:\/\/[^\s<>"')]+/i;

function extractUrlFromText(text) {
    if (!text || typeof text !== 'string') return '';
    const match = text.match(URL_IN_TEXT_REGEX);
    if (!match) return '';
    return match[0].replace(/[.,;:!?]+$/, '');
}

const postSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 300
        },

        body: {
            type: String,
            default: ''
        },

        type: {
            type: String,
            enum: ['text', 'image', 'link', 'image_link'],
            default: 'text'
        },

        url: {
            type: String,
            default: ''
        },

        image: {
            type: String,
            default: ''
        },

        imagePublicId: {
            type: String,
            default: ''
        },

        author: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        community: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Community',
            required: true
        },

        score: {
            type: Number,
            default: 0
        },

        upvotes: {
            type: Number,
            default: 0
        },

        downvotes: {
            type: Number,
            default: 0
        },

        commentsCount: {
            type: Number,
            default: 0
        },

        isEdited: {
            type: Boolean,
            default: false
        },

        isDeleted: {
            type: Boolean,
            default: false
        },

        isRemoved: {
            type: Boolean,
            default: false
        },

        aiSummary: {
            type: String,
            default: ''
        }
    },
    {
        timestamps: true
    }
);

// Automatically resolve post type based on image, url, and links inside new/modified body
postSchema.pre('save', function () {
    if (!this.url && (this.isNew || this.isModified('body'))) {
        const extractedUrl = extractUrlFromText(this.body);
        if (extractedUrl) this.url = extractedUrl;
    }

    const hasImage = Boolean(this.image && this.image.trim());
    const hasLink = Boolean(this.url && this.url.trim());

    if (hasImage && hasLink) {
        this.type = 'image_link';
    } else if (hasImage) {
        this.type = 'image';
    } else if (hasLink) {
        this.type = 'link';
    } else {
        this.type = 'text';
    }
});

// Indexes for faster queries
postSchema.index({ community: 1, createdAt: -1 });
postSchema.index({ community: 1, score: -1 });
postSchema.index({ createdAt: -1 });
postSchema.index({ title: 'text', body: 'text' });

const Post = mongoose.model('Post', postSchema);

export default Post;