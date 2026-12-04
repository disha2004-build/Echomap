
import express from "express";

import protect from "../middleware/auth.middleware.js";

import {
  getProfile,
  updateProfile,
  getPublicProfile
} from "../controllers/profile.controller.js";

const router = express.Router();

router.get("/", protect, getProfile);
router.put("/", protect, updateProfile);
router.get("/:userId", protect, getPublicProfile);

export default router;
