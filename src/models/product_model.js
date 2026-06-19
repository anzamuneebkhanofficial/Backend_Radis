import mongoose from 'mongoose';
const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Product name is required'],
            trim: true,
            maxlength: [100, 'Product name cannot exceed 100 characters'],
        },
        description: {
            type: String,
            trim: true,
            default: '',
            maxlength: [500, 'Product description cannot exceed 500 characters'],
        },
        price: {
            type: Number,
            required: [true, 'Product price is required'],
            min: [0, 'Product price cannot be negative'],
        },
        category: {
            type: String,
            trim: true,
            default: 'General',
        },
        stock: {
            type: Number,
            required: [true, 'Product stock is required'],
            min: [0, 'Product stock cannot be negative'],
            default: 0,
        },
    },
    { timestamps: true }
);

export default mongoose.model('Product', productSchema);

