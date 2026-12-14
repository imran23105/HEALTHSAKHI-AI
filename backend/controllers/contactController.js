import ContactMessage from "../models/ContactMessage.js";
import asyncHandler from "../utils/asyncHandler.js";
import logger from "../utils/logger.js";

export const submitContactMessage = asyncHandler(async (req, res) => {
  const { name, email, topic, message } = req.body;

  const saved = await ContactMessage.create({
    name,
    email,
    topic: topic || "general",
    message,
    userId: req.user?._id,
  });

  logger.info("Contact message received", { messageId: saved._id.toString() });

  res.status(201).json({
    success: true,
    message: "Your message has been received.",
    item: saved,
  });
});
