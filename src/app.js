import 'dotenv/config';

import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import mongoose from 'mongoose';
import { isRedisConnected } from './config/redis.js';
import todoRoutes from './routes/todo_routes.js';
import productRoutes from './routes/product_routes.js';
import userRoutes from './routes/user_routes.js';
// import { notFound, errorHandler } from './middleware/errorHandler.js';
const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Todo API is running 🚀',
    });
});
app.get('/api/health', (req, res) => {
    const mongoConnected = mongoose.connection.readyState === 1;
    const redisConnected = isRedisConnected();
    const status = mongoConnected ? 'UP' : 'DOWN';
    const info = {
        status,
        time: new Date(),
        uptime: process.uptime(),
        services: {
            database: mongoConnected ? 'CONNECTED' : 'DISCONNECTED',
            cache: redisConnected ? 'CONNECTED' : 'DISCONNECTED',
        },
    };

    if (mongoConnected) {
        res.status(200).json(info);
    } else {
        res.status(500).json(info);
    }
});
app.use('/api/todos', todoRoutes);
app.use('/api/products', productRoutes);
app.use('/api/users', userRoutes);
// app.use(notFound);
// app.use(errorHandler);

export default app;
