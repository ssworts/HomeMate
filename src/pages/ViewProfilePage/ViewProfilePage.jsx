import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import NavBar from "../../components/NavBar/NavBar";
import styles from "./ViewProfilePage.module.css";
import pfp_default from "../../assets/pfp_default.png";
import { BASE_URL } from "../../App";

export default function ViewProfilePage() {
    // Expect your route to be like: /profile/:user_id
    const { user_id } = useParams();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [flash, setFlash] = useState({ type: "", msg: "" });
    const [profile, setProfile] = useState(null);
    const [sending, setSending] = useState(false);

    useEffect(() => {
        let cancelled = false;

        async function load() {
            setLoading(true);
            setFlash({ type: "", msg: "" });

            try {
                const res = await fetch(
                    `${BASE_URL}/backend/display_profile.php?user_id=${encodeURIComponent(
                        user_id
                    )}`,
                    { method: "GET", credentials: "include", cache: "no-store" }
                );
                const json = await res.json();

                if (cancelled) return;

                if (json?.success && json?.profile) {
                    setProfile(json.profile);
                } else {
                    setFlash({
                        type: "error",
                        msg: json?.error || "Could not load profile. Please try again.",
                    });
                }
            } catch {
                if (!cancelled) {
                    setFlash({ type: "error", msg: "Network error. Please try again." });
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        load();
        return () => {
            cancelled = true;
        };
    }, [user_id]);

    const avatarSrc =
        profile?.avatar_path
            ? `${BASE_URL}/backend/${profile.avatar_path}`
            : pfp_default;

    const fmtYesNo = (v) => {
        if (v === null || v === undefined) return "—";
        return Number(v) === 1 ? "Yes" : "No";
    };

    const onMessageMe = async () => {
        setFlash({ type: "", msg: "" });
        setSending(true);
        try {
            const res = await fetch(`${BASE_URL}/backend/messages/ensure_conversation.php`, {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ other_user_id: Number(user_id) }),
                cache: "no-store",
            });
            const data = await res.json();
            if (!res.ok || data.error || !data.conversation_id) {
                throw new Error(data?.error || "Failed to start conversation");
            }
            navigate(`/messages/${data.conversation_id}`);
        } catch (e) {
            setFlash({ type: "error", msg: e.message || "Failed to start conversation" });
        } finally {
            setSending(false);
        }
    };

    return (
        <div className={styles.page}>
            <NavBar />
            <main className={styles.outerContainer}>
                <div className={styles.innerContainer}>
                    {loading && <div className={styles.details}>Loading…</div>}
                    {!loading && flash.type === "error" && (
                        <div className={styles.details} style={{ color: "#c33" }}>
                            {flash.msg}
                        </div>
                    )}

                    {!loading && profile && (
                        <>
                            <img src={avatarSrc} alt="Profile" className={styles.avatar} />
                            <h1 className={styles.name}>{profile?.name || "Unnamed User"}</h1>

                            <p className={styles.details}>
                                Resident of {profile?.address ?? "—"}
                            </p>
                            <p className={styles.details}>
                                Roommate of {profile?.roommates ?? "—"}
                            </p>

                            {/* Basic Information Section */}
                            <div className={styles.section}>
                                <h2 className={styles.sectionTitle}>Basic Information</h2>
                                <ul className={styles.profileList}>
                                    <li><b>Full Name:</b> {profile?.name || "—"}</li>
                                    <li><b>Gender:</b> {profile?.gender || "—"}</li>
                                    <li><b>Age:</b> {profile?.age ?? "—"}</li>
                                    <li><b>Major/Occupation:</b> {profile?.occupation || "—"}</li>
                                </ul>
                            </div>

                            {/* About Me Section */}
                            <div className={styles.section}>
                                <h2 className={styles.sectionTitle}>About Me</h2>
                                <p className={styles.about}>{profile?.about || "—"}</p>
                            </div>

                            {/* Preferences Section */}
                            {/* Preferences */}
{/* Preferences */}
<div className={styles.section}>
  <h2 className={styles.sectionTitle}>Preferences</h2>

  {(() => {
    const toBool = v => v === true || v === 1 || v === "1";
    const isPet = toBool(profile?.pet_friendly);
    const isNoSmoking = toBool(profile?.no_smoking);

    return (
      <div className={styles.preferences}>
        <div className={`${styles.prefBox} ${!isPet ? styles.prefBoxOff : ""}`}>
          {isPet ? "Pet Friendly" : "Not Pet-Friendly"}
        </div>

        <div className={`${styles.prefBox} ${!isNoSmoking ? styles.prefBoxOff : ""}`}>
          {isNoSmoking ? "No Smoking" : "Not Smoke-Friendly"}
        </div>
      </div>
    );
  })()}
</div>




                            <div className={styles.buttons}>
                                <button
                                    className={styles.messageBtn}
                                    onClick={onMessageMe}
                                    disabled={sending}
                                    title="Start a direct message"
                                >
                                    {sending ? "Opening…" : "Message Me!"}
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </main>
        </div>
    );
}
