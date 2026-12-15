import api from './axios.js';

// bgeb el products mn el backend 7asab el filters wel pagination
export async function getProducts(filters = {}, page = 1, limit = 6) {

    // b7ot el parameters elly hatetb3t dayman
    const params = {
        page: page,
        limit: limit
    };

    // lw el user kateebb search keyword b ndefha l params
    if (filters.q && filters.q.trim()) {
        params.q = filters.q.trim();
    }

    // lw el user hatet category   b ndefha l params
    if (filters.category) {
        params.category = filters.category;
    }

    // lw el user hatet condition   b ndefha l params
    if (filters.condition) {
        params.condition = filters.condition;
    }

    // lw el user dakhall minimum price   b ndefha l params
    if (filters.minPrice !== undefined && filters.minPrice !== '') {
        params.minPrice = filters.minPrice;
    }

    // lw el user mdakhal maximum price  b ndefha l params
    if (filters.maxPrice !== undefined && filters.maxPrice !== '') {
        params.maxPrice = filters.maxPrice;
    }

    // bb3t GET request wel params k query parameters
    const response = await api.get('/products', {
        params: params
    });

    // braga3 el data el gaya mn el backend msh kol el response
    return response.data;
}

export async function getMyProducts(status, page = 1, limit = 6) {
    const params = { page, limit };
    if (status) params.status = status;

    const response = await api.get('/products/mine', { params });
    return response.data;
}

// bgeb product mo3ayan mn el backend 3n tare22 el id
export async function getProductById(id) {

    // bb3t GET request feeh el id bta3 el product
    const response = await api.get('/products/' + id);

    // braga3 el product el backend b3to w daata bs msh kol el response
    return response.data.product;
}

// bb3t data el product ll backend 3shan a3mel create
export async function createProduct(data) {
   // bahoto f form data 3shan a3raf ab3t text w img m3 baad
    const formData = new FormData();

    // bahot kol haga f mkanha
    formData.append('title', data.title);
    formData.append('description', data.description);
    formData.append('price', data.price);
    formData.append('category', data.category);
    formData.append('condition', data.condition);

    // lw el user hATET sora bb3atha
    if (data.imageFile) {
        formData.append('image', data.imageFile);
    }

    // bb3t POST request w el data k formdata
    const response = await api.post('/products', formData);

    // braga3 el product el et3amal
    return response.data.product;
}

// bupdate product mawgood fel database 3an tare2 el id w el data el gded l bakhodha
export async function updateProduct(id, data) {

    const formData = new FormData();

    // bb3t el fields elly tt3dell

    if (data.title !== undefined) {
        formData.append('title', data.title);
    }

    if (data.description !== undefined) {
        formData.append('description', data.description);
    }

    if (data.price !== undefined) {
        formData.append('price', data.price);
    }

    if (data.category !== undefined) {
        formData.append('category', data.category);
    }

    if (data.condition !== undefined) {
        formData.append('condition', data.condition);
    }

    if (data.status !== undefined) {
        formData.append('status', data.status);
    }

    if (data.imageFile) {
        formData.append('image', data.imageFile);
    }

    // bb3t PATCH request ll backend
    const response = await api.patch('/products/' + id, formData);

    // braga3 el product ba3d el update
    return response.data.product;
}

// bamsah product mn el database 3n tare22 el id

export async function deleteProduct(id) {

    // bb3t DELETE request ll backend
    const response = await api.delete('/products/' + id);

    // braga3 el message el gaya mn el backend
    return response.data;
}

// bb3t el prompt ll backend fel body  w m3ah el page wel limit fel query (url)
export async function aiSearchProducts(prompt, page = 1, limit = 6) {

    // bb3t el prompt fel body wel pagination fel query parameters
    const response = await api.post('/products/ai-search',
        {
            prompt: prompt
        },
        {
            params: {
                page: page,
                limit: limit
            }
        }
    );

    // braga3 el results wel pagination data
    return response.data;
}
