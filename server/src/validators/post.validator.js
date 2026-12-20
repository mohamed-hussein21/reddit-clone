import { z } from 'zod';

const postTypeEnum = z.enum(['text', 'image', 'link', 'image_link']);

export const createPostSchema = z.object({
    title: z.string().trim().min(1).max(300),

    body: z.string().optional().default(''),

    type: postTypeEnum.default('text'),

    community: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid community ID'),

    url: z.string().url().optional().or(z.literal('')).default('')
});

export const updatePostSchema = z.object({
    title: z.string().trim().min(1).max(300).optional(),

    body: z.string().optional(),

    type: postTypeEnum.optional(),

    url: z.string().url().optional().or(z.literal('')),

    removeImage: z
        .union([z.boolean(), z.enum(['true', 'false'])])
        .optional()
        .transform((val) => val === true || val === 'true')
});