import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },
    description: {
        type: String,
        required: true,
        trim: true,
        maxlength: 2000
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    category: {
        type: String,
        required: true,
        enum: ['electronics', 'books', 'clothing', 'cars', 'other']
    },
    condition: {
        type: String,
        required: true,
        enum: ['new', 'like-new', 'used']
    },
    seller: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    imageUrl: String,
    imagePublicId: String,
    // 2 img 3shan ehna lma bnsave 3la cloudinary bnakhod 2 links el url ll front end w el id 3shan nmsah aw nbdlha mn cloudinary
    status: {
        type: String,
        enum: ['available', 'sold'],
        default: 'available'
    }
}, { timestamps: true });

export default mongoose.model('Product', productSchema);
