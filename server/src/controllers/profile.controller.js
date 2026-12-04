
import User from "../models/user.js";
import Story from "../models/story.js";

// Get logged-in user's profile
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select(
      "username email bio profilePicture followers following createdAt"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    const [storyCount, storyLikes] = await Promise.all([
      Story.countDocuments({ author: user._id }),
      Story.aggregate([
        { $match: { author: user._id } },
        { $group: { _id: null, total: { $sum: "$likes" } } }
      ])
    ]);

    res.status(200).json({
      success: true,
      user,
      stats: {
        stories: storyCount,
        followers: user.followers.length,
        following: user.following.length,
        likes: storyLikes[0]?.total || 0
      }
    });
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to fetch profile"
    });
  }
};

// Get another user's public profile
export const getPublicProfile = async (req, res) => {
  try {
    const userId = req.params.userId;

    if (!userId || !/^[0-9a-fA-F]{24}$/.test(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID"
      });
    }

    const user = await User.findById(userId).select(
      "username bio profilePicture followers following createdAt isActive"
    );

    if (!user || user.isActive === false) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    const stories = await Story.find({ author: user._id })
      .populate("author", "username profilePicture")
      .sort({ createdAt: -1 });

    const currentUserId = req.user?._id?.toString();

    res.status(200).json({
      success: true,
      user,
      stories,
      stats: {
        stories: stories.length,
        followers: user.followers.length,
        following: user.following.length,
        likes: stories.reduce(
          (total, story) => total + (story.likes || 0),
          0
        )
      },
      isFollowing: currentUserId
        ? user.followers.some(
            id => id.toString() === currentUserId
          )
        : false
    });
  } catch (error) {
    console.error("Get public profile error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to fetch public profile"
    });
  }
};

// Update logged-in user's profile
export const updateProfile = async (req, res) => {
  try {
    const {
      username,
      bio,
      profilePicture,
      profilePicturePublicId
    } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    if (username !== undefined) {
      const cleanUsername = username.trim();

      if (cleanUsername.length < 3 || cleanUsername.length > 30) {
        return res.status(400).json({
          success: false,
          message: "Username must be between 3 and 30 characters"
        });
      }

      user.username = cleanUsername;
    }

    if (bio !== undefined) {
      if (bio.length > 500) {
        return res.status(400).json({
          success: false,
          message: "Bio cannot exceed 500 characters"
        });
      }

      user.bio = bio;
    }

    if (profilePicture !== undefined) {
      user.profilePicture = profilePicture;
    }

    if (profilePicturePublicId !== undefined) {
      user.profilePicturePublicId = profilePicturePublicId;
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        bio: user.bio,
        profilePicture: user.profilePicture,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to update profile"
    });
  }
};
