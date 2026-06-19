import mongoose from 'mongoose';
const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            // required: [true, 'User name is required'],
            trim: true,
            maxlength: [50, 'User name cannot exceed 50 characters'],
        },
        email: {
            type: String,
            // required: [true, 'User email is required'],
            unique: true,
            trim: true,
            lowercase: true,
            match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please fill a valid email address'],
        },
        password: {
            type: String,
            // required: [true, 'User password is required'],
            minlength: [6, 'Password must be at least 6 characters'],
        },
        role: {
            type: String,
            enum: ['user', 'admin'],
            default: 'user',
        },
    },
    { timestamps: true }
);

export default mongoose.model('User', userSchema);

