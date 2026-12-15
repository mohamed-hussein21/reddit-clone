import express from 'express';
import { protect } from '../middlewares/auth.js';
import { isProductSeller } from '../middlewares/isProductSeller.js';
import { upload } from '../middlewares/upload.js';
import { aiSearchLimiter } from '../middlewares/rateLimiter.js';
import { getMyProductsController, createProductController,getProductByIdController,searchProductsController,updateProductController,deleteProductController
    ,aiSearchController} from '../controllers/product.controller.js';

const router = express.Router();

// get el products w el search
router.get('/', searchProductsController);

router.get('/mine', protect, getMyProductsController);

//get ll prduct bel id
router.get('/:id', getProductByIdController);

//create ll product lazem 3amel login
router.post('/', protect, upload.single('image'), createProductController);
//nt2ked eno 3amel login w nnady 3al func
router.post('/ai-search', protect, aiSearchLimiter, aiSearchController);
// lazem yb2a el owner 3shan y update
router.patch('/:id', protect, isProductSeller, upload.single('image'), updateProductController);
// lazem yb2a el owner 3shan y delete
router.delete('/:id', protect, isProductSeller, deleteProductController);

export default router;
