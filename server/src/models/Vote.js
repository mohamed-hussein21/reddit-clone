import mongoose from 'mongoose';
const voteSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,//bnsgel id
    ref: 'User',// byrefer l user
    required: true,
  },

  target: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    refPath: 'targetType', // byrefer ll field el tahto t3rfak refer l anhy model 
  },

  targetType: {
    type: String,
    enum: ['Post', 'Comment'],
    required: true,
  },

  value: {
    type: Number,
    enum: [1, -1],
    required: true,
  },
}, { timestamps: true });
// nmna3 en yb2a fy 3la nafs el post l nafs el user aktar mn vote 
voteSchema.index(
  { user: 1, target: 1 },//unique compound index 
  { unique: true }
);

const Vote = mongoose.model('Vote', voteSchema);

export default Vote;