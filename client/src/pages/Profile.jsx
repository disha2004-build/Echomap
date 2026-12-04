
import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  User,
  Camera,
  Edit3,
  Save,
  X,
  MapPin,
  BookOpen,
  Plus,
  Users,
  Heart
} from "lucide-react";

const API_URL = "http://localhost:5000/api";

function Profile() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [user, setUser] = useState(null);
  const [stories, setStories] = useState([]);
  const [stats, setStats] = useState({
    stories: 0,
    followers: 0,
    following: 0,
    likes: 0
  });

  const [formData, setFormData] = useState({
    username: "",
    bio: "",
    profilePicture: "",
    profilePicturePublicId: ""
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfileAndStories = async () => {
      try {
        const headers = {
          Authorization: `Bearer ${token}`
        };

        const [profileResponse, storiesResponse] =
          await Promise.all([
            axios.get(`${API_URL}/auth/profile`, { headers }),
            axios.get(`${API_URL}/stories`, { headers })
          ]);

        const profile = profileResponse.data.user;
        const allStories = storiesResponse.data.stories || [];

        setUser(profile);

        setFormData({
          username: profile.username || "",
          bio: profile.bio || "",
          profilePicture: profile.profilePicture || "",
          profilePicturePublicId:
            profile.profilePicturePublicId || ""
        });

        setStats(profileResponse.data.stats || {
          stories: 0,
          followers: 0,
          following: 0,
          likes: 0
        });

        const myStories = allStories.filter(
          (story) =>
            String(story.author?._id) === String(profile._id)
        );

        setStories(myStories);

      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load profile."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfileAndStories();
  }, [token]);

  const handleChange = (e) => {
    setFormData((previous) => ({
      ...previous,
      [e.target.name]: e.target.value
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Profile picture must be smaller than 5 MB.");
      return;
    }

    setError("");
    setImageFile(file);

    const preview = URL.createObjectURL(file);
    setImagePreview(preview);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      let profilePicture = formData.profilePicture;
      let profilePicturePublicId = formData.profilePicturePublicId;

      // Upload selected profile photo to Cloudinary.
      if (imageFile) {
        const uploadData = new FormData();
        uploadData.append("image", imageFile);
        uploadData.append("folder", "profiles");

        const uploadResponse = await axios.post(
          `${API_URL}/uploads/image`,
          uploadData,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        profilePicture = uploadResponse.data.image.url;
        profilePicturePublicId =
          uploadResponse.data.image.publicId;
      }

      const response = await axios.put(
        `${API_URL}/auth/profile`,
        {
          username: formData.username,
          bio: formData.bio,
          profilePicture,
          profilePicturePublicId
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const updatedUser = response.data.user;

      setUser(updatedUser);

      setFormData({
        username: updatedUser.username || "",
        bio: updatedUser.bio || "",
        profilePicture: updatedUser.profilePicture || "",
        profilePicturePublicId:
          updatedUser.profilePicturePublicId || ""
      });

      setImageFile(null);
      setImagePreview("");
      setEditing(false);

      localStorage.setItem("user", JSON.stringify(updatedUser));

      alert("Profile updated successfully!");

    } catch (err) {
      console.error("Profile update error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const cancelEditing = () => {
    setFormData({
      username: user.username || "",
      bio: user.bio || "",
      profilePicture: user.profilePicture || "",
      profilePicturePublicId:
        user.profilePicturePublicId || ""
    });

    setImageFile(null);
    setImagePreview("");
    setEditing(false);
    setError("");
  };

  if (loading) {
    return <div className="profile-loading">Loading profile...</div>;
  }

  if (!user) {
    return (
      <div className="profile-error">
        {error || "Profile not found."}
      </div>
    );
  }

  const displayedPicture = imagePreview || formData.profilePicture;

  return (
    <div className="profile-page">
      <div className="profile-container">

        <div className="profile-header">
          <div>
            <p className="profile-eyebrow">YOUR ECHOMAP ACCOUNT</p>
            <h1>My Profile</h1>
            <p>Manage your identity and share a little about yourself.</p>
          </div>

          {!editing && (
            <button
              className="profile-edit-btn"
              onClick={() => setEditing(true)}
            >
              <Edit3 size={17} />
              Edit Profile
            </button>
          )}
        </div>

        <div className="profile-card">

          <div className="profile-avatar">
            {displayedPicture ? (
              <img src={displayedPicture} alt="Profile" />
            ) : (
              <User size={55} />
            )}
          </div>

          {editing ? (
            <form onSubmit={handleSave} className="profile-form">

              <label>Username</label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                minLength={3}
                maxLength={30}
                required
              />

              <label>Email</label>
              <input
                type="email"
                value={user.email}
                disabled
              />

              <label>Bio</label>
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                placeholder="Tell the EchoMap community about yourself..."
                maxLength={500}
                rows={4}
              />

              <label>Profile Picture</label>

              <div className="profile-photo-upload">
                <label className="profile-photo-label">
                  <Camera size={20} />
                  Choose Profile Photo
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleImageChange}
                    hidden
                  />
                </label>

                <small>JPG, PNG or WEBP · Maximum 5 MB</small>
              </div>

              {error && <p className="profile-error">{error}</p>}

              <div className="profile-actions">
                <button
                  type="submit"
                  className="profile-save-btn"
                  disabled={saving}
                >
                  <Save size={17} />
                  {saving ? "Saving..." : "Save Changes"}
                </button>

                <button
                  type="button"
                  className="profile-cancel-btn"
                  onClick={cancelEditing}
                >
                  <X size={17} />
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="profile-details">
              <h2>{user.username}</h2>
              <p className="profile-email">{user.email}</p>

              <div className="profile-bio">
                {user.bio || "No bio added yet. Tell your story!"}
              </div>

              <div className="profile-member">
                <Camera size={16} />
                EchoMap Member
                {user.createdAt && (
                  <span>
                    · Joined {new Date(user.createdAt).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="profile-stats">
          <div className="profile-stat">
            <BookOpen size={21} />
            <strong>{stats.stories}</strong>
            <span>Stories</span>
          </div>

          <div className="profile-stat">
            <Users size={21} />
            <strong>{stats.followers}</strong>
            <span>Followers</span>
          </div>

          <div className="profile-stat">
            <Users size={21} />
            <strong>{stats.following}</strong>
            <span>Following</span>
          </div>

          <div className="profile-stat">
            <Heart size={21} />
            <strong>{stats.likes}</strong>
            <span>Likes received</span>
          </div>
        </div>

        <section className="my-stories-section">

          <div className="my-stories-header">
            <div>
              <p className="profile-eyebrow">YOUR CONTRIBUTIONS</p>
              <h2>My Stories</h2>
              <p>All the places and experiences you've shared.</p>
            </div>

            <div className="story-count">
              <BookOpen size={18} />
              {stories.length} Stories
            </div>
          </div>

          {stories.length === 0 ? (
            <div className="empty-stories">
              <MapPin size={42} />
              <h3>No stories yet</h3>
              <p>
                Your journey starts here. Share your first place
                and the story behind it!
              </p>

              <button
                className="create-button"
                onClick={() => navigate("/create-story")}
              >
                <Plus size={18} />
                Create Your First Echo
              </button>
            </div>
          ) : (
            <div className="my-stories-grid">
              {stories.map((story) => (
                <article className="my-story-card" key={story._id}>

                  <div className="my-story-image">
                    {story.image ? (
                      <img src={story.image} alt={story.title} />
                    ) : (
                      <div className="my-story-placeholder">
                        <MapPin size={35} />
                        <span>Every place has a story</span>
                      </div>
                    )}
                  </div>

                  <div className="my-story-content">
                    <span className="my-story-category">
                      {story.category}
                    </span>

                    <h3>{story.title}</h3>

                    <p className="my-story-location">
                      <MapPin size={15} />
                      {story.location}
                    </p>

                    <p className="my-story-description">
                      {story.description}
                    </p>

                    <div className="my-story-footer">
                      <span>
                        {new Date(story.createdAt).toLocaleDateString()}
                      </span>
                      <span>♥ {story.likes || 0}</span>
                    </div>
                  </div>

                </article>
              ))}
            </div>
          )}

        </section>
      </div>
    </div>
  );
}

export default Profile;
