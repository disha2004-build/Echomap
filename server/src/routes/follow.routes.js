
import express from "express";

import protect from "../middleware/auth.middleware.js";

import {
  toggleFollow,
  searchUsers
} from "../controllers/follow.controller.js";

const router = express.Router();

router.get("/search", protect, searchUsers);
router.post("/:userId", protect, toggleFollow);

export default router;
