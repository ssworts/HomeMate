import React, { useState, useEffect } from 'react';
import styles from './NotificationPage.module.css';
import NavBar from "../../components/NavBar/NavBar";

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

        const data = await response.json(); 
        
        // REVERTED MAPPING: Assuming backend returns an array of strings, 
        // using index as a local ID for display and dismissal.
        const formatted = data.map((message, index) => ({
          id: index + 1, // Local ID for React 'key' and dismissal filter
          message: message, // Full message text
          // Split message for the two-row visual format (Sender | Preview)
          sender: message.split(':')[0] || "System Update", 
          preview: message.split(':').slice(1).join(':').trim() || message, 
          is_unread: (index % 3) === 0, // Simulate unread status for visual check
          time: getSimulatedTime(),
          type: "listing", 
        }));

        setNotifications(formatted);
      } catch (error) {
        console.error("Failed to fetch notifications:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, []);

  // FRONTEND ONLY DISMISSAL
  const dismissNotification = (id) => {
    setNotifications((prev) => prev.filter(note => note.id !== id));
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
                  <li 
                    key={note.id} 
                    className={`${styles.notificationItem} ${note.is_unread ? styles.unread : ""}`}
                    // Clicking the entire row dismisses it for simplicity
                    onClick={() => dismissNotification(note.id)} 
                  >
                    {/* The icon has been removed per your last request */}

                    {/* Top Row: Unread Dot + Sender (Left) | Dismiss Button (Right) */}
                    <div className={styles.topRow}>
                      <div className={styles.leftTop}>
                        {/* Simulate Unread Dot */}
                        {note.is_unread && <span className={styles.dot} />} 
                        {/* Sender/Name */}
                        <span className={styles.notificationSender}>{note.sender}</span>
                      </div>
                      
                      {/* The Dismiss button replaces the timestamp for visual spacing, 
                          but is styled like a button or could be changed to a time stamp if desired */}
                      <button
                        className={styles.dismissButton}
                        onClick={(e) => {
                            e.stopPropagation(); 
                            dismissNotification(note.id);
                        }}
                        aria-label="Dismiss notification"
                      >
                        &times;
                      </button>
                    </div>

                    {/* Bottom Row: Message Preview */}
                    <div>
                      <p className={styles.notificationMessage}>{note.preview}</p>
                    </div>
                  </li>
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