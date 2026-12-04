
import { useState, useEffect } from "react";
import axios from "axios";
import { Sparkles, SlidersHorizontal, X } from "lucide-react";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import StoryCard from "../components/StoryCard";
import MapView from "../components/MapView";

const API_URL = "http://localhost:5000/api";

function Explore() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Stories");

  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editingStory, setEditingStory] = useState(null);
  const [saving, setSaving] = useState(false);

  const [editData, setEditData] = useState({
    title: "",
    description: "",
    location: "",
    category: ""
  });

  const [likingStories, setLikingStories] = useState([]);

  // Saved Places state
  const [savedStoryIds, setSavedStoryIds] = useState([]);
  const [savingStories, setSavingStories] = useState([]);
  const [viewMode, setViewMode] = useState("explore");

  const token = localStorage.getItem("token");

  let currentUser = {};

  try {
    currentUser = JSON.parse(
      localStorage.getItem("user") || "{}"
    );
  } catch {
    currentUser = {};
  }

  const currentUserId = currentUser._id || currentUser.id;

  const authHeaders = {
    Authorization: `Bearer ${token}`
  };

  // Fetch stories from MongoDB
  const fetchStories = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(`${API_URL}/stories`);

      const fetchedStories = response.data.stories.map((story) => ({
        id: story._id,
        title: story.title,
        description: story.description,
        location: story.location,

        coordinates: [
          Number(story.coordinates.latitude),
          Number(story.coordinates.longitude)
        ],

        category: story.category,
        author: story.author || null,
        authorId: story.author?._id,

        likes: story.likes || 0,

        liked: (story.likedBy || []).some(
          (id) => String(id) === String(currentUserId)
        ),

        comments: story.comments || [],
        image: story.image || ""
      }));

      setStories(fetchedStories);
    } catch (err) {
      console.error("Error fetching stories:", err);

      setError(
        err.response?.data?.message ||
        "Could not load stories. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Fetch Saved Places from MongoDB
  const fetchSavedPlaces = async () => {
    if (!token) return;

    try {
      const response = await axios.get(
        `${API_URL}/stories/saved`,
        { headers: authHeaders }
      );

      const ids = (response.data.stories || []).map(
        (story) => String(story._id)
      );

      setSavedStoryIds(ids);
    } catch (err) {
      console.error("Error fetching Saved Places:", err);
    }
  };

  useEffect(() => {
    fetchStories();
    fetchSavedPlaces();
  }, []);

  // Save or remove a story
  const handleToggleSave = async (storyId) => {
    if (!token) {
      alert("Please login to save a place.");
      return;
    }

    if (savingStories.includes(storyId)) return;

    try {
      setSavingStories((previous) => [...previous, storyId]);

      const response = await axios.post(
        `${API_URL}/stories/${storyId}/save`,
        {},
        { headers: authHeaders }
      );

      if (response.data.saved) {
        setSavedStoryIds((previous) => [
          ...previous,
          String(storyId)
        ]);
      } else {
        setSavedStoryIds((previous) =>
          previous.filter((id) => id !== String(storyId))
        );
      }
    } catch (err) {
      console.error("Save story error:", err);

      alert(
        err.response?.data?.message ||
        "Could not update Saved Places."
      );
    } finally {
      setSavingStories((previous) =>
        previous.filter((id) => id !== storyId)
      );
    }
  };

  // Open Saved Places
  const handleSavedPlaces = async () => {
    setViewMode("saved");
    setCategory("All Stories");
    setSearch("");

    await fetchSavedPlaces();

    goToSection("stories-section");
  };

  // Edit story
  const handleEdit = (story) => {
    setEditingStory(story);

    setEditData({
      title: story.title,
      description: story.description,
      location: story.location,
      category: story.category
    });
  };

  const handleEditChange = (e) => {
    setEditData((previous) => ({
      ...previous,
      [e.target.name]: e.target.value
    }));
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      await axios.put(
        `${API_URL}/stories/${editingStory.id}`,
        editData,
        { headers: authHeaders }
      );

      await fetchStories();
      setEditingStory(null);

      alert("Story updated successfully!");
    } catch (err) {
      console.error("Update error:", err);

      alert(
        err.response?.data?.message ||
        "Could not update story."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete story
  const handleDelete = async (storyId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this story?"
    );

    if (!confirmed) return;

    try {
      await axios.delete(
        `${API_URL}/stories/${storyId}`,
        { headers: authHeaders }
      );

      setStories((previous) =>
        previous.filter((story) => story.id !== storyId)
      );

      setSavedStoryIds((previous) =>
        previous.filter((id) => id !== String(storyId))
      );

      alert("Story deleted successfully!");
    } catch (err) {
      console.error("Delete error:", err);

      alert(
        err.response?.data?.message ||
        "Could not delete story."
      );
    }
  };

  // Like or unlike a story
  const handleLike = async (storyId) => {
    if (!token) {
      alert("Please login to like a story.");
      return;
    }

    if (likingStories.includes(storyId)) return;

    try {
      setLikingStories((previous) => [
        ...previous,
        storyId
      ]);

      const response = await axios.post(
        `${API_URL}/stories/${storyId}/like`,
        {},
        { headers: authHeaders }
      );

      setStories((previous) =>
        previous.map((story) =>
          story.id === storyId
            ? {
                ...story,
                likes: response.data.likes,
                liked: response.data.liked
              }
            : story
        )
      );
    } catch (err) {
      console.error("Like error:", err);

      alert(
        err.response?.data?.message ||
        "Could not update like."
      );
    } finally {
      setLikingStories((previous) =>
        previous.filter((id) => id !== storyId)
      );
    }
  };

  // Add a comment
  const handleAddComment = async (storyId, commentText) => {
    if (!token) {
      alert("Please login to comment.");
      return;
    }

    try {
      const response = await axios.post(
        `${API_URL}/stories/${storyId}/comments`,
        { text: commentText },
        { headers: authHeaders }
      );

      const newComment = response.data.comment;

      setStories((previous) =>
        previous.map((story) =>
          story.id === storyId
            ? {
                ...story,
                comments: [...story.comments, newComment]
              }
            : story
        )
      );

      return true;
    } catch (err) {
      console.error("Add comment error:", err);

      alert(
        err.response?.data?.message ||
        "Could not add comment."
      );

      throw err;
    }
  };

  // Delete a comment
  const handleDeleteComment = async (storyId, commentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this comment?"
    );

    if (!confirmed) return;

    try {
      await axios.delete(
        `${API_URL}/stories/${storyId}/comments/${commentId}`,
        { headers: authHeaders }
      );

      setStories((previous) =>
        previous.map((story) =>
          story.id === storyId
            ? {
                ...story,
                comments: story.comments.filter(
                  (comment) => comment._id !== commentId
                )
              }
            : story
        )
      );
    } catch (err) {
      console.error("Delete comment error:", err);

      alert(
        err.response?.data?.message ||
        "Could not delete comment."
      );
    }
  };

  // Search and category filtering
  const filteredStories = stories.filter((story) => {
    const searchableText = [
      story.title,
      story.location,
      story.description,
      story.category,
      story.author?.username
    ]
      .join(" ")
      .toLowerCase();

    const matchesSearch = searchableText.includes(
      search.trim().toLowerCase()
    );

    const matchesCategory =
      category === "All Stories" ||
      story.category === category;

    return matchesSearch && matchesCategory;
  });

  // Show either all stories or saved stories
  const displayedStories =
    viewMode === "saved"
      ? filteredStories.filter((story) =>
          savedStoryIds.includes(String(story.id))
        )
      : filteredStories;

  // Scroll to a section
  const goToSection = (sectionId) => {
    document.getElementById(sectionId)?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  };

  // Explore Map
  const handleExploreMap = () => {
    setViewMode("explore");
    goToSection("map-section");
  };

  // MoodMap
  const handleMoodMap = () => {
    setViewMode("explore");
    setCategory("Peaceful Places");
    goToSection("stories-section");
  };

  // Discover
  const handleDiscover = () => {
    setViewMode("explore");
    setCategory("All Stories");
    setSearch("");
    goToSection("stories-section");
  };

  return (
    <div className="app-shell">

      <Navbar
        search={search}
        setSearch={setSearch}
      />

      <div className="dashboard-layout">

        <Sidebar
          category={category}
          setCategory={setCategory}
          onExploreMap={handleExploreMap}
          onDiscover={handleDiscover}
          onMoodMap={handleMoodMap}
          onSavedPlaces={handleSavedPlaces}
        />

        <main className="explore-main">

          {/* Welcome section */}
          <section className="welcome-section">
            <div>
              <p className="eyebrow">
                YOUR WORLD, YOUR STORIES
              </p>

              <h1>
                Explore the world through <span>stories.</span>
              </h1>

              <p className="welcome-description">
                Discover beautiful places, meaningful memories
                and experiences shared by people around the world.
              </p>
            </div>

            <div className="welcome-decoration">
              <Sparkles size={38} />
            </div>
          </section>

          {/* Map section */}
          {viewMode !== "saved" && (
            <section className="map-section" id="map-section">
              <div className="section-heading">
                <div>
                  <h2>Explore the map</h2>
                  <p>
                    Discover stories from every corner of the world.
                  </p>
                </div>

                <button
                  type="button"
                  className="filter-button"
                  onClick={() => {
                    setCategory("All Stories");
                    setSearch("");
                  }}
                >
                  <SlidersHorizontal size={17} />
                  Reset Filters
                </button>
              </div>

              <MapView stories={filteredStories} />
            </section>
          )}

          {/* Stories section */}
          <section className="stories-section" id="stories-section">
            <div className="section-heading">
              <div>
                <h2>
                  {viewMode === "saved"
                    ? "Your Saved Places"
                    : "Stories worth discovering"}
                </h2>

                <p>
                  {viewMode === "saved"
                    ? "The places and stories you've bookmarked."
                    : "Experiences shared by the global community."}
                </p>
              </div>

              <span className="story-count">
                {displayedStories.length} stories
              </span>
            </div>

            {loading ? (
              <p className="empty-message">
                Loading stories...
              </p>
            ) : error ? (
              <p className="empty-message">
                {error}
              </p>
            ) : (
              <div className="story-grid">
                {displayedStories.length > 0 ? (
                  displayedStories.map((story) => (
                    <StoryCard
                      key={story.id}
                      story={story}

                      isOwner={
                        currentUserId &&
                        String(story.authorId) === String(currentUserId)
                      }

                      onEdit={() => handleEdit(story)}

                      onDelete={() => handleDelete(story.id)}

                      onLike={() => handleLike(story.id)}

                      isLiking={likingStories.includes(story.id)}

                      onAddComment={(text) =>
                        handleAddComment(story.id, text)
                      }

                      onDeleteComment={(commentId) =>
                        handleDeleteComment(story.id, commentId)
                      }

                      currentUserId={currentUserId}

                      // Saved Places props
                      isSaved={savedStoryIds.includes(String(story.id))}
                      onToggleSave={() => handleToggleSave(story.id)}
                      isSaving={savingStories.includes(story.id)}
                    />
                  ))
                ) : (
                  <p className="empty-message">
                    {viewMode === "saved"
                      ? "You haven't saved any places yet. Click the bookmark on a story to save it here."
                      : "No stories found. Try another search or category."}
                  </p>
                )}
              </div>
            )}
          </section>

          <footer className="main-footer">
            EchoMap © 2026 · Every place has a story.
          </footer>

        </main>
      </div>

      {/* Edit Story Modal */}
      {editingStory && (
        <div className="edit-modal-overlay">
          <div className="edit-modal">

            <div className="edit-modal-header">
              <h2>Edit your Echo</h2>

              <button
                type="button"
                onClick={() => setEditingStory(null)}
                className="edit-close-button"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit}>
              <label>Story title</label>

              <input
                name="title"
                value={editData.title}
                onChange={handleEditChange}
                required
                maxLength={100}
              />

              <label>Description</label>

              <textarea
                name="description"
                value={editData.description}
                onChange={handleEditChange}
                required
                maxLength={2000}
                rows={4}
              />

              <label>Location</label>

              <input
                name="location"
                value={editData.location}
                onChange={handleEditChange}
                required
              />

              <label>Category</label>

              <select
                name="category"
                value={editData.category}
                onChange={handleEditChange}
              >
                <option value="Memories">Memories</option>
                <option value="Experiences">Experiences</option>
                <option value="Peaceful Places">Peaceful Places</option>
                <option value="Hidden Gems">Hidden Gems</option>
                <option value="Food">Food</option>
                <option value="Adventure">Adventure</option>
                <option value="Other">Other</option>
              </select>

              <div className="edit-modal-actions">
                <button
                  type="button"
                  onClick={() => setEditingStory(null)}
                  className="cancel-edit-button"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="save-edit-button"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}

export default Explore;
