import {
    getMyProducts,
    createProduct,
    getProductById,
    searchProducts,
    updateProduct,
    deleteProduct
} from '../services/product.service.js';
import {
    myProductsSchema,
    createProductSchema,
    searchProductSchema,
    updateProductSchema,
    aiSearchSchema,
    aiProductFilterSchema
} from '../validators/product.validator.js';
import { ApiError } from '../utils/ApiError.js';

import { getPagination } from '../utils/pagination.js';
import { extractProductFilters } from '../services/ai.service.js';

export async function createProductController(req, res, next) {

    try {

        // bngyeb el validator yshof el input bta3 el user
        const result = createProductSchema.safeParse(req.body);
// lw fail ermy errror w mndkholsh 3al service
        if (!result.success)
            throw new ApiError(400, 'Invalid product data');
 // nnady 3al service b2a
        const product = await createProduct(
            result.data,
            req.user._id,
            req.file
        );
// lw valid bnb3t 201 3shan 3mlna new product
// nhawel el response l json 3shan n3raf nb3ato fel res ll front end
        res.status(201).json({ product: product });

    } catch (error) {
        next(error);
    }
}

export async function getMyProductsController(req, res, next) {
    try {
        const result = myProductsSchema.safeParse(req.query);
        if (!result.success) throw new ApiError(400, 'Invalid product status');

        const pagination = getPagination(req.query);
        const data = await getMyProducts(req.user._id, result.data.status, pagination);
        res.set('Cache-Control', 'private, no-store');
        res.json(data);
    } catch (error) {
        next(error);
    }
}

export async function getProductByIdController(req, res, next) {

    try {
        // bnady 3al func mn el service  w ngyeb el id mn end point
        const product = await getProductById(req.params.id);
 // w nrga3 el product
 // nhawel el response l json 3shan n3raf nb3ato fel res ll front end
        res.status(200).json({ product: product });

    } catch (error) {
        next(error);
        //eb3at el Error Handler
    }
}

export async function searchProductsController(req, res, next) {

    try {

        // bnt2ked en l search 3ada mn el validator w tmam ,, query 3shan el filter bttb3t fel url msh f body
        const result = searchProductSchema.safeParse(req.query);
// lw m3dash ermy error
        if (!result.success)
            throw new ApiError(400, 'Invalid search filters');
        // check 3la min price w max price
        if (result.data.minPrice > result.data.maxPrice)
            throw new ApiError(400, 'Invalid price range');

// bnsdkhdem get pagination 3shan n3raf hanskip kam product
        const pagination = getPagination(req.query);
// nnady 3al service w nb3tlha el result data
        const products = await searchProducts(result.data, pagination);
// nhawel el response l json 3shan n3raf nb3ato fel res ll front end
        res.status(200).json(products);

    } catch (error) {
        next(error);
    }
}

export async function updateProductController(req, res, next) {

    try {
// n3dy el req 3al validator
        const result = updateProductSchema.safeParse(req.body);
// nermy error lw input ghalat
        if (!result.success)
            throw new ApiError(400, 'Invalid product data');
// lw el user mb3tsh haga fel input w mfyesh img edy error
        if (Object.keys(result.data).length === 0 && !req.file)
            throw new ApiError(400, 'No updates provided');
//lw tmam nady 3al service w eb3tlha el updates bel product w el file
        const product = await updateProduct(
            req.product,
            result.data,
            req.file
        );
// nhawel el response l json 3shan n3raf nb3ato fel res ll front end
        res.status(200).json({ product: product });

    } catch (error) {
        next(error);
    }
}

export async function deleteProductController(req, res, next) {

    // is product seller btt2ked eno l el malek
    try {
            // nnady 3al func fel service
        const result = await deleteProduct(req.product);
         // nmsah w nhawel json 3shan nb3tha fel res
        res.status(200).json(result);

    } catch (error) {
        next(error);
    }
}

export async function aiSearchController(req, res, next) {

    try {

        //nt2ked mn el user byb3to ll gemini
        const input = aiSearchSchema.safeParse(req.body);
// failed ermy error
        if (!input.success)
            throw new ApiError(400, 'Invalid search prompt');
//nnady 3al func el 3mlnaha el btnady 3al generatesummary()
        const filters = await extractProductFilters(input.data.prompt);
// nt2ked mn output gemini
        const result = aiProductFilterSchema.safeParse(filters);
// lw failed ermy error
        if (!result.success)
            throw new ApiError(502, 'Invalid AI filters');
//lw el response 0 ermy error
        if (Object.keys(result.data).length === 0)
            throw new ApiError(400, 'No search filters found');
// nt2ked en el min msh akbar mn max
        if (result.data.minPrice > result.data.maxPrice)
            throw new ApiError(502, 'Invalid price range');
// ngyeb el limit w l skip w l page
        const pagination = getPagination(req.query);
// bnady 3al search () fel service w nb3tlha el result w el pagination
        const products = await searchProducts(result.data, pagination);
// bnrag3 ll front end b json
        res.status(200).json(products);

    } catch (error) {
        next(error); // nb3at el error ll handeler
    }
}
