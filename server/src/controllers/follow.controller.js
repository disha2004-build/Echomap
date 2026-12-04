
import User from "../models/user.js";
import { createNotification } from "../services/notification.service.js";

export const toggleFollow = async (req, res) => {
  try {
    const currentUserId = req.user._id;
    const targetUserId = req.params.userId;

    if (currentUserId.toString() === targetUserId) {
      return res.status(400).json({
        success: false,
        message: "You cannot follow yourself"
      });
    }

    const [currentUser, targetUser] = await Promise.all([
      User.findById(currentUserId),
      User.findById(targetUserId)
    ]);

    if (!currentUser || !targetUser || !targetUser.isActive) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    const alreadyFollowing = currentUser.following.some(
      id => id.toString() === targetUserId
    );

    if (alreadyFollowing) {
      currentUser.following.pull(targetUser._id);
      targetUser.followers.pull(currentUser._id);
    } else {
      currentUser.following.addToSet(targetUser._id);
      targetUser.followers.addToSet(currentUser._id);

      await createNotification({
        recipient: targetUser._id,
        sender: currentUser._id,
        type: "follow",
        message: `${currentUser.username} started following you`
      });
    }

    await Promise.all([currentUser.save(), targetUser.save()]);

    res.status(200).json({
      success: true,
      following: !alreadyFollowing,
      followersCount: targetUser.followers.length,
      message: alreadyFollowing
        ? "User unfollowed"
        : "User followed"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to update follow status"
    });
  }
};

export const searchUsers = async (req, res) => {
  try {
    const query = (req.query.q || "").trim();

    if (!query) {
      return res.status(200).json({
        success: true,
        users: []
      });
    }

    const users = await User.find({
      isActive: true,
      _id: { $ne: req.user._id },
      username: { $regex: query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" }
    })
      .select("username profilePicture bio")
      .limit(20);

    res.status(200).json({
      success: true,
      users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to search users"
    });
  }
};
