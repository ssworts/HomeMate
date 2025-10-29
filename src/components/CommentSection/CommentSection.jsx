import React, { useState } from "react";
import { Link } from "react-router-dom";
import styles from "./CommentSection.module.css";
import profilePic from "../../assets/profile.png";

/* Renders one comment and its replies recursively */
function CommentItem({ comment, depth, onAddReply }) {
  const [showReplyBox, setShowReplyBox] = useState(false);
  const [replyText, setReplyText] = useState("");

  const marginLeft =
    depth === 0 ? "0px" : depth === 1 ? "25px" : "45px"; // capped indentation

  return (
    <div
      className={styles.replyBlock}
      data-depth={depth}
      style={{
        marginLeft,
        borderLeft: depth > 0 ? "2px solid #e5e5e5" : "none",
        paddingLeft: "12px",
      }}
    >
      <div className={styles.commentCard}>
        <Link to={`/profile/${comment.user.id}`}>
          <img src={profilePic} alt="Profile" className={styles.avatar} />
        </Link>
        <div className={styles.commentContent}>
          <div className={styles.commentUser}>@{comment.user.name}</div>
          <div className={styles.commentText}>{comment.text}</div>
          <button
            className={styles.replyBtn}
            onClick={() => setShowReplyBox(!showReplyBox)}
          >
            Reply
          </button>

          {showReplyBox && (
            <div className={styles.replyInputRow}>
              <input
                type="text"
                placeholder="Write a reply..."
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                className={styles.replyInput}
              />
              <button
                className={styles.postBtn}
                onClick={() => {
                  if (!replyText.trim()) return;
                  onAddReply(comment.id, replyText);
                  setReplyText("");
                  setShowReplyBox(false);
                }}
              >
                Post
              </button>
            </div>
          )}
        </div>
      </div>

      {comment.replies.map((reply) => (
        <CommentItem
          key={reply.id}
          comment={reply}
          depth={depth + 1}
          onAddReply={onAddReply}
        />
      ))}
    </div>
  );
}

/* Main Comments section */
export default function CommentSection() {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");

  const handleAddComment = () => {
    if (!newComment.trim()) return;
    const comment = {
      id: Date.now(),
      user: { id: 1, name: "You" },
      text: newComment,
      replies: [],
    };
    setComments([...comments, comment]);
    setNewComment("");
  };

  // Recursive reply adder
  const addReplyRecursive = (items, parentId, replyText) =>
    items.map((item) => {
      if (item.id === parentId) {
        const reply = {
          id: Date.now(),
          user: { id: 1, name: "You" },
          text: replyText,
          replies: [],
        };
        return { ...item, replies: [...item.replies, reply] };
      } else if (item.replies.length > 0) {
        return {
          ...item,
          replies: addReplyRecursive(item.replies, parentId, replyText),
        };
      }
      return item;
    });

  const handleAddReply = (parentId, replyText) => {
    if (!replyText.trim()) return;
    setComments(addReplyRecursive(comments, parentId, replyText));
  };

  return (
    <div className={styles.commentSection}>
      <h3 className={styles.heading}>Comments</h3>

      <div className={styles.newCommentRow}>
        <input
          type="text"
          placeholder="Add a comment..."
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          className={styles.inputBox}
        />
        <button className={styles.postBtn} onClick={handleAddComment}>
          Post
        </button>
      </div>

      <div className={styles.commentList}>
        {comments.map((comment) => (
          <CommentItem
            key={comment.id}
            comment={comment}
            depth={0}
            onAddReply={handleAddReply}
          />
        ))}
      </div>
    </div>
  );
}
