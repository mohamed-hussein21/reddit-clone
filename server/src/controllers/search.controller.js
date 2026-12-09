import * as searchService from '../services/search.service.js';
import { ApiError } from '../utils/ApiError.js';

export const search = async (req, res, next) => {
    try {
        const { q } = req.query;

        if (typeof q !== 'string' || !q.trim()) {
            throw new ApiError(400, 'Search keyword is required');
        }

        const keyword = q.trim();

        if (keyword.length > 100) {
            throw new ApiError(400, 'Search keyword is too long');
        }

        const results = await searchService.search(keyword);

        return res.status(200).json(results);
    } catch (error) {
        next(error);
    }
};