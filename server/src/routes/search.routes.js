// GET /?q=&type=communities|users|posts
import { Router } from 'express';
import { search } from '../controllers/search.controller.js';

const router = Router();

router.get('/', search);

export default router;