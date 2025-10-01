import React, { useRef, useState } from "react";
import styles from "./SettingsPage.module.css";

/* Assets */
import pfp_default from "../../assets/pfp_default.png";
import NavBar from "../../components/NavBar/NavBar"

export default function SettingsPage() {
    const fileInputRef = useRef(null);
    const [photoPreview, setPhotoPreview] = useState(pfp_default);

    const toastTimer = useRef(null);
    const [toast, setToast] = useState(null); // { msg: string, variant: 'success' | 'error' }
    const showToast = (msg, variant = 'success') => {
        // clear any previous timer so toasts don’t stack timers
        if (toastTimer.current) clearTimeout(toastTimer.current);
        setToast({ msg, variant });
        toastTimer.current = setTimeout(() => setToast(null), 3500);
    };

    async function handleSubmit(e) {
        e.preventDefault();

        const form = e.target;
        const fd = new FormData(form);

        try {
            const res = await fetch(
                "https://aptitude.cse.buffalo.edu/CSE442/2025-Fall/cse-442d/shane/backend/update_profile.php",
                {
                    method: "POST",
                    body: fd,
                    credentials: "include", // send session cookie
                }
            );

            const data = await res.json();
            if (data.success) {
                showToast("Profile updated successfully!", "success");
            } else {
                showToast("Error: " + (data.error || "Could not update profile."), "error");
            }

        } catch (err) {
            console.error("Update failed", err);
            showToast("Something went wrong. Please try again.", "error");
        }

    }


    const handleChangePhotoClick = () => {
        fileInputRef.current?.click();
    };

    const handlePhotoSelected = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Generate temporary preview
        const previewUrl = URL.createObjectURL(file);
        setPhotoPreview(previewUrl);
    };


    return (
        <div className={styles.page}>
            <NavBar />

            <main className={styles.container} style={{ paddingBottom: 24 }}>
                <form onSubmit={handleSubmit} id="settingsForm" encType="multipart/form-data">
                <div className={styles.profilePhoto}>
                    <img src={photoPreview} alt="Profile" className={styles.profileImg} />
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
                        name="avatar"
                        accept="image/*"
                        className={styles.hiddenInput}
                        onChange={handlePhotoSelected}
                    />
                </div>

                {/* Existing fields */}
                <div className="input-group">
                    <label>Change Email</label>
                    <input type="email" name="email" placeholder="example@example.com" />
                </div>

                <div className="input-group">
                    <label>Change Password</label>
                    <input type="password" name="password" placeholder="New Password Here" />
                </div>

                <div className="input-group">
                    <label>Confirm Password</label>
                    <input type="password" name="confirm_password" placeholder="Confirm Password Here" />
                </div>

                {/* Added fields */}
                {/* Gender + Pet Friendly + No Smoking (styled and inline) */}
                <div className={styles.inlineControls}>
                    <div className={styles.genderWrap}>
                        <label htmlFor="gender">Gender</label>
                        <select id="gender" name="gender" defaultValue="">
                            <option value="" disabled>Select gender</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>

                    <label htmlFor="petFriendly" className={styles.checkField}>
                        <input id="petFriendly" name="petFriendly" type="checkbox" />
                        <span>Pet Friendly</span>
                    </label>

                    <label htmlFor="noSmoking" className={styles.checkField}>
                        <input id="noSmoking" name="noSmoking" type="checkbox" />
                        <span>No Smoking</span>
                    </label>
                </div>


                <div className="input-group">
                    <label htmlFor="age">Age</label>
                    <input
                        id="age"
                        type="number"
                        name="age"
                        min="18"
                        max="120"
                        placeholder="You must be at least 18 years of age to use HomeMate"
                    />
                </div>


                <div className="input-group">
                    <label htmlFor="occupation">Major/Occupation</label>
                    <input
                        id="occupation"
                        type="text"
                        name="occupation"
                        placeholder="e.g. Computer Science Student, Software Intern, Barista"
                    />
                </div>

                <div className="input-group">
                    <label htmlFor="about">Describe Yourself</label>
                    <textarea
                        id="about"
                        name="about"
                        rows={8}
                        placeholder={
                            `Good things to include for a potential roommate:
• Favorite hobbies/activities
• How you prefer to spend weekends
• Sleep schedule & study/work hours
• Cleanliness level
• Noise tolerance (music, gaming, calls)
• Smoking/drinking preferences
• Introvert/extrovert; preferred vibe`
                        }
                        style={{ width: "100%", resize: "vertical" }}
                    />
                </div>

                <button type="submit" className={styles.confirmBtn}>Confirm Changes </button>
                </form>
            </main>

            {toast && (
                <div
                    className={`${styles.toast} ${toast.variant === 'success' ? styles.toastSuccess : styles.toastError}`}
                    style={!styles.toast ? { position:'fixed', right:20, bottom:20, zIndex:1000 } : undefined}
                    role="status"
                    aria-live="polite"
                >
                    <span className={styles.toastDot} />
                    <span className={styles.toastText}>{toast.msg}</span>
                    <button
                        type="button"
                        className={styles.toastClose}
                        onClick={() => setToast(null)}
                        aria-label="Dismiss notification"
                        title="Dismiss"
                    >
                        ✕
                    </button>
                </div>
            )}


        </div>
    );
}