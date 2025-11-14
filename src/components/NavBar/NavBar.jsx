import React, { useState, useEffect } from "react";
import logo from "../../assets/house-icon-logo.png";
import plus_icon from "../../assets/plus_icon.png";
import message_icon from "../../assets/message_icon.png";
import { Link } from "react-router-dom";
import styles from "./NavBar.module.css";
import home_icon from "../../assets/navbar-home.png";
import settings_icon from "../../assets/settings-icon.png";
import notif_icon from "../../assets/notificationWhite.png"

const API_BASE_URL = "https://aptitude.cse.buffalo.edu/CSE442/2025-Fall/cse-442d/backend/"; 


export default function NavBar() {
    // NEW STATE for Notification Count
    const [notificationCount, setNotificationCount] = useState(0);

    // NEW useEffect to fetch the count
    useEffect(() => {
        const fetchCount = async () => {
            try {
                // Fetch the count from the new backend file
                const response = await fetch(`${API_BASE_URL}get_notification_count.php`);
                
                if (!response.ok) {
                    throw new Error(`HTTP error! Status: ${response.status}`);
                }

                const data = await response.json(); 
                
                // Expects { "count": N }
                if (data && typeof data.count === 'number') {
                    setNotificationCount(data.count);
                } else if (data.error) {
                    console.error("Backend Error fetching notification count:", data.error);
                    setNotificationCount(0);
                }

            } catch (error) {
                console.error("Failed to fetch notification count:", error);
                setNotificationCount(0); 
            }
        };

        fetchCount();
        
        // Optionally, poll the server every 30 seconds to refresh the count without a page reload
        const intervalId = setInterval(fetchCount, 30000); 

        return () => clearInterval(intervalId); // Cleanup interval on component unmount
    }, []);

    // --- UPDATED: Only non-layout styles remain ---
    const wrap = {
        position: "sticky",
        top: 0,
        zIndex: 100,
        background: "#EE3F3C", // Login red
        color: "#fff",
        boxShadow: "0 1px 0 rgba(0,0,0,.08)",
    };

    // These are fine as they are
    const brandText = { fontWeight: 800, fontSize: 28, letterSpacing: ".3px" };
  
    const nav = { 
        display: "flex",
        alignItems: "center",
        marginRight: "10px"
    };
    const link = { color: "#fff", textDecoration: "none", fontSize: 18 };
    const iconBtn = {
        background: "none",
        border: "none",
        padding: 0,
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
    };

    return (
        <header style={wrap} className={styles.headerWrap}>
            <div className={styles.brand}>
                <img src={logo} alt="HomeMate logo" width="40" height="40" />
                <span style={brandText}>HomeMate</span>
            </div>

            <nav className={`${styles.nav} ${styles.navbarLinks}`}>
                <Link to="/home" style={link} className={styles.navText}>Homepage</Link>

                <span className={styles.navShowIcon}> 
                    <Link to="/home" style={iconBtn}>
                        <img className={styles.homeLinkIcon} alt="Go Home" height="28" width="28" src={home_icon} />
                    </Link>
                </span>
                
                <Link to="/settings" style={link} className={styles.navText}>Settings</Link>

                <span className={styles.navShowIcon}>
                    <Link to="/settings" style={iconBtn}>
                        <img alt="Settings" height="28" width="28" src={settings_icon} />
                    </Link>
                </span>

                <Link to="/create-listing" style={iconBtn}>
                    <img alt="Add listing" height="28" width="28" src={plus_icon} />
                </Link>

                <Link to="/messages" style={iconBtn}>
                    <img alt="Messages" height="28" width="28" src={message_icon} />
                </Link>

                {/* MODIFIED: Notifications Link with Badge */}
                 <Link to="/notifications" style={{...iconBtn, position: 'relative'}}>
                    <img alt="view notifications" height="28" width="28" src={notif_icon} />
                    {notificationCount > 0 && (
                        <span className={styles.notificationBadge}>
                            {/* Display count, or '99+' if count exceeds 99 */}
                            {notificationCount > 99 ? '99+' : notificationCount}
                        </span>
                    )}
                </Link>
            </nav>
        </header>
    );
}