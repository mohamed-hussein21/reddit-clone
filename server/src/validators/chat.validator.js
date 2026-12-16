import { z } from 'zod';

export const startConversationSchema = z.object({
  username: z.string().trim().min(1).max(30),
});

export const sendMessageSchema = z.object({
  text: z.string().trim().min(1).max(2000),
});
