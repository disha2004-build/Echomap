
import cloudinary from "../config/cloudinary.js";

export const uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image"
      });
    }

    const folder =
      req.body.folder === "profiles"
        ? "echomap/profiles"
        : "echomap/stories";

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: "image"
        },
        (error, uploadedImage) => {
          if (error) reject(error);
          else resolve(uploadedImage);
        }
      );

      stream.end(req.file.buffer);
    });

    res.status(201).json({
      success: true,
      image: {
        url: result.secure_url,
        publicId: result.public_id
      }
    });
  } catch (error) {
    console.error("Cloudinary upload error:", error.message);

    res.status(500).json({
      success: false,
      message: "Image upload failed"
    });
  }
};
