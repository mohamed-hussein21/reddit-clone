import Product from '../models/Product.js';
import { uploadImage, deleteImage } from './image.service.js';
import { ApiError } from '../utils/ApiError.js';

export const createProduct = async (data, userId, imageFile) => {
// bnakhod el data el 3adet mn el validator (zod) result.data
// id mn protect
//image mn multer middleware
// l controller byb3t el parameters
// obj fel memory
    const product = new Product({
        title: data.title,
        description: data.description,
        price: data.price,
        category: data.category,
        condition: data.condition,
        seller: userId
    });

    if (imageFile) {

        // bnady 3la upload img w ndeha l img w esm l folder 3la cloudinary
        const image = await uploadImage(imageFile.buffer, 'products');

        product.imageUrl = image.url;
        product.imagePublicId = image.publicId;
    }
 // nsave f mongo db lw error bnmsha bel id mn 3la cloudinary
    try {
        await product.save();
    } catch (error) {
        await deleteImage(product.imagePublicId).catch(console.error);
        throw error;
        // nrga3 el error ll heta el nadet el service
    }

    return product;
};

export async function getProductById(productId) {
// bnsdkhdem built in func mn mongo 3shan ndwar bel id bta3 el product
    const product = await Product.findById(productId)
        .populate('seller', 'username');
// bngyeb esm el seller 3shan ehna bnsgel fel schema el id bs
    if (!product) {
        throw new ApiError(404, 'Product not found');
    }
// lw msh mwgod el product ermy error
    return product;
}

export async function searchProducts(filters, pagination) {
//3mlna obj nhot feah kol el sherot el hnadwar beha fel DB ,  kda kda msh handwar 3la haga msh mwgoda
    const filter = { status: 'available' };

    if (filters.category)
        filter.category = filters.category;

    if (filters.condition)
        filter.condition = filters.condition;

    if (filters.minPrice !== undefined ||
        filters.maxPrice !== undefined) {
// l user aal a2al se3r aw a3la se3r
        filter.price = {};

        if (filters.minPrice !== undefined)
            filter.price.$gte = filters.minPrice;
// lw hat a2al se3er bndwar 3la greater than or equal
        if (filters.maxPrice !== undefined)
            filter.price.$lte = filters.maxPrice;
         // lw hat a3la se3er bndwar 3la less than or equal
    }

    if (filters.q) {
// bnhot / abl ay haga mn dol 3shan nt3amel m3aha enha harf 3ady
        const keyword = filters.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

        filter.$or = [
            { title: { $regex: keyword, $options: 'i' } },
            { description: { $regex: keyword, $options: 'i' } },
            { category: { $regex: keyword, $options: 'i' } }
        ];
        //  $regex bndwar fel tittle aw el description  (field) 3n el kelma dy , w mtfr2sh ben el heroof el kbyera w el soghyera
        // w lw l2eet ay wahda feha el kelma dy yb2a sah $or
    }
 // hena byrg3lna array fy kol el hagat el matched el filters
    return getProductPage(filter, pagination);
}

export function getMyProducts(userId, status, pagination) {
    const filter = { seller: userId };
    if (status) filter.status = status;

    return getProductPage(filter, pagination);
}

async function getProductPage(filter, pagination) {
    const products = await Product.find(filter)
        .populate('seller', 'username')
        .sort({ createdAt: -1, _id: -1 })
        // ratb mn el ahdas ll a2dam
        .skip(pagination.skip)
         // nskip kam product
        .limit(pagination.limit + 1);
        // bngyeb aktar mn el limit b wahed 3shan n3raf fy next wala la

   // bnshof lw feah product zeyada 3shan n3raf lw fy page tanya wala la
    const hasMore = products.length > pagination.limit;

    if (hasMore)
        //bnshyel akher wahed mn l array 3shan n3red 10 bs
        products.pop();

    return {
        products: products,
        page: pagination.page,
        //rakm el safha
        limit: pagination.limit,
        // aksa 3adad fl saha
        hasMore: hasMore
        //fy safhat tany wlaa la
    };
}

export async function updateProduct(product, data, imageFile) {
// l func btakhod el product el adyem el mwgood fel DB
// w data l gdeda b3d el validation
// img lw l user 3amal upload l wahda tanya

// lw l user hades haga hadesha fel product

    if (data.title !== undefined)
        product.title = data.title;

    if (data.description !== undefined)
        product.description = data.description;

    if (data.price !== undefined)
        product.price = data.price;

    if (data.category !== undefined)
        product.category = data.category;

    if (data.condition !== undefined)
        product.condition = data.condition;

    if (data.status !== undefined)
        product.status = data.status;

    // nhtfez bel adyema 3shan lw hasal error

    let oldImageId = product.imagePublicId;
    let newImageId;

    if (imageFile) {
        // nnady 3la el uploadimg() 3shan nrf3ha 3la cloudinary
        const image = await uploadImage(imageFile.buffer, 'products');

        product.imageUrl = image.url;
        product.imagePublicId = image.publicId;
        newImageId = image.publicId;
    }

    try {
        await product.save();
    } catch (error) {

        // lw hasal error nmsah el gdeda mn 3la cloudinary
        await deleteImage(newImageId).catch(console.error);
        throw error;
    }
// lw el user raf3 el sora el gdeda w kan fy sora adeema nmsah el adeema mn 3la cloudinary lw hasal error nkteb fel console bs
        if (imageFile && oldImageId)
            await deleteImage(oldImageId).catch(console.error);

    return product;
}

export async function deleteProduct(product) {
// bnakhod el product
    const imageId = product.imagePublicId;
// nkhly l imgid m3ana 3shan nmsha mn cloudinary
    await product.deleteOne();
 // nmsah el product mn l DB
    if (imageId)
        await deleteImage(imageId).catch(console.error);
// nmsah el sora mn cloudinary
    return {
        message: 'Product deleted successfully'
    };
}
