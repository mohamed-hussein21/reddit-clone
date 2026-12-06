import { z } from 'zod';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');

// POST /communities/:id/moderators  and  PATCH /communities/:id/owner
export const targetUserSchema = z.object({
  userId: objectId,
});
