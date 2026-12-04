
import express from "express";

import protect from "../middleware/auth.middleware.js";

import {
  getUserConnections
} from "../controllers/user.controller.js";

const router = express.Router();

router.get("/:userId/:type", protect, getUserConnections);

export default router;
