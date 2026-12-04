
import express from "express";
import protect from "../middleware/auth.middleware.js";

const router = express.Router();

// Public health check
router.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "EchoMap API is running!",
    application: "EchoMap",
    version: "1.0.0"
  });
});

// Protected test route
router.get("/protected", protect, (req, res) => {
  res.status(200).json({
    success: true,
    message: "You have accessed a protected route!",
    user: {
      id: req.user._id,
      username: req.user.username,
      email: req.user.email
    }
  });
});

export default router;
