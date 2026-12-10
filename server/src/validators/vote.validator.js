import { z } from 'zod';
//Never trust client input + postman 
export const voteBodySchema = z.object({
  value: z.union([
    z.literal(1),
    z.literal(-1),
    z.literal(0),
  ]),
});