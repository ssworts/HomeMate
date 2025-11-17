import React, { useState, useEffect, useCallback } from "react"; 
// ADDED: useNavigate for programmatically clearing the URL query string
import { Link, useParams, useLocation, useNavigate } from "react-router-dom"; 
import styles from "./CommentSection.module.css";
import profilePic from "../../assets/profile.png"; 

// Define your backend API URL (MUST BE UPDATED to your server's actual address)
const API_BASE_URL = "https://aptitude.cse.buffalo.edu/CSE442/2025-Fall/cse-442d/backend/"; 


// =======================================================
// ✨ UTILITY FUNCTIONS
// =======================================================

// Regex to find the backend format: [USER_ID:123]
// Captures the numeric ID in group 1.
const USER_ID_TAG_REGEX = /\[USER_ID:(\d+)\]/g;

/**
 * Parses comment text, converts [USER_ID:ID] tags into clickable profile links,
 * using the provided userMap to display the username.
 * @param {string} text The raw comment text that may contain [USER_ID:ID] tags.
 * @param {Object} userMap A map of {ID: Name} used for displaying the name.
 * @returns {Array<JSX.Element|string>} An array of React elements (text nodes and links).
 */
const parseCommentText = (text, userMap) => {
    if (!text) return [];

    let parts = [];
    let lastIndex = 0;
    let keyIndex = 0; 

    // Use replace function to iterate over all matches and capture text in between
    text.replace(USER_ID_TAG_REGEX, (match, userId, offset) => {
        
        // 1. Capture the preceding text (plain text before the link)
        if (offset > lastIndex) {
            parts.push(text.substring(lastIndex, offset));
        }

        // 2. Determine display name: Use the mapped name or fallback to the generic ID placeholder.
        const displayName = userMap[userId] || `User #${userId}`;
        const profileLink = `/profile/${userId}`; 
        
        parts.push(
            <Link 
                key={keyIndex++} 
                to={profileLink} 
                className={styles.commentProfileLink || "comment-profile-link"}
            >
                {/* Display the determined name/placeholder */}
                @{displayName}
            </Link>
        );

        // 3. Update the starting index for the next search
        lastIndex = offset + match.length;
        return match;
    });

    // 4. Capture any remaining text after the last link
    if (lastIndex < text.length) {
        parts.push(text.substring(lastIndex));
    }

    return parts;
};


// -------------------------------------------------------------------------
// Helper function to recursively find all unique IDs tagged in comments
// -------------------------------------------------------------------------
const extractTaggedUserIds = (commentList) => {
    const ids = new Set();
    
    const traverse = (items) => {
        items.forEach(item => {
            // Check current comment
            if (item.text) {
                const matches = [...item.text.matchAll(USER_ID_TAG_REGEX)];
                matches.forEach(match => ids.add(match[1])); 
            }
            // Check replies recursively
            if (item.replies && item.replies.length > 0) {
                traverse(item.replies);
            }
        });
    };
    
    traverse(commentList);
    // Convert Set of strings (IDs) to an Array of strings
    return Array.from(ids); 
};


// =======================================================
// CommentItem COMPONENT 
// =======================================================

