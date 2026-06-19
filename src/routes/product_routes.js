import express from 'express';
const router = express.Router();
import {
    getAllProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
} from '../controller/product_controller.js';
router.post("/create", (createProduct))
router.get("/", (getAllProducts))
router.get("/find/:id", (getProductById))
router.patch("/:id", (updateProduct))
router.delete("/:id", (deleteProduct))

export default router;

