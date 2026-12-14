import ProductAnalysis from "../models/ProductAnalysis.js";
import { evaluateProductWithAI, isAiConfigured } from "../services/aiService.js";
import {
  parseIndividualIngredients,
  retrieveIngredientInformation,
} from "../services/ingredientInfoService.js";
import { extractTextFromImage } from "../services/ocrService.js";
import { persistUploadedFile } from "../services/storageService.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { escapeRegex } from "../utils/sanitize.js";

export const analyzeProduct = asyncHandler(async (req, res) => {
  const { productName, brand, productType = "skincare" } = req.body;
  const labelFile = req.files?.labelImage?.[0] || req.files?.image?.[0] || null;
  const photoFile = req.files?.productPhoto?.[0] || null;

  let manualIngredients = parseIndividualIngredients(req.body.ingredients);
  let extractedLabelText = "";

  if (manualIngredients.length === 0 && !labelFile && !photoFile) {
    throw new ApiError(
      400,
      "Provide an ingredient list or upload a product label image / photograph."
    );
  }

  // Step 2: Extract label text using OCR when label image or photo is provided
  const ocrTarget = labelFile || photoFile;
  if (ocrTarget) {
    try {
      const ocr = await extractTextFromImage(ocrTarget.path);
      extractedLabelText = ocr.text;
    } catch (err) {
      if (manualIngredients.length === 0) {
        throw err;
      }
    }
  }

  // Step 3: Identify individual ingredients
  const ocrIngredients = extractedLabelText
    ? parseIndividualIngredients(extractedLabelText)
    : [];
  const ingredients =
    manualIngredients.length > 0 ? manualIngredients : ocrIngredients;

  if (ingredients.length === 0) {
    throw new ApiError(
      422,
      "Could not identify individual ingredients. Please enter the ingredient list manually or upload a clearer label image."
    );
  }

  const [labelImageUrl, productPhotoUrl] = await Promise.all([
    labelFile ? persistUploadedFile(labelFile, "arogya-guard/products") : Promise.resolve(undefined),
    photoFile ? persistUploadedFile(photoFile, "arogya-guard/products") : Promise.resolve(undefined),
  ]);

  if (!isAiConfigured()) {
    const err = new ApiError(
      503,
      "AI credentials are missing or disabled. Configure ENABLE_AI_FEATURES=true and OPENAI_API_KEY in backend/.env to run live ingredient analysis."
    );
    err.details = {
      code: "AI_NOT_CONFIGURED",
      setupRequired: ["ENABLE_AI_FEATURES=true", "OPENAI_API_KEY"],
      parsedIngredientsPreview: ingredients.slice(0, 15),
    };
    throw err;
  }

  // Step 4: Retrieve reliable ingredient references
  const { retrieved, notes } = await retrieveIngredientInformation(ingredients);

  // Steps 5–8: Analyze functions, benefits, irritation, allergens, precautions via AI
  const aiAnalysis = await evaluateProductWithAI({
    productName,
    brand,
    productType,
    ingredients,
    retrievedReferences: retrieved,
  });

  if (notes.length > 0) {
    aiAnalysis.formulationConsiderations = [
      ...(aiAnalysis.formulationConsiderations || []),
      ...notes,
    ];
  }

  // Step 9: Save analysis in MongoDB
  const record = await ProductAnalysis.create({
    userId: req.user._id,
    productName,
    brand,
    productType,
    ingredients,
    ...(extractedLabelText && { extractedLabelText }),
    ...(labelImageUrl && { labelImageUrl }),
    ...(productPhotoUrl && { productPhotoUrl }),
    analysis: aiAnalysis,
  });

  res.status(201).json({
    success: true,
    ...record.toJSON(),
  });
});

export const getProductHistory = asyncHandler(async (req, res) => {
  const filter = { userId: req.user._id };
  const q = req.query.q?.trim();
  if (q) {
    const safeQ = escapeRegex(q);
    filter.$or = [
      { productName: { $regex: safeQ, $options: "i" } },
      { brand: { $regex: safeQ, $options: "i" } },
      { ingredients: { $elemMatch: { $regex: safeQ, $options: "i" } } },
    ];
  }

  const items = await ProductAnalysis.find(filter).sort({ createdAt: -1 }).limit(100);

  res.status(200).json({
    success: true,
    count: items.length,
    items,
  });
});

export const getProductById = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    item: req.resource,
  });
});

export const deleteProductById = asyncHandler(async (req, res) => {
  await req.resource.deleteOne();
  res.status(200).json({
    success: true,
    message: "Product analysis deleted.",
  });
});
