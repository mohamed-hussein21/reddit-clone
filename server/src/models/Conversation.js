import mongoose from 'mongoose';

const conversationSchema = new mongoose.Schema(
  {
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }],

    // The two user ids sorted and joined ("idA_idB").
    // Unique, so two users can never end up with two conversations,
    // even if both press "Chat" at the same moment.
    participantsKey: { type: String, required: true, unique: true },

    lastMessageAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// "My conversations, newest first"
conversationSchema.index({ participants: 1, lastMessageAt: -1 });

export default mongoose.model('Conversation', conversationSchema);
