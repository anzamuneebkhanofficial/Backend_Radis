import mongoose, { Schema } from "mongoose";

const todoSchema = new Schema({
    title: String,
    description: String,
    completed: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
})
const Todo = mongoose.model('Todo', todoSchema)
export default Todo