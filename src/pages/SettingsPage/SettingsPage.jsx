import React, { useRef } from "react";
import styles from "./SettingsPage.module.css";

/* Assets (match your project’s filenames) */
import logo from "../../assets/house-icon-logo.png";
import plus_icon from "../../assets/plus_icon.png";
import message_icon from "../../assets/message_icon.png";
import pfp_default from "../../assets/pfp_default.png";

export default function SettingsPage() {
    const fileInputRef = useRef(null);

    const handleChangePhotoClick = () => {
        fileInputRef.current?.click();
    };

    const handlePhotoSelected = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        // TODO: hook backend upload here
        console.log("Selected profile photo:", file.name);
    };

    return (
        <div className={styles.page}>
            {/* NAVBAR (self-contained; no imports from HomePage) */}
            <header className={styles.header}>
                <div className={styles.brand}>
                    <img src={logo} alt="HomeMate logo" width="40" height="40" />
                    <span className={styles.brandText}>HomeMate</span>
                </div>

                <nav className={styles.nav}>
                    <a href="#/home" className={styles.link}>Homepage</a>
                    <a href="#/settings" className={styles.link}>Settings</a>
                    <img alt="Add listing" height="28" width="28" src={plus_icon} />
                    <img alt="Messages" height="28" width="28" src={message_icon} />
                </nav>
            </header>

            {/* SETTINGS CONTENT */}
            <main className={styles.container}>
                <div className={styles.profilePhoto}>
                    <img src={pfp_default} alt="Profile" className={styles.profileImg} />

                    {/* Clickable text that opens a hidden file input */}
                    <button
                        type="button"
                        className={styles.changeLink}
                        onClick={handleChangePhotoClick}
                    >
                        Change Profile Photo
                    </button>

                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        className={styles.hiddenInput}
                        onChange={handlePhotoSelected}
                    />
                </div>

                {/* Inlined inputs (replacing <InputField />) */}
                <div className="input-group">
                    <label>Change Email</label>
                    <input type="email" placeholder="example@example.com" />
                </div>

                <div className="input-group">
                    <label>Change Password</label>
                    <input type="password" placeholder="New Password Here" />
                </div>

                <div className="input-group">
                    <label>Confirm Password</label>
                    <input type="password" placeholder="Confirm Password Here" />
                </div>

                <button className={styles.confirmBtn}>Confirm Changes</button>
            </main>
        </div>
    );
}
