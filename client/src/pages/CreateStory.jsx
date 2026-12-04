
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { ImagePlus, X } from "lucide-react";
import LocationPicker from "../components/LocationPicker";

const API_URL = "http://localhost:5000/api";

function CreateStory() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    location: "",
    latitude: "13.3525",
    longitude: "74.7928",
    category: "Memories"
  });

  const [locationSelected, setLocationSelected] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleCoordinatesChange = ({ latitude, longitude, name }) => {
    setFormData((previous) => ({
      ...previous,
      latitude: String(latitude),
      longitude: String(longitude),
      location: name || previous.location
    }));

    setLocationSelected(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be smaller than 5 MB.");
      return;
    }

    setError("");
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const removeImage = () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setImageFile(null);
    setImagePreview("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!token) {
      setError("Please log in again.");
      return;
    }

    if (!locationSelected) {
      setError("Please search for and select a location on the map.");
      return;
    }

    if (!formData.location.trim()) {
      setError("Please enter the selected location name.");
      return;
    }

    setLoading(true);

    try {
      let image = "";
      let imagePublicId = "";

      // Upload the selected photo to Cloudinary first.
      if (imageFile) {
        const uploadData = new FormData();
        uploadData.append("image", imageFile);
        uploadData.append("folder", "stories");

        const uploadResponse = await axios.post(
          `${API_URL}/uploads/image`,
          uploadData,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        image = uploadResponse.data.image.url;
        imagePublicId = uploadResponse.data.image.publicId;
      }

      const storyData = {
        title: formData.title,
        description: formData.description,
        location: formData.location,
        coordinates: {
          latitude: Number(formData.latitude),
          longitude: Number(formData.longitude)
        },
        category: formData.category,
        image,
        imagePublicId
      };

      await axios.post(
        `${API_URL}/stories`,
        storyData,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert("Your Echo was created successfully!");
      navigate("/explore");

    } catch (err) {
      console.error("Create story error:", err);

      setError(
        err.response?.data?.message ||
        "Could not create your story. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-story-page">
      <div className="create-story-card">

        <Link to="/explore" className="back-link">
          ← Back to Explore
        </Link>

        <p className="eyebrow">SHARE YOUR EXPERIENCE</p>

        <h1>Create an <span>Echo</span></h1>

        <p className="create-description">
          Every place has a story. Share yours with the world.
        </p>

        <form onSubmit={handleSubmit}>

          <label>Story Title</label>
          <input
            type="text"
            name="title"
            placeholder="Give your story a title"
            value={formData.title}
            onChange={handleChange}
            maxLength={100}
            required
          />

          <label>Description</label>
          <textarea
            name="description"
            placeholder="Tell us what makes this place special..."
            value={formData.description}
            onChange={handleChange}
            maxLength={2000}
            rows={5}
            required
          />

          <label>Story Image (Optional)</label>

          <div className="story-image-upload">
            {imagePreview ? (
              <div className="story-image-preview">
                <img src={imagePreview} alt="Story preview" />

                <button
                  type="button"
                  onClick={removeImage}
                  aria-label="Remove image"
                >
                  <X size={18} />
                </button>
              </div>
            ) : (
              <label className="story-upload-label">
                <ImagePlus size={28} />
                <span>Choose a photo</span>
                <small>JPG, PNG, WEBP or GIF · Maximum 5 MB</small>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleImageChange}
                  hidden
                />
              </label>
            )}
          </div>

          <label>Select Story Location</label>

          <LocationPicker
            coordinates={{
              latitude: Number(formData.latitude),
              longitude: Number(formData.longitude)
            }}
            setCoordinates={handleCoordinatesChange}
          />

          <label>Location Name</label>
          <input
            type="text"
            name="location"
            placeholder="Select a place on the map"
            value={formData.location}
            onChange={handleChange}
            required
          />

          <label>Category</label>

          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
          >
            <option value="Memories">Memories</option>
            <option value="Experiences">Experiences</option>
            <option value="Peaceful Places">Peaceful Places</option>
            <option value="Hidden Gems">Hidden Gems</option>
            <option value="Food">Food</option>
            <option value="Adventure">Adventure</option>
            <option value="Other">Other</option>
          </select>

          {error && <p className="auth-error">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Publishing..." : "Publish Echo"}
          </button>

        </form>
      </div>
    </div>
  );
}

export default CreateStory;
