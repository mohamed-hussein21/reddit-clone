import Product from '../models/Product.js';
import { ApiError } from '../utils/ApiError.js';
import mongoose from 'mongoose';

export async function isProductSeller(req, res, next) {

    try {
              // nrfod el shakl el id l ghalat mn el awel
        if (!mongoose.isValidObjectId(req.params.id))
    throw new ApiError(400, 'Invalid product ID');
        // bnddwar 3al product bl id el mawgod fel endpoint
        const product = await Product.findById(req.params.id);
        // lw msh mwgod ermy error
        if (!product)
            throw new ApiError(404, 'Product not found');
        // lw msh el owner mynf3sh yemsaho bnkaren id el seller b id el user
        if (!product.seller.equals(req.user._id))
            throw new ApiError(403, 'You are not the seller');
        // 3shan l controller yestlem el product badal m ydwar 3leah tnay
        req.product = product;
 // y3dy mn el middle ware 3al controller
        next();

    } catch (error) {
        next(error);
    }
}
