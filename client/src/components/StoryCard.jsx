
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Heart,
  MapPin,
  MessageCircle,
  Pencil,
  Trash2,
  Send,
  X,
  Bookmark
} from "lucide-react";

function StoryCard({
  story,
  isOwner,
  onEdit,
  onDelete,
  onLike,
  isLiking,
  onAddComment,
  onDeleteComment,
  currentUserId,
  onToggleSave,
  isSaved,
  isSaving
}) {
  const navigate = useNavigate();

  const author =
    typeof story.author === "object" && story.author !== null
      ? story.author
      : null;

  const authorName =
    author?.username ||
    (typeof story.author === "string" ? story.author : "Anonymous");

  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [postingComment, setPostingComment] = useState(false);

  const handleCommentSubmit = async (e) => {
    e.preventDefault();

    if (!commentText.trim()) return;

    try {
      setPostingComment(true);
      await onAddComment(commentText.trim());
      setCommentText("");
    } finally {
      setPostingComment(false);
    }
  };

  return (
    <article className="story-card">
      <div className="story-image">
        {story.image ? (
          <img src={story.image} alt={story.title} />
        ) : (
          <div className="story-image-placeholder">
            <MapPin size={32} />
            <span>Every place has a story</span>
          </div>
        )}

        <span className="story-category">
          {story.category}
        </span>

        <button
          type="button"
          className={`save-story-button ${isSaved ? "saved" : ""}`}
          onClick={onToggleSave}
          disabled={isSaving}
          aria-label={isSaved ? "Remove from Saved Places" : "Save to Saved Places"}
          title={isSaved ? "Remove from Saved Places" : "Save to Saved Places"}
        >
          <Bookmark
            size={20}
            fill={isSaved ? "currentColor" : "none"}
          />
        </button>
      </div>

      <div className="story-content">
        <div className="story-location">
          <MapPin size={14} />
          {story.location}
        </div>

        <h3>{story.title}</h3>
        <p>{story.description}</p>

        <div className="story-footer">
          <button
            type="button"
            className="story-author story-author-profile"
            onClick={() => {
              if (isOwner) {
                navigate("/profile");
              } else if (author?._id) {
                navigate(`/users/${author._id}`);
              }
            }}
          >
            <span className="small-avatar">
              {author?.profilePicture ? (
                <img
                  src={author.profilePicture}
                  alt={authorName}
                  className="story-author-avatar"
                />
              ) : (
                authorName.charAt(0).toUpperCase()
              )}
            </span>
            {authorName}
          </button>

          <div className="story-stats">
            <button
              type="button"
              className={`like-button ${story.liked ? "liked" : ""}`}
              onClick={onLike}
              disabled={isLiking}
              aria-label={story.liked ? "Unlike story" : "Like story"}
            >
              <Heart
                size={17}
                fill={story.liked ? "currentColor" : "none"}
              />
              {story.likes || 0}
            </button>

            <button
              type="button"
              className="comment-toggle"
              onClick={() => setShowComments(!showComments)}
            >
              <MessageCircle size={15} />
              {story.comments?.length || 0}
            </button>
          </div>
        </div>

        {isOwner && (
          <div className="story-actions">
            <button
              type="button"
              className="story-edit-button"
              onClick={onEdit}
            >
              <Pencil size={15} />
              Edit
            </button>

            <button
              type="button"
              className="story-delete-button"
              onClick={onDelete}
            >
              <Trash2 size={15} />
              Delete
            </button>
          </div>
        )}

        {showComments && (
          <div className="comments-section">
            <div className="comments-heading">
              <h4>Comments</h4>
              <button
                type="button"
                onClick={() => setShowComments(false)}
                aria-label="Close comments"
              >
                <X size={16} />
              </button>
            </div>

            <div className="comments-list">
              {story.comments?.length > 0 ? (
                story.comments.map((comment) => {
                  const commentAuthor =
                    comment.author?.username || "Anonymous";

                  const isCommentOwner =
                    currentUserId &&
                    String(comment.author?._id) === String(currentUserId);

                  return (
                    <div className="comment-item" key={comment._id}>
                      <div className="comment-details">
                        <strong>{commentAuthor}</strong>
                        <p>{comment.text}</p>
                        <small>
                          {comment.createdAt
                            ? new Date(comment.createdAt).toLocaleString()
                            : ""}
                        </small>
                      </div>

                      {isCommentOwner && (
                        <button
                          type="button"
                          className="comment-delete-button"
                          onClick={() => onDeleteComment(comment._id)}
                          aria-label="Delete comment"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  );
                })
              ) : (
                <p className="no-comments">
                  No comments yet. Be the first to comment!
                </p>
              )}
            </div>

            <form
              className="comment-form"
              onSubmit={handleCommentSubmit}
            >
              <input
                type="text"
                placeholder="Write a comment..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                maxLength={1000}
              />

              <button
                type="submit"
                disabled={postingComment || !commentText.trim()}
              >
                <Send size={16} />
                Post
              </button>
            </form>
          </div>
        )}
      </div>
    </article>
  );
}

export default StoryCard;
