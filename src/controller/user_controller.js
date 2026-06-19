import user_model from "../models/user_model.js";
import { getCachedDoc, getCachedList, saveCachedList, saveCachedDoc, deleteCachedDoc, DEFAULT_TTL, invalidateListCache } from "../utils/radis_reuse_funcs.js";

// Get all users.
export const getAllUsers = async (req, res, next) => {
    try {
        const { role } = req.query;

        // Try to get data from cache first.
        const cached = await getCachedList('users', req.query);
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
        if (role) filter.role = role;

        const users = await user_model.find(filter).select('-password').sort({ createdAt: -1 });
        console.log(`📦 [MONGODB] Fetched ${users.length} user(s)`);

        // Save database list to cache.
        await saveCachedList('users', req.query, users, DEFAULT_TTL);

        res.status(200).json({
            success: true,
            source: 'mongodb',
            count: users.length,
            data: users,
        });
    } catch (err) {
        next(err);
    }
};
// Get one user by its ID.
export const getUserById = async (req, res, next) => {
    try {
        const { id } = req.params;
        console.log("id:", id);

        // Try to get data from cache first.
        const cached = await getCachedDoc('user', id);
        if (cached) {
            return res.status(200).json({
                success: true,
                source: 'redis-cache',
                data: cached,
            });
        }

        // If not in cache, get from database.
        const user = await user_model.findById(id).select('-password');
        if (!user) {
            res.status(404);
            throw new Error(`User not found with id "${id}"`);
        }

        console.log(`📦 [MONGODB] Fetched user "${id}"`);

        // Save to cache.
        await saveCachedDoc('user', id, user, DEFAULT_TTL);

        res.status(200).json({
            success: true,
            source: 'mongodb',
            data: user,
        });
    } catch (err) {
        next(err);
    }
};
// Create/Register a new user.
export const createUser = async (req, res, next) => {
    try {
        const { name, email, password, role } = req.body;

        if (!name || !email || !password) {
            res.status(400);
            throw new Error('Name, email, and password are required');
        }

        const userExists = await user_model.findOne({ email });
        if (userExists) {
            res.status(400);
            throw new Error('User already exists with this email');
        }

        const user = await user_model.create({
            name,
            email,
            password,
            role,
        });

        console.log(`📦 [MONGODB] Created user "${user._id}"`);

        // Clean up cached lists so the new item shows up.
        await invalidateListCache('users');

        // Prepare response without password field.
        const responseData = {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
        };

        res.status(201).json({
            success: true,
            message: 'User created successfully',
            data: responseData,
        });
    } catch (err) {
        next(err);
    }
};

// Update user profile.
export const updateUser = async (req, res, next) => {
    try {
        const { id } = req.params;
        const updatedFields = req.body;

        const updated = await user_model.findByIdAndUpdate(
            id,
            updatedFields,
            { new: true, runValidators: true }
        ).select('-password');

        if (!updated) {
            res.status(404);
            throw new Error(`User not found with id "${id}"`);
        }

        console.log(`📦 [MONGODB] Updated user "${id}"`);

        // Clean up cached lists.
        await invalidateListCache('users');

        // Save updated item to cache.
        await saveCachedDoc('user', id, updated, DEFAULT_TTL);

        res.status(200).json({
            success: true,
            message: 'User updated successfully',
            data: updated,
        });
    } catch (err) {
        next(err);
    }
};

// Delete a user.
export const deleteUser = async (req, res, next) => {
    try {
        const { id } = req.params;

        const deleted = await User.findByIdAndDelete(id);
        if (!deleted) {
            res.status(404);
            throw new Error(`User not found with id "${id}"`);
        }

        console.log(`📦 [MONGODB] Deleted user "${id}"`);

        // Delete single cache item and clean up lists.
        await deleteCachedDoc('user', id);
        await invalidateListCache('users');

        res.status(200).json({
            success: true,
            message: 'User deleted successfully',
            data: deleted,
        });
    } catch (err) {
        next(err);
    }
};

