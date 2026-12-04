
import Story from "../models/story.js";
import User from "../models/user.js";
import { createNotification } from "../services/notification.service.js";

// Create a new story
export const createStory = async (req, res) => {
  try {
    const {
      title,
      description,
      location,
      coordinates,
      category,
      image,
      imagePublicId
    } = req.body;

    if (!title || !description || !location || !coordinates) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required story details"
      });
    }

    const latitude = Number(coordinates.latitude);
    const longitude = Number(coordinates.longitude);

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid coordinates"
      });
    }

    const story = await Story.create({
      title,
      description,
      location,
      coordinates: { latitude, longitude },
      category,
      image: image || "",
      imagePublicId: imagePublicId || "",
      author: req.user._id
    });

    await story.populate("author", "username profilePicture");

    res.status(201).json({
      success: true,
      message: "Story created successfully",
      story
    });
  } catch (error) {
    console.error("Create story error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to create story"
    });
  }
};

// Get all stories
export const getStories = async (req, res) => {
  try {
    const stories = await Story.find()
      .populate("author", "username profilePicture")
      .populate("comments.author", "username profilePicture")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      stories
    });
  } catch (error) {
    console.error("Get stories error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch stories"
    });
  }
};

// Update a story
export const updateStory = async (req, res) => {
  try {
    const story = await Story.findById(req.params.id);

    if (!story) {
      return res.status(404).json({
        success: false,
        message: "Story not found"
      });
    }

    if (story.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You cannot edit this story"
      });
    }

    const allowedFields = [
      "title",
      "description",
      "location",
      "category",
      "image",
      "imagePublicId"
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        story[field] = req.body[field];
      }
    }

    if (req.body.coordinates !== undefined) {
      const latitude = Number(req.body.coordinates.latitude);
      const longitude = Number(req.body.coordinates.longitude);

      if (
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        latitude < -90 ||
        latitude > 90 ||
        longitude < -180 ||
        longitude > 180
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid coordinates"
        });
      }

      story.coordinates = { latitude, longitude };
    }

    await story.save();
    await story.populate("author", "username profilePicture");

    res.status(200).json({
      success: true,
      message: "Story updated successfully",
      story
    });
  } catch (error) {
    console.error("Update story error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update story"
    });
  }
};

// Delete a story
export const deleteStory = async (req, res) => {
  try {
    const story = await Story.findById(req.params.id);

    if (!story) {
      return res.status(404).json({
        success: false,
        message: "Story not found"
      });
    }

    if (story.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You cannot delete this story"
      });
    }

    await story.deleteOne();

    // Remove this story from users' saved lists
    await User.updateMany(
      { savedStories: story._id },
      { $pull: { savedStories: story._id } }
    );

    res.status(200).json({
      success: true,
      message: "Story deleted successfully"
    });
  } catch (error) {
    console.error("Delete story error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete story"
    });
  }
};

// Like or unlike a story
export const toggleLike = async (req, res) => {
  try {
    const story = await Story.findById(req.params.id)
      .populate("author", "username");

    if (!story) {
      return res.status(404).json({
        success: false,
        message: "Story not found"
      });
    }

    const userId = req.user._id.toString();

    const alreadyLiked = story.likedBy.some(
      id => id.toString() === userId
    );

    if (alreadyLiked) {
      story.likedBy.pull(req.user._id);
    } else {
      story.likedBy.addToSet(req.user._id);

      await createNotification({
        recipient: story.author._id,
        sender: req.user._id,
        type: "like",
        story: story._id,
        message: `${req.user.username} liked your story "${story.title}"`
      });
    }

    story.likes = story.likedBy.length;
    await story.save();

    res.status(200).json({
      success: true,
      liked: !alreadyLiked,
      likes: story.likes
    });
  } catch (error) {
    console.error("Toggle like error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update like"
    });
  }
};

// Add a comment
export const addComment = async (req, res) => {
  try {
    const text = req.body.text?.trim();

    if (!text || text.length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Comment must contain between 1 and 1000 characters"
      });
    }

    const story = await Story.findById(req.params.id)
      .populate("author", "username");

    if (!story) {
      return res.status(404).json({
        success: false,
        message: "Story not found"
      });
    }

    story.comments.push({
      text,
      author: req.user._id
    });

    await story.save();
    await story.populate("comments.author", "username profilePicture");

    const comment = story.comments[story.comments.length - 1];

    await createNotification({
      recipient: story.author._id,
      sender: req.user._id,
      type: "comment",
      story: story._id,
      message: `${req.user.username} commented on your story "${story.title}"`
    });

    res.status(201).json({
      success: true,
      message: "Comment added successfully",
      comment
    });
  } catch (error) {
    console.error("Add comment error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to add comment"
    });
  }
};

// Delete a comment
export const deleteComment = async (req, res) => {
  try {
    const story = await Story.findById(req.params.id);

    if (!story) {
      return res.status(404).json({
        success: false,
        message: "Story not found"
      });
    }

    const comment = story.comments.id(req.params.commentId);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found"
      });
    }

    if (comment.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You cannot delete this comment"
      });
    }

    comment.deleteOne();
    await story.save();

    res.status(200).json({
      success: true,
      message: "Comment deleted successfully"
    });
  } catch (error) {
    console.error("Delete comment error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete comment"
    });
  }
};

// Save or unsave a story
export const toggleSavedStory = async (req, res) => {
  try {
    const story = await Story.findById(req.params.id);

    if (!story) {
      return res.status(404).json({
        success: false,
        message: "Story not found"
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    const alreadySaved = user.savedStories.some(
      id => id.toString() === story._id.toString()
    );

    if (alreadySaved) {
      user.savedStories.pull(story._id);
    } else {
      user.savedStories.addToSet(story._id);
    }

    await user.save();

    res.status(200).json({
      success: true,
      saved: !alreadySaved,
      message: alreadySaved
        ? "Story removed from Saved Places"
        : "Story added to Saved Places"
    });
  } catch (error) {
    console.error("Toggle saved story error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update Saved Places"
    });
  }
};

// Get all saved stories of the logged-in user
export const getSavedStories = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate({
        path: "savedStories",
        populate: [
          {
            path: "author",
            select: "username profilePicture"
          },
          {
            path: "comments.author",
            select: "username profilePicture"
          }
        ]
      });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    const savedStories = user.savedStories.filter(Boolean);

    res.status(200).json({
      success: true,
      count: savedStories.length,
      stories: savedStories
    });
  } catch (error) {
    console.error("Get saved stories error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch Saved Places"
    });
  }
};
