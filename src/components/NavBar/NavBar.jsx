// /src/components/NavBar.jsx
import React from "react";
import logo from "../../assets/house-icon-logo.png";
import plus_icon from "../../assets/plus_icon.png";
import message_icon from "../../assets/message_icon.png";
import { Link } from "react-router-dom";
import styles from "./NavBar.module.css";
import home_icon from "../../assets/navbar-home.png";
import settings_icon from "../../assets/settings-icon.png";
import notif_icon from "../../assets/notificationWhite.png"

export default function NavBar() {
    // --- UPDATED: Only non-layout styles remain ---
    const wrap = {
        position: "sticky",
        top: 0,
        zIndex: 100,
        background: "#EE3F3C", // Login red
        color: "#fff",
        boxShadow: "0 1px 0 rgba(0,0,0,.08)",
    };

    // --- These objects are no longer needed for layout ---
    // const brand = { display: "flex", alignItems: "center", gap: 5, marginLeft: "-10px"};
    // const nav = { display: "flex", alignItems: "center", gap: 10 };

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
        // --- MODIFIED: Added styles.headerWrap ---
        <header style={wrap} className={styles.headerWrap}>
            {/* --- MODIFIED: Removed style prop, added styles.brand --- */}
            <div className={styles.brand}>
                <img src={logo} alt="HomeMate logo" width="40" height="40" />
                <span style={brandText}>HomeMate</span>
            </div>

            {/* --- MODIFIED: Removed style prop, added styles.nav --- */}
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

                 <Link to="/notifications" style={iconBtn}>
                    <img alt="view notifications" height="28" width="28" src={notif_icon} />
                </Link>
            </nav>
        </header>
    );
}