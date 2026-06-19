import Todo from "../models/todo_model.js";
import { DEFAULT_TTL, deleteCachedDoc, getCachedDoc, getCachedList, invalidateListCache, saveCachedDoc, saveCachedList } from "../utils/radis_reuse_funcs.js";


// GET all todos (with optional filtering)
const getAllTodos = async (req, res, next) => {
    try {
        const { completed } = req.query;
        const cached = await getCachedList('todos', req.query);
        // console.log("getCahe:", cached);
        if (cached) {
            return res.status(200).json({
                success: true,
                source: 'redis-cache',
                count: cached.length,
                data: cached,
            });
        }

        // Build filter dynamically
        let filter = {};
        if (completed == undefined || completed == '') {
            filter = {}
        } else {
            filter.completed = completed
        }
        console.log("Filter:", filter)
        // If not in cache, get from database
        const todos = await Todo.find(filter);
        console.log(`📦 [MONGODB] Fetched ${todos.length} todo(s) (filter: ${JSON.stringify(filter)})`);
        // Save database list to cache
        await saveCachedList('todos', req.query, todos, DEFAULT_TTL);
        res.status(200).json({
            success: true,
            source: 'mongodb',
            count: todos.length,
            data: todos,
        });
    } catch (err) {
        next(err);
    }
};
const createTodo = async (req, res, next) => {
    try {
        const { title, description, completed } = req.body;

        if (!title) {
            res.status(400);
            throw new Error('Title is required');
        }
        const todo = await Todo.create({
            title,
            description,
            completed,
        });
        console.log(`📦 [MONGODB] Created todo "${todo._id}"`);
        // Clean up or reset cached lists so the new item shows up.
        await invalidateListCache('todos');
        res.status(201).json({
            success: true,
            message: 'Todo created successfully',
            data: todo,
        });
    } catch (err) {
        next(err);
    }
};
// Get one todo by its ID.
const getTodoById = async (req, res, next) => {
    try {
        const { id } = req.params;

        // Try to get data from cache first.
        const cached = await getCachedDoc('todo', id);
        if (cached) {
            return res.status(200).json({
                success: true,
                source: 'redis-cache',
                data: cached,
            });
        }

        // If not in cache, get from database.
        const todo = await Todo.findById(id);

        if (!todo) {
            res.status(404);
            throw new Error(`Todo not found with id "${id}"`);
        }

        console.log(`📦 [MONGODB] Fetched todo "${id}"`);

        // Save to cache.
        await saveCachedDoc('todo', id, todo, DEFAULT_TTL);

        res.status(200).json({
            success: true,
            source: 'mongodb',
            data: todo,
        });
    } catch (err) {
        next(err);
    }
};
// Update all fields of a todo.
const updateTodo = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { title, description, completed } = req.body;

        if (!title) {
            res.status(400);
            throw new Error('Title is required for a full update (PUT)');
        }

        const updated = await Todo.findByIdAndUpdate(
            id,
            { title, description, completed },
            { new: true, runValidators: true, overwrite: true }
        );

        if (!updated) {
            res.status(404);
            throw new Error(`Todo not found with id "${id}"`);
        }

        console.log(`📦 [MONGODB] Replaced todo "${id}" (PUT)`);

        // Clean up cached lists.
        await invalidateListCache('todos');

        // Save updated item to cache.
        await saveCachedDoc('todo', id, updated, DEFAULT_TTL);

        res.status(200).json({
            success: true,
            message: 'Todo updated successfully',
            data: updated,
        });
    } catch (err) {
        next(err);
    }
};

// Update some fields of a todo.
const patchTodo = async (req, res, next) => {
    try {
        const { id } = req.params;
        const updates = req.body;

        if (updates.title !== undefined && !updates.title.trim()) {
            res.status(400);
            throw new Error('Title cannot be empty');
        }

        if (Object.keys(updates).length === 0) {
            res.status(400);
            throw new Error('Provide at least one field to update');
        }

        const updated = await Todo.findByIdAndUpdate(
            id,
            { $set: updates },
            { new: true, runValidators: true }
        );

        if (!updated) {
            res.status(404);
            throw new Error(`Todo not found with id "${id}"`);
        }

        console.log(`📦 [MONGODB] Patched todo "${id}" -> fields: ${Object.keys(updates).join(', ')}`);

        // Clean up cached lists and save updated item.
        await invalidateListCache('todos');
        await saveCachedDoc('todo', id, updated, DEFAULT_TTL);

        res.status(200).json({
            success: true,
            message: 'Todo updated successfully',
            data: updated,
        });
    } catch (err) {
        next(err);
    }
};
// Delete a todo.
export const deleteTodo = async (req, res, next) => {
    try {
        const { id } = req.params;

        const deleted = await Todo.findByIdAndDelete(id);

        if (!deleted) {
            res.status(404);
            throw new Error(`Todo not found with id "${id}"`);
        }

        console.log(`📦 [MONGODB] Deleted todo "${id}"`);

        // Delete single cache item and clean up lists.
        await deleteCachedDoc('todo', id);
        await invalidateListCache('todos');

        res.status(200).json({
            success: true,
            message: 'Todo deleted successfully',
            data: deleted,
        });
    } catch (err) {
        next(err);
    }
};
export {
    getAllTodos,
    createTodo,
    getTodoById,
    patchTodo,
    updateTodo
}