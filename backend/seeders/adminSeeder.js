import dotenv from "dotenv";
dotenv.config();

import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import User from "../models/User.js";

/**
 * Secure initial admin seeder reading credentials strictly from environment variables.
 * Never embeds hardcoded plaintext admin passwords in source code.
 */
export const seedInitialAdmin = async () => {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD?.trim();
  const name = process.env.ADMIN_NAME?.trim() || "Arogya Guard Administrator";

  if (!email || !password) {
    console.error(
      "Admin seeder requires ADMIN_EMAIL and ADMIN_PASSWORD environment variables (e.g. in backend/.env)."
    );
    return false;
  }

  if (password.length < 10) {
    console.error("ADMIN_PASSWORD must be at least 10 characters long.");
    return false;
  }

  const salt = await bcrypt.genSalt(12);
  const passwordHash = await bcrypt.hash(password, salt);

  const existing = await User.findOne({ email });
  if (existing) {
    existing.role = "admin";
    existing.isActive = true;
    existing.name = name;
    existing.passwordHash = passwordHash;
    await existing.save();
    console.log(`Updated initial admin account: ${email}`);
  } else {
    await User.create({
      name,
      email,
      passwordHash,
      role: "admin",
      isActive: true,
    });
    console.log(`Created initial admin account: ${email}`);
  }
  return true;
};

if (process.argv[1] && process.argv[1].endsWith("adminSeeder.js")) {
  connectDB()
    .then(() => seedInitialAdmin())
    .then(async (ok) => {
      await mongoose.disconnect();
      process.exit(ok ? 0 : 1);
    })
    .catch((err) => {
      console.error("Admin seeder failed:", err);
      process.exit(1);
    });
}
