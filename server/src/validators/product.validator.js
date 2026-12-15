import { z } from 'zod';

// editted: accept decimal EGP amounts before converting the input string.
const priceInput = z.string().trim()
    .regex(/^(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)$/)
    .pipe(z.coerce.number().min(0));

export const createProductSchema = z.object({
   // nt2ked mn el data awel m tegy mn el user abl l service w el DB
    title: z.string().trim().min(1).max(100),
    description: z.string().trim().min(1).max(2000),

    price: priceInput,
    category: z.enum(['electronics', 'books', 'clothing', 'cars', 'other']),
    condition: z.enum(['new', 'like-new', 'used'])
});
export const updateProductSchema = createProductSchema
// 3shan el update hnkhleha partial y3ne msh required b2a optional 3shan msh lazem ye3del kol haga
.partial()
//nzwad status 3shan lw etba3 yghyer el status bta3to
    .extend({
        status: z.enum(['available', 'sold']).optional()
    });

export const myProductsSchema = z.object({
    status: z.enum(['available', 'sold']).optional()
});

export const searchProductSchema = z.object({
    // el kelma l bydwar 3leha
    q: z.string().trim().min(1).max(100).optional(),
   //category
    category: z.enum(['electronics', 'books', 'clothing', 'cars', 'other']).optional(),
   //condition
    condition: z.enum(['new', 'like-new', 'used']).optional(),
 // min price hawelo l number w lazem yb2a 0 aw aktar
    minPrice: priceInput.optional(),

    maxPrice: priceInput.optional()

});

export const aiProductFilterSchema = z.object({
 // bn validate el answer el rag3a mn el ai
    q: z.string().trim().min(1).max(100).optional(),

    category: z.enum(['electronics', 'books', 'clothing', 'cars', 'other']).optional(),

    condition: z.enum(['new', 'like-new', 'used']).optional(),
// mynf3sh el rakm yb2a -ve
    minPrice: z.number().min(0).optional(),
// mynf3sh el rakm yb2a -ve
    maxPrice: z.number().min(0).optional()

}).strict();//lw ay haga msh mwgoda fel schema nshyelha

export const aiSearchSchema = z.object({
// abl m nb3at el resala mn ll ai nt2ked enha string w msh fadya
    prompt: z.string().trim().min(1).max(500)

});
