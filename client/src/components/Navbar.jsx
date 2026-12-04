
import { useEffect, useState } from "react";
import {
  Search,
  Plus,
  Bell,
  Compass,
  LogOut,
  UserRound
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import axios from "axios";

const API_URL = "http://localhost:5000/api";

function Navbar({ search, setSearch }) {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchUnreadCount = async () => {
      if (!token) return;

      try {
        const response = await axios.get(
          `${API_URL}/notifications`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        setUnreadCount(response.data.unreadCount || 0);
      } catch (error) {
        console.error("Unable to fetch notification count:", error);
      }
    };

    fetchUnreadCount();
  }, [token]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  return (
    <header className="navbar">
      <button
        type="button"
        className="brand"
        onClick={() => navigate("/explore")}
      >
        <div className="brand-icon">
          <Compass size={25} />
        </div>
        <span>
          Echo<span className="brand-green">Map</span>
        </span>
      </button>

      <div className="nav-search">
        <Search size={19} />
        <input
          placeholder="Search places, stories, experiences..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="nav-actions">
        <button
          type="button"
          className="icon-button notification-nav-button"
          aria-label="Notifications"
          title="Notifications"
          onClick={() => navigate("/notifications")}
        >
          <Bell size={20} />
          {unreadCount > 0 && (
            <span className="notification-badge">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>

        <button
          className="create-button"
          onClick={() => navigate("/create-story")}
        >
          <Plus size={18} />
          Create Echo
        </button>

        <button
          className="profile-nav-button"
          onClick={() => navigate("/profile")}
          title="View Profile"
        >
          <div className="avatar">
            {user?.profilePicture ? (
              <img
                src={user.profilePicture}
                alt={user.username}
                className="navbar-profile-image"
              />
            ) : (
              user?.username?.charAt(0).toUpperCase() || "U"
            )}
          </div>

          <span className="nav-username">
            {user?.username || "User"}
          </span>

          <UserRound size={16} />
        </button>

        <button
          className="logout-button"
          onClick={handleLogout}
        >
          <LogOut size={17} />
          Logout
        </button>
      </div>
    </header>
  );
}

export default Navbar;
