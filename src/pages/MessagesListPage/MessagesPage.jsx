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
                    <header className={styles.header}>
                        <h1 className={styles.title}>Messages</h1>
                    </header>

                    {loading && <div className={styles.loading}>Loading…</div>}
                    {err && <div className={styles.error}>{err}</div>}

                    {!loading && !err && (
                        <ul className={styles.threadList}>
                            {threads.map((t) => (
                                <li key={t.conversation_id}
                                    className={styles.thread}
                                    onClick={() => navigate(`/messages/${t.conversation_id}`)}>
                                    <img className={styles.avatar}
                                         src={t.other_user.avatar_path || `${BASE_URL}/assets/default-avatar.png`}
                                         alt="" />
                                    <div className={styles.meta}>
                                        <div className={styles.row1}>
                                            <span className={styles.name}>{t.other_user.name}</span>
                                            <span className={styles.time}>
                        {new Date(t.last_message_time).toLocaleString()}
                      </span>
                                        </div>
                                        <div className={styles.preview} title={t.last_message_text || ""}>
                                            {t.last_message_text || "(no messages yet)"}
                                        </div>
                                    </div>
                                </li>
                            ))}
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
