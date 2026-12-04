
import User from "../models/user.js";

export const getUserConnections = async (req, res) => {
  try {
    const { type } = req.params;

    if (!["followers", "following"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid connection type"
      });
    }

    const user = await User.findById(req.params.userId)
      .populate(type, "username profilePicture bio");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    res.status(200).json({
      success: true,
      users: user[type]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch connections"
    });
  }
};

