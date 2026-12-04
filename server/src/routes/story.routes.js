
import express from "express";

import {
  createStory,
  getStories,
  updateStory,
  deleteStory,
  toggleLike,
  addComment,
  deleteComment,
  toggleSavedStory,
  getSavedStories
} from "../controllers/story.controller.js";

import protect from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/", getStories);

// Saved Places
router.get("/saved", protect, getSavedStories);
router.post("/:id/save", protect, toggleSavedStory);

// Story operations
router.post("/", protect, createStory);
router.put("/:id", protect, updateStory);
router.delete("/:id", protect, deleteStory);

// Likes and comments
router.post("/:id/like", protect, toggleLike);
router.post("/:id/comments", protect, addComment);
router.delete("/:id/comments/:commentId", protect, deleteComment);

export default router;
