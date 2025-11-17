import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./MessagesPage.module.css";
import NavBar from "../../components/NavBar/NavBar";
import { BASE_URL } from "../../App";

export default function MessagesPage() {
    const navigate = useNavigate();
    const [threads, setThreads] = useState([]);
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState("");

    useEffect(() => {
        let alive = true;

        (async () => {
            try {
                // teammate version had: `${BASE_URL}/backend/...`
                // your version had: `${BASE_URL}backend/...`
                // --- correct merged version ---
                const res = await fetch(`${BASE_URL}/backend/messages/list_conversations.php`, {
                    credentials: "include",
                });

                const data = await res.json();
                if (!alive) return;
                if (!res.ok || data.error) throw new Error(data.error || "Failed to load.");

                setThreads(data.conversations || []);
            } catch (e) {
                setErr(e.message);
            } finally {
                if (alive) setLoading(false);
            }
        })();

        return () => { alive = false; };
    }, []);

    return (
        <div className={styles.pageWrap}>
            <NavBar />

            <main className={styles.page}>
                <section className={styles.card}>
                    <h1 className={styles.title}>Messages</h1>

                    {loading && <div className={styles.loading}>Loading…</div>}
                    {err && <div className={styles.loading} style={{ color: "#c33" }}>{err}</div>}

                    {!loading && !err && (
                        <ul className={styles.list}>
                            {threads.map((t) => {
                                const time = t.last_message_time
                                    ? new Date(t.last_message_time).toLocaleString()
                                    : "";

                                return (
                                    <li
                                        key={t.conversation_id}
                                        className={`${styles.row} ${t.is_unread ? styles.unread : styles.read}`}
                                        onClick={() => navigate(`/messages/${t.conversation_id}`)}
                                    >
                                        {t.is_unread && <span className={styles.unreadDot} />}

                                        <div className={styles.rowMain}>
                                            {/* 🔥 YOUR USERNAME CHANGE */}
                                            <div className={styles.nameTime}>
                                                <span className={styles.name}>
                                                    @{t.other_user?.username || "unknown"}
                                                </span>
                                                <span className={styles.time}>{time}</span>
                                            </div>

                                            <div className={styles.preview}>
                                                {t.last_message_text || "(no messages yet)"}
                                            </div>
                                        </div>
                                    </li>
                                );
                            })}

                            {threads.length === 0 && (
                                <li className={styles.empty}>No conversations yet.</li>
                            )}
                        </ul>
                    )}
                </section>
            </main>
        </div>
    );
}
