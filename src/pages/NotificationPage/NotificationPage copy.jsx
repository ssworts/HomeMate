import React, { useState } from 'react';
import styles from './NotificationPage.module.css';
import NavBar from "../../components/NavBar/NavBar";

//For the backend we just check our sessions ID and pull the correct notiifcations from the database. Then we populate screen with them
const initialNotifications = [
  { id: 1, message: "• New message from Aaron", type: "listing" },
  { id: 2, message: "• A user has saved your listing", type: "listing" },
  { id: 3, message: "• One of your saved listings is about expire!", type: "listing" },
  //{ id: 4, message: "Reminder: Meeting at 3 PM.", type: "listting" },
];

const NotificationList = () => {
  const [notifications, setNotifications] = useState(initialNotifications);

  const dismissNotification = (id) => {
    setNotifications(notifications.filter(note => note.id !== id));
  };

  return (
    

    <div className="page">
      {/* 🧭 NavBar at top */}
      <NavBar />




    <div className={styles.notificationContainer}>
      <h1>Your Notifications ({notifications.length})</h1>

      <div className={styles.contentHolder}> {/*This centers the list in the middle of the screen */}

      <ul className={styles.notificationList}>
        {notifications.length > 0 ? (
          notifications.map(note => (
            <li key={note.id} className={`notification-item type-${note.type}`}>
              <div className={styles.notificationContent}>
                <span className={styles.notificationIcon}>
                  {note.type === 'inbox' && '✉️'}
                  {note.type === 'listing' && ''}
                  {note.type === 'system' && '⚙️'}
                  {note.type === 'reminder' && '🔔'}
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