import React, { useState, useEffect } from 'react';
import styles from './NotificationPage.module.css';
import NavBar from "../../components/NavBar/NavBar";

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
        // data should be an array of strings, e.g. ["msg1", "msg2", ...]

        const formatted = data.map((message, index) => ({
          id: index + 1, // generate ID locally
          message,
          type: "listing", // default type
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

  //TODO: set this up to call an async function that deletes this message from the DB
  const dismissNotification = (id) => {
    setNotifications((prev) => prev.filter(note => note.id !== id));
  };

  return (
    <div className="page">
      <NavBar />

      <div className={styles.notificationContainer}>
        <h1>
          {loading ? "Loading notifications..." : `Your Notifications (${notifications.length})`}
        </h1>

        <div className={styles.contentHolder}>
          <ul className={styles.notificationList}>
            {loading ? (
              <li>Fetching data...</li>
            ) : notifications.length > 0 ? (
              notifications.map(note => (
                <li key={note.id} className={`notification-item type-${note.type}`}>
                  <div className={styles.notificationContent}>
                    <span className={styles.notificationIcon}>
                      {note.type === 'listing' && ''}
                    </span>
                    <p className={styles.notificationMessage}>{note.message}</p>
                    <button
                      className={styles.dismissButton}
                      onClick={() => dismissNotification(note.id)}
                      aria-label="Dismiss notification"
                    >
                      &times;
                    </button>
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
  );
};

export default NotificationList;
