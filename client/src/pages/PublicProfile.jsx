
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { User, MapPin, BookOpen, Users, Heart, ArrowLeft } from "lucide-react";

const API_URL = "http://localhost:5000/api";

function PublicProfile() {
  const { userId } = useParams();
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
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [followLoading, setFollowLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchPublicProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API_URL}/auth/profile/${userId}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setUser(response.data.user);
      setStories(response.data.stories || []);
      setStats(response.data.stats);
      setIsFollowing(response.data.isFollowing);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load this profile."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPublicProfile();
  }, [userId]);

  const handleFollow = async () => {
    try {
      setFollowLoading(true);

      const response = await axios.post(
        `${API_URL}/follow/${userId}`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setIsFollowing(response.data.following);

      setStats((previous) => ({
        ...previous,
        followers: response.data.followersCount
      }));
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to update follow status."
      );
    } finally {
      setFollowLoading(false);
    }
  };

  if (loading) {
    return <div className="profile-loading">Loading profile...</div>;
  }

  if (error || !user) {
    return (
      <div className="profile-error">
        {error || "Profile not found."}
        <button onClick={() => navigate("/explore")}>
          Back to Explore
        </button>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-container">
        <button
          className="public-profile-back"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={18} /> Back
        </button>

        <div className="profile-header">
          <div>
            <p className="profile-eyebrow">ECHOMAP COMMUNITY</p>
            <h1>User Profile</h1>
            <p>Discover the places and stories shared by this user.</p>
          </div>
        </div>

        <div className="profile-card">
          <div className="profile-avatar">
            {user.profilePicture ? (
              <img src={user.profilePicture} alt={user.username} />
            ) : (
              <User size={55} />
            )}
          </div>

          <div className="profile-details">
            <h2>{user.username}</h2>
            <div className="profile-bio">
              {user.bio || "No bio added yet."}
            </div>

            <div className="profile-member">
              <User size={16} />
              EchoMap Member
              {user.createdAt && (
                <span>
                  · Joined {new Date(user.createdAt).toLocaleDateString()}
                </span>
              )}
            </div>

            <button
              className="public-follow-btn"
              onClick={handleFollow}
              disabled={followLoading}
            >
              {followLoading
                ? "Please wait..."
                : isFollowing
                  ? "Following"
                  : "Follow"}
            </button>
          </div>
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
              <p className="profile-eyebrow">USER CONTRIBUTIONS</p>
              <h2>{user.username}'s Stories</h2>
              <p>Places and experiences shared by this user.</p>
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
              <p>This user hasn't shared any stories.</p>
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

export default PublicProfile;