/* Renders one comment and its replies recursively */
// UPDATED: Accept isClosed prop
function CommentItem({ comment, depth, onAddReply, userMap, highlightedCommentId, isClosed }) {
    const [showReplyBox, setShowReplyBox] = useState(false);
    const [replyText, setReplyText] = useState("");

    const MAX_THREAD_DEPTH = 5;
    const INDENT_PER_LEVEL = 25;

// layout values for this comment's wrapper
    let marginLeft = "0px";
    let paddingLeft = "12px";
    let borderLeft = "none";

    if (depth > 0) {
        // how far the thread is visually indented in total
        const currentDepth = Math.min(depth, MAX_THREAD_DEPTH);
        const parentDepth = Math.min(depth - 1, MAX_THREAD_DEPTH);

        // how much extra indent this level adds *relative to its parent*
        const extraLevels = currentDepth - parentDepth; // 1 until max depth, then 0
        marginLeft = `${INDENT_PER_LEVEL * extraLevels}px`;

        if (depth <= MAX_THREAD_DEPTH) {
            // normal nested levels: show a new vertical line
            borderLeft = "2px solid #e5e5e5";
            paddingLeft = "12px";
        } else {
            // beyond max depth: don't create new line, don't push further right
            borderLeft = "none";
            paddingLeft = "0px";
            marginLeft = "0px"; // align with the parent’s content
        }
    }

    const profileSrc = comment.user.avatarPath 
        ? comment.user.avatarPath 
        : profilePic;

    // Process the comment text for links using the parser and userMap
    const parsedCommentText = parseCommentText(comment.text, userMap);
    
    // Determine if this comment should be highlighted
    const isHighlighted = String(comment.id) === highlightedCommentId;
    const cardClasses = `${styles.commentCard} ${isHighlighted ? styles.highlighted : ""}`;


    return (
        <div
            className={styles.replyBlock}
            data-depth={depth}
            style={{
                marginLeft,
                paddingLeft,
                borderLeft,
            }}
        >
        {/* APPLY THE HIGHLIGHT CLASS HERE */}
            <div className={cardClasses}>
                <Link to={`/profile/${comment.user.id}`}>
                    <img src={profileSrc} alt="Profile" className={styles.avatar} />
                </Link>
                <div className={styles.commentContent}>
                    <div className={styles.commentUser}>@{comment.user.name}</div>
                    
                    {/* RENDER THE PARSED TEXT/LINKS */}
                    <div className={styles.commentText}>{parsedCommentText}</div> 
                    
                    <button
                        className={styles.replyBtn}
                        onClick={() => setShowReplyBox(!showReplyBox)}
                        disabled={isClosed} // ADDED: Disable reply button if closed
                    >
                        Reply
                    </button>

                    {/* UPDATED: Only show reply box if not closed */}
                    {showReplyBox && !isClosed && (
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
                    userMap={userMap} 
                    highlightedCommentId={highlightedCommentId} // Pass ID down
                    isClosed={isClosed} // ADDED: Pass prop down recursively
                />
            ))}
        </div>
    );
}

