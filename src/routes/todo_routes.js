import express from 'express';
import { createTodo, deleteTodo, getAllTodos, getTodoById, patchTodo, updateTodo } from '../controller/todo_controller.js';
const router = express.Router();
router.post("/create", (createTodo))
router.get("/", (getAllTodos))
router.get("/find/:id", (getTodoById))
router.patch("/:id", (patchTodo))
router.put("/:id", (updateTodo))
router.delete("/:id", (deleteTodo))
export default router;

