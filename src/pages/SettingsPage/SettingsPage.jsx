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







// ############ TEMPORARY FRONT END ################
// UpdateProfile.jsx
// import { useState } from "react";
//
// export default function UpdateProfile({ endpoint = "/shane/backend/update_profile.php" }) {
//     const [email, setEmail] = useState("");
//     const [pw, setPw] = useState("");
//     const [pw2, setPw2] = useState("");
//     const [msg, setMsg] = useState("");
//     const [submitting, setSubmitting] = useState(false);
//
//     function validate() {
//         if (!email.trim()) return "Email is required.";
//         // quick email check
//         if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Enter a valid email.";
//         if (!pw) return "Password is required.";
//         if (pw.length < 8) return "Password must be at least 8 characters.";
//         if (pw !== pw2) return "Passwords do not match.";
//         return "";
//     }
//
//     async function onSubmit(e) {
//         e.preventDefault();
//         const err = validate();
//         if (err) {
//             setMsg(err);
//             return;
//         }
//
//         setSubmitting(true);
//         setMsg("");
//
//         try {
//             // Send JSON with a POST request. Your PHP should read php://input and decode JSON.
//             const res = await fetch(endpoint, {
//                 method: "POST",
//                 headers: {
//                     "Content-Type": "application/json",
//                 },
//                 credentials: "include", // send cookies (for auth_token)
//                 body: JSON.stringify({
//                     email,
//                     password: pw,
//                 }),
//             });
//
//             const data = await res.json().catch(() => ({}));
//
//             if (!res.ok) {
//                 setMsg(data.message || "Update failed.");
//             } else {
//                 setMsg(data.message || "Profile updated successfully.");
//                 setPw("");
//                 setPw2("");
//             }
//         } catch (err) {
//             setMsg("Network error. Please try again.");
//         } finally {
//             setSubmitting(false);
//         }
//     }
//
//     return (
//         <form onSubmit={onSubmit} style={{ maxWidth: 420, margin: "0 auto", display: "grid", gap: 12 }}>
//             <h2>Update Profile</h2>
//
//             <label>
//                 Email
//                 <input
//                     type="email"
//                     value={email}
//                     onChange={(e) => setEmail(e.target.value)}
//                     autoComplete="email"
//                     required
//                     style={{ width: "100%", padding: 8, borderRadius: 8, border: "1px solid #ccc" }}
//                 />
//             </label>
//
//             <label>
//                 New Password
//                 <input
//                     type="password"
//                     value={pw}
//                     onChange={(e) => setPw(e.target.value)}
//                     autoComplete="new-password"
//                     required
//                     style={{ width: "100%", padding: 8, borderRadius: 8, border: "1px solid #ccc" }}
//                 />
//             </label>
//
//             <label>
//                 Confirm Password
//                 <input
//                     type="password"
//                     value={pw2}
//                     onChange={(e) => setPw2(e.target.value)}
//                     autoComplete="new-password"
//                     required
//                     style={{ width: "100%", padding: 8, borderRadius: 8, border: "1px solid #ccc" }}
//                 />
//             </label>
//
//             <button
//                 type="submit"
//                 disabled={submitting}
//                 style={{
//                     padding: "10px 14px",
//                     borderRadius: 8,
//                     border: "none",
//                     background: submitting ? "#999" : "#111",
//                     color: "#fff",
//                     cursor: submitting ? "not-allowed" : "pointer",
//                 }}
//             >
//                 {submitting ? "Saving..." : "Confirm Changes"}
//             </button>
//
//             {msg ? (
//                 <div
//                     role="status"
//                     style={{
//                         padding: 8,
//                         borderRadius: 8,
//                         background: "#f6f6f6",
//                         border: "1px solid #ddd",
//                     }}
//                 >
//                     {msg}
//                 </div>
//             ) : null}
//         </form>
//     );
// }
