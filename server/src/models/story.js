
import mongoose from "mongoose";

const commentSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000
    },

    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  {
    timestamps: true
  }
);

const storySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Story title is required"],
      trim: true,
      maxlength: 100
    },

    description: {
      type: String,
      required: [true, "Story description is required"],
      trim: true,
      maxlength: 2000
    },

    location: {
      type: String,
      required: [true, "Location is required"],
      trim: true
    },

    coordinates: {
      latitude: {
        type: Number,
        required: true,
        min: -90,
        max: 90
      },

      longitude: {
        type: Number,
        required: true,
        min: -180,
        max: 180
      }
    },

    category: {
      type: String,
      enum: [
        "Memories",
        "Experiences",
        "Peaceful Places",
        "Hidden Gems",
        "Food",
        "Adventure",
        "Other"
      ],
      default: "Other"
    },

    image: {
      type: String,
      default: ""
    },

    imagePublicId: {
      type: String,
      default: ""
    },

    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    likes: {
      type: Number,
      default: 0,
      min: 0
    },

    likedBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      }
    ],

    comments: [commentSchema]
  },
  {
    timestamps: true
  }
);

storySchema.index({ createdAt: -1 });
storySchema.index({ author: 1 });
storySchema.index({ category: 1 });

const Story = mongoose.model("Story", storySchema);

export default Story;
