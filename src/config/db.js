import mongoose from 'mongoose';

// This function connects our app to MongoDB.
const connectDB = async () => {
    // If we are already connecting or connected, do not connect again.
    if (mongoose.connection.readyState >= 1) {
        return;
    }

    try {
        const uri = process.env.MONGO_URI;
        const conn = await mongoose.connect(uri);

        console.log(`✅ [MONGODB] Connected -> ${conn.connection.host}/${conn.connection.name}`);
    } catch (err) {
        console.error('🔴 [MONGODB] Connection failed:', err.message);
        // If the database does not connect, we stop the app.
        process.exit(1);
    }
};

export default connectDB;