// =======================================================
// Main Comments section
// =======================================================
// UPDATED: Accept isClosed prop
export default function CommentSection({ isClosed = false }) {
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState("");
    const [userMap, setUserMap] = useState({}); 
    
    // State for the currently logged-in user details 
    const [currentUserId, setCurrentUserId] = useState(0); 
    const [currentUserName, setCurrentUserName] = useState('Guest');
    const [currentUserAvatarPath, setCurrentUserAvatarPath] = useState(null); 
    
    // Get post ID from path
    const { id } = useParams(); 
    const POST_ID = id; 
    
    // Get location object to read query parameters
    const location = useLocation();
    // 🔑 NEW: Get navigate function to change the URL
    const navigate = useNavigate(); 
    
    // Extract the commentId from the query string (?commentId=123)
    const queryParams = new URLSearchParams(location.search);
    const highlightedCommentId = queryParams.get('commentId'); 
    
    
    // ------------------------------------------------------------------
    // Function to handle fetching comments, wrapped in useCallback
    // ------------------------------------------------------------------
    const fetchComments = useCallback(() => {
        if (!POST_ID) return; 
        fetch(`${API_BASE_URL}get_comments.php?post_id=${POST_ID}`)
            .then((res) => {
                if (!res.ok) throw new Error("Failed to fetch comments");
                return res.json();
            })
            .then((data) => {
                setComments(data);
            })
            .catch((error) => console.error("Comment Fetch Error:", error));
    }, [POST_ID]);


    // --- 1. useEffect to fetch initial data (User Info and Comments) ---
    useEffect(() => {
        // Fetch current user info
        fetch(`${API_BASE_URL}get_user_info.php`)
            .then(res => res.json())
            .then(data => {
                setCurrentUserId(data.user_id);
                setCurrentUserName(data.user_name);
                setCurrentUserAvatarPath(data.avatar_path); 
            })
            .catch(error => console.error("User Fetch Error:", error));
        
        // Initial comment fetch
        fetchComments();
    }, [fetchComments]); 


    // --- 2. useEffect to fetch Usernames for all tagged IDs ---
    useEffect(() => {
        if (comments.length === 0) return;

        const taggedIds = extractTaggedUserIds(comments);
        
        if (taggedIds.length > 0) {
            fetch(`${API_BASE_URL}get_usernames_by_id.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user_ids: taggedIds }),
            })
            .then(res => {
                if (!res.ok) throw new Error("Failed to fetch usernames.");
                return res.json();
            })
            .then(data => {
                const newMap = {};
                data.forEach(user => {
                    newMap[String(user.id)] = user.name; 
                });
                setUserMap(newMap);
            })
            .catch(error => console.error("Tagged User Fetch Error:", error));
        }
    }, [comments]); 
    
    
    // --- Recursive Reply Adder Helper (No Change) ---
    const addReplyRecursive = (items, parentId, newReply) =>
        items.map((item) => {
            if (item.id === parentId) {
                return { ...item, replies: [...item.replies, newReply] };
            } else if (item.replies.length > 0) {
                return {
                    ...item,
                    replies: addReplyRecursive(item.replies, parentId, newReply),
                };
            }
            return item;
        });
        
    // --- Core POST Logic (Updated to clear highlight) ---
    const postCommentToBackend = (parentId, text) => {
        // ADDED: Prevent posting if the listing is closed
        if (isClosed) return;

        if (!text.trim() || !POST_ID || currentUserId === 0) {
            if(currentUserId === 0) alert("You must be logged in to post a comment.");
            return; 
        } 

        const commentData = {
            post_id: POST_ID, 
            user_id: currentUserId, 
            content: text,
            parent_id: parentId,
        };

        fetch(`${API_BASE_URL}post_comment.php`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(commentData),
        })
        .then(res => res.json())
        .then(response => {
            if (response.error || !response.id) {
                console.error("Backend Error:", response.error || "Missing ID in response.");
                return;
            }

            // Re-fetch all comments to get the database-saved version 
            fetchComments(); 
            
            // 🔑 NEW LOGIC: Clear the query parameter if one exists
            if (location.search) {
                // Navigate to the current path without the query parameters
                // Using { replace: true } prevents adding a redundant entry to history.
                navigate(location.pathname, { replace: true });
            }
        })
        .catch(error => console.error("Post Error:", error));
    };
    
    // --- Frontend Handlers (No Change) ---
    const handleAddComment = () => {
        if (!newComment.trim()) return;
        postCommentToBackend(0, newComment); 
        setNewComment("");
    };

    const handleAddReply = (parentId, replyText) => {
        postCommentToBackend(parentId, replyText);
    };
    
    // --- JSX Render ---

    return (
        <div className={styles.commentSection}>
            <h3 className={styles.heading}>Comments</h3>
            <p className={styles.userStatus}>
                Posting as: <strong>{currentUserName}</strong> (ID: {currentUserId})
            </p>

            {/* UPDATED: Conditionally render the input box or the locked message */}
            {isClosed ? (
                <div className={styles.lockedMessage}>
                    Comments are locked on closed posts.
                </div>
            ) : (
                <div className={styles.newCommentRow}>
                    <input
                        type="text"
                        placeholder={currentUserId === 0 ? "Log in to add a comment..." : "Add a comment..."}
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        className={styles.inputBox}
                        disabled={currentUserId === 0} 
                    />
                    <button 
                        className={styles.postBtn} 
                        onClick={handleAddComment}
                        disabled={currentUserId === 0 || !newComment.trim()}
                    >
                        Post
                    </button>
                </div>
            )}


            <div className={styles.commentList}>
                {comments.map((comment) => (
                    <CommentItem
                        key={comment.id}
                        comment={comment}
                        depth={0}
                        onAddReply={handleAddReply}
                        userMap={userMap} 
                        highlightedCommentId={highlightedCommentId} 
                        isClosed={isClosed} // ADDED: Pass prop down
                    />
                ))}
            </div>
        </div>
    );
}