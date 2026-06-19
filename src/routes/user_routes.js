import express from 'express';
const router = express.Router();
import {
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser,
} from '../controller/user_controller.js';
router.get("/", (getAllUsers))
router.get("/find/:id", (getUserById))
router.post("/create", (createUser))
router.patch("/:id", (updateUser))
router.delete("/:id", (deleteUser))
export default router;

