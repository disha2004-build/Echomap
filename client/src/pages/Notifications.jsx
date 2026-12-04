
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Bell, User, CheckCheck, Trash2, ArrowLeft } from "lucide-react";

const API_URL = "http://localhost:5000/api";

function Notifications() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const headers = {
    Authorization: `Bearer ${token}`
  };

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/notifications`, {
        headers
      });
      setNotifications(response.data.notifications || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load notifications."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAsRead = async (id) => {
    try {
      await axios.put(`${API_URL}/notifications/${id}/read`, {}, {
        headers
      });

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === id ? { ...item, isRead: true } : item
        )
      );
    } catch (err) {
      alert("Unable to mark notification as read.");
    }
  };

  const markAllAsRead = async () => {
    try {
      await axios.put(`${API_URL}/notifications/read-all`, {}, {
        headers
      });

      setNotifications((previous) =>
        previous.map((item) => ({ ...item, isRead: true }))
      );
    } catch (err) {
      alert("Unable to update notifications.");
    }
  };

  const deleteNotification = async (id) => {
    try {
      await axios.delete(`${API_URL}/notifications/${id}`, {
        headers
      });

      setNotifications((previous) =>
        previous.filter((item) => item._id !== id)
      );
    } catch (err) {
      alert("Unable to delete notification.");
    }
  };

  const openNotification = async (notification) => {
    if (!notification.isRead) {
      await markAsRead(notification._id);
    }

    if (notification.sender?._id) {
      navigate(`/users/${notification.sender._id}`);
    }
  };

  const unreadCount = notifications.filter(
    (item) => !item.isRead
  ).length;

  return (
    <div className="notifications-page">
      <div className="notifications-container">
        <button
          className="public-profile-back"
          onClick={() => navigate("/explore")}
        >
          <ArrowLeft size={18} /> Back to Explore
        </button>

        <div className="notifications-header">
          <div>
            <p className="profile-eyebrow">ECHOMAP UPDATES</p>
            <h1>
              <Bell size={25} /> Notifications
            </h1>
            <p>Stay updated with activity from the community.</p>
          </div>

          {unreadCount > 0 && (
            <button
              className="mark-all-read-btn"
              onClick={markAllAsRead}
            >
              <CheckCheck size={17} />
              Mark all as read
            </button>
          )}
        </div>

        {loading ? (
          <p className="notification-message">Loading notifications...</p>
        ) : error ? (
          <p className="notification-error">{error}</p>
        ) : notifications.length === 0 ? (
          <div className="notifications-empty">
            <Bell size={42} />
            <h3>No notifications yet</h3>
            <p>When someone follows you or interacts with your stories, updates will appear here.</p>
          </div>
        ) : (
          <div className="notifications-list">
            {notifications.map((notification) => (
              <div
                key={notification._id}
                className={`notification-item ${
                  notification.isRead ? "read" : "unread"
                }`}
              >
                <button
                  className="notification-main"
                  onClick={() => openNotification(notification)}
                >
                  <span className="notification-avatar">
                    {notification.sender?.profilePicture ? (
                      <img
                        src={notification.sender.profilePicture}
                        alt={notification.sender.username}
                      />
                    ) : (
                      <User size={21} />
                    )}
                  </span>

                  <span className="notification-content">
                    <strong>
                      {notification.sender?.username || "EchoMap user"}
                    </strong>
                    <span>
                      {notification.message || "You have a new notification."}
                    </span>
                    <small>
                      {new Date(notification.createdAt).toLocaleString()}
                    </small>
                  </span>
                </button>

                {!notification.isRead && (
                  <span className="notification-unread-dot" />
                )}

                <button
                  className="notification-delete"
                  onClick={() => deleteNotification(notification._id)}
                  aria-label="Delete notification"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Notifications;
