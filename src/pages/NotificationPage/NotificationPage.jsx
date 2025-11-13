import React, { useState, useEffect } from 'react';
import styles from './NotificationPage.module.css';
import NavBar from "../../components/NavBar/NavBar";
import { Link } from 'react-router-dom';

// Helper function to simulate a timestamp for visual consistency
const getSimulatedTime = () => {
  const d = new Date();
  return d.toLocaleString([], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    month: "short",
    day: "numeric"
  });
};

// Function to parse the notification message and extract link data
const parseNotificationData = (message) => {
  // Expected format: "Human readable message | post_id=X | comment_id=Y | comment_content=Z"
  const parts = message.split('|');
  const humanMessage = parts[0].trim();

  let postId = null;
  let commentId = null;
  let commentContent = null; 

  // Parse the context data (post_id, comment_id, and comment_content)
  for (let i = 1; i < parts.length; i++) {
    const part = parts[i].trim();
    if (part.startsWith('post_id=')) {
      postId = part.split('=')[1].trim();
    } else if (part.startsWith('comment_id=')) {
      commentId = part.split('=')[1].trim();
    } else if (part.startsWith('comment_content=')) { 
      // Get the URL-encoded content string after 'comment_content='
      let rawEncodedContent = part.split('=').slice(1).join('=').trim();
      
      // 🔑 FIX START: Replace '+' (used by PHP's urlencode for spaces) with '%20' 
      // so JavaScript's decodeURIComponent can correctly interpret it as a space.
      let correctedEncodedContent = rawEncodedContent.replace(/\+/g, '%20');

      // Decode the corrected string
      commentContent = decodeURIComponent(correctedEncodedContent);
      // 🔑 FIX END
    }
  }

  // Construct the target URL for the post/comment
  let targetUrl = null;
  if (postId) {
    targetUrl = `/houseListing/${postId}`;
    if (commentId) {
      targetUrl += `?commentId=${commentId}`;
    }
  }

  // --- Robust Sender/Action Split Logic ---
  const colonIndex = humanMessage.indexOf(':');

  let sender;
  let rawActionText;

  if (colonIndex > 0) {
    sender = humanMessage.substring(0, colonIndex).trim();
    rawActionText = humanMessage.substring(colonIndex + 1).trim();
  } else {
    // If no explicit sender name is found, use a fallback
    sender = "Someone"; 
    rawActionText = humanMessage;
  }
  
  const lowerAction = rawActionText.toLowerCase();

  let topRowContent; // The new content for note.sender (the bold line)
  let bottomRowContent; // The content for note.preview (the regular line)

  // 3. Determine and standardize the action for both rows
  if (lowerAction.includes("commented on your post")) {
    
    // TOP ROW: Set to name-specific action
    topRowContent = `${sender} commented on your post.`;

    // BOTTOM ROW: Set to comment content (maintains previous change)
    bottomRowContent = commentContent || `${sender} commented on your post.`;

  } else if (lowerAction.includes("replied to your comment")) {
    
    // TOP ROW: Set to name-specific action
    topRowContent = `${sender} replied to your comment.`;
    
    // BOTTOM ROW: Set to comment content (maintains previous change)
    bottomRowContent = commentContent || `${sender} replied to your comment.`;

  } else {
    // Fallback: For unknown messages/system updates
    topRowContent = "System Update"; 
    bottomRowContent = rawActionText;
  }
  // --- END UPDATED LOGIC ---

  return {
    targetUrl,
    sender: topRowContent,     // Name-specific Action (becomes the bold line)
    preview: bottomRowContent, // Comment Content (or fallback)
  };
};


const NotificationList = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotifications = async () => {
      try { //make sure thi link is always to the correct version. ie. aptitude or cattle
        const response = await fetch('https://aptitude.cse.buffalo.edu/CSE442/2025-Fall/cse-442d/backend/get_notifications.php', {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
        });

        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }

        // Data is now correctly expected to be an array of objects: [{id: 1, message: "...", is_read: 0}, ...]
        const data = await response.json(); 

        const formatted = data.map((note) => {
          const fullMessage = note.message || ""; 
          const parsedData = parseNotificationData(fullMessage); // Uses updated logic

          return {
            id: note.id, // USE BACKEND ID for React 'key' and dismissal filter
            message: fullMessage, // Full message text
            ...parsedData, 
            // Force read state (is_unread: false) for visual purposes
            is_unread: false, 
            time: getSimulatedTime(),
            type: "listing", 
          };
        });

        setNotifications(formatted);
      } catch (error) {
        console.error("Failed to fetch notifications:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, []);

  // FRONTEND DISMISSAL: Optimistically updates the frontend state and calls the backend to update DB
  const dismissNotification = async (id) => {
    // 1. Optimistically update the frontend state immediately
    setNotifications((prev) => prev.filter(note => note.id !== id));

    try {
      // 2. Call the backend to mark the notification as read/dismissed
      const response = await fetch('https://aptitude.cse.buffalo.edu/CSE442/2025-Fall/cse-442d/backend/dismiss_notification.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notification_id: id }), // Send the ID
      });

      if (!response.ok) {
        console.error(`Failed to dismiss notification ID ${id} on the server. Status: ${response.status}`);
      }
    } catch (error) {
      console.error("Network error while dismissing notification:", error);
    }
  };


  return (
    // Outer container (Corresponds to .page)
    <div className={styles.page}> 

      {/* Fixed Red Bar at the top (Kept) */}
      <div className={styles.fixedHeaderBar} /> 

      <NavBar /> 

      {/* Container (Corresponds to .container) - defines max width and centering */}
      <div className={styles.pageContainer}> 

        {/* Card (Corresponds to .card, renamed to .notificationContainer) */}
        <div className={styles.notificationContainer}>

          {/* Header (Corresponds to .header, using the new class) */}
          <div className={styles.header}>
            Notifications ({notifications.length})
          </div>

          <div className={styles.contentHolder}>
            <ul className={styles.notificationList}>
              {loading ? (
                <li className={styles.noNotifications}>Fetching data...</li>
              ) : notifications.length > 0 ? (
                notifications.map(note => (
                  <Link 
                    key={note.id} 
                    to={note.targetUrl || '#'} 
                    className={styles.notificationLink} 
                    // Call dismissNotification on link click/open 
                    onClick={(e) => {
                      // Only dismiss if we have a valid link to navigate to
                      if (note.targetUrl && note.targetUrl !== '#') {
                        dismissNotification(note.id);
                      } else {
                         // If no valid link, prevent default navigation
                         e.preventDefault(); 
                      }
                    }}
                  >
                    <li 
                      className={styles.notificationItem} 
                    >
                      {/* Top Row: Now contains the name-specific action text (in bold) */}
                      <div className={styles.topRow}>
                        <div className={styles.leftTop}>
                          <span className={styles.notificationSender}>{note.sender}</span>
                        </div>

                        {/* Dismiss button (for explicit manual dismissal) */}
                        <button
                          className={styles.dismissButton}
                          onClick={(e) => {
                            // CRITICAL: Stop propagation/default to prevent <Link> navigation
                            e.preventDefault(); 
                            e.stopPropagation(); 
                            dismissNotification(note.id);
                          }}
                          aria-label="Dismiss notification"
                        >
                          &times;
                        </button>
                      </div>

                      {/* Bottom Row: Contains the comment content (preview) */}
                      <div>
                        <p className={styles.notificationMessage}>{note.preview}</p>
                      </div>
                    </li>
                  </Link>
                ))
              ) : (
                <li className={styles.noNotifications}>🎉 You're all caught up!</li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationList;