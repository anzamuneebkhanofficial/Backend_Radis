import app from './app.js';
import connectDB from './config/db.js';
import { connectRedis } from './config/redis.js';

const PORT = process.env.PORT || 5000;

const connectServices = async () => {
    await connectDB();
    await connectRedis();
};
// If we are NOT deploying on Vercel, start the port listener normally.
if (process.env.IS_VERCEL !== 'true') {
    const start = async () => {
        await connectServices();
        app.listen(PORT, () => {
            console.log(`🚀 Server running at http://localhost:${PORT}`);
        });
    };
    start();
} else {
    // On Vercel, trigger DB connection globally once.
    connectServices().catch((err) => console.error('Error connecting database on Vercel:', err));
}
// Export the app for Vercel deployment.
export default app;



