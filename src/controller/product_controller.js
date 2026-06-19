import Product from '../models/product_model.js';
import { DEFAULT_TTL, deleteCachedDoc, getCachedDoc, getCachedList, invalidateListCache, saveCachedDoc, saveCachedList } from '../utils/radis_reuse_funcs.js';

// Get all products.
export const getAllProducts = async (req, res, next) => {
    try {
        const { category, minPrice, maxPrice } = req.query;

        // Try to get data from cache first.
        const cached = await getCachedList('products', req.query);
        if (cached) {
            return res.status(200).json({
                success: true,
                source: 'redis-cache',
                count: cached.length,
                data: cached,
            });
        }

        // If not in cache, get from database.
        const filter = {};
        if (category) filter.category = category;
        if (minPrice || maxPrice) {
            filter.price = {};
            if (minPrice) filter.price.$gte = Number(minPrice);
            if (maxPrice) filter.price.$lte = Number(maxPrice);
        }

        const products = await Product.find(filter).sort({ createdAt: -1 });
        console.log(`📦 [MONGODB] Fetched ${products.length} product(s)`);

        // Save database list to cache.
        await saveCachedList('products', req.query, products, DEFAULT_TTL);

        res.status(200).json({
            success: true,
            source: 'mongodb',
            count: products.length,
            data: products,
        });
    } catch (err) {
        next(err);
    }
};

// Get one product by its ID.
export const getProductById = async (req, res, next) => {
    try {
        const { id } = req.params;

        // Try to get data from cache first.
        const cached = await getCachedDoc('product', id);
        if (cached) {
            return res.status(200).json({
                success: true,
                source: 'redis-cache',
                data: cached,
            });
        }

        // If not in cache, get from database.
        const product = await Product.findById(id);
        if (!product) {
            res.status(404);
            throw new Error(`Product not found with id "${id}"`);
        }

        console.log(`📦 [MONGODB] Fetched product "${id}"`);

        // Save to cache.
        await saveCachedDoc('product', id, product, DEFAULT_TTL);

        res.status(200).json({
            success: true,
            source: 'mongodb',
            data: product,
        });
    } catch (err) {
        next(err);
    }
};

// Create a new product.
export const createProduct = async (req, res, next) => {
    try {
        const { name, description, price, category, stock } = req.body;

        if (!name || price === undefined) {
            res.status(400);
            throw new Error('Name and price are required');
        }

        const product = await Product.create({
            name,
            description,
            price,
            category,
            stock,
        });

        console.log(`📦 [MONGODB] Created product "${product._id}"`);

        // Clean up cached lists so the new item shows up.
        await invalidateListCache('products');

        res.status(201).json({
            success: true,
            message: 'Product created successfully',
            data: product,
        });
    } catch (err) {
        next(err);
    }
};

// Update all fields of a product.
export const updateProduct = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { name, description, price, category, stock } = req.body;

        const updated = await Product.findByIdAndUpdate(
            id,
            { name, description, price, category, stock },
            { new: true, runValidators: true }
        );

        if (!updated) {
            res.status(404);
            throw new Error(`Product not found with id "${id}"`);
        }

        console.log(`📦 [MONGODB] Updated product "${id}"`);

        // Clean up cached lists.
        await invalidateListCache('products');

        // Save updated item to cache.
        await saveCachedDoc('product', id, updated, DEFAULT_TTL);

        res.status(200).json({
            success: true,
            message: 'Product updated successfully',
            data: updated,
        });
    } catch (err) {
        next(err);
    }
};

// Delete a product.
export const deleteProduct = async (req, res, next) => {
    try {
        const { id } = req.params;

        const deleted = await Product.findByIdAndDelete(id);
        if (!deleted) {
            res.status(404);
            throw new Error(`Product not found with id "${id}"`);
        }

        console.log(`📦 [MONGODB] Deleted product "${id}"`);

        // Delete single cache item and clean up lists.
        await deleteCachedDoc('product', id);
        await invalidateListCache('products');

        res.status(200).json({
            success: true,
            message: 'Product deleted successfully',
            data: deleted,
        });
    } catch (err) {
        next(err);
    }
};

