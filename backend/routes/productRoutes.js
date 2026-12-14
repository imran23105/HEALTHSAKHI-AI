import express from "express";
import { z } from "zod";
import {
  analyzeProduct,
  deleteProductById,
  getProductById,
  getProductHistory,
} from "../controllers/productController.js";
import { protect, verifyOwnership } from "../middleware/authMiddleware.js";
import { uploadImage } from "../middleware/uploadMiddleware.js";
import { validateZod } from "../middleware/validateMiddleware.js";
import ProductAnalysis from "../models/ProductAnalysis.js";

const router = express.Router();

const analyzeProductSchema = z.object({
  productName: z.string().trim().min(2, "Product name is required.").max(160),
  brand: z.string().trim().min(1, "Brand name is required.").max(120),
  productType: z.string().trim().max(60).optional(),
  ingredients: z.union([z.string(), z.array(z.string())]).optional(),
});

router.use(protect);

router.post(
  "/analyze",
  uploadImage.fields([
    { name: "labelImage", maxCount: 1 },
    { name: "productPhoto", maxCount: 1 },
    { name: "image", maxCount: 1 },
  ]),
  validateZod(analyzeProductSchema),
  analyzeProduct
);
router.get("/history", getProductHistory);
router.get("/:id", verifyOwnership(ProductAnalysis), getProductById);
router.delete("/:id", verifyOwnership(ProductAnalysis), deleteProductById);

export default router;
