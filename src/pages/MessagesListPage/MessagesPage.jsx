import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./MessagesPage.module.css";
import NavBar from "../../components/NavBar/NavBar";

export default function MessagesPage() {
  const navigate = useNavigate();
  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(true);

  // TODO: replace mock with real fetch to your backend
  useEffect(() => {
    setThreads([
      {
        id: 1,
        name: "Matthew Hertz",
        preview: "I hate the landlord, he doesn’t follow development standards!!!😡😡😡",
        time: "3:41 PM",
        unread: true,
      },
      {
        id: 2,
        name: "Jill",
        preview: "Pics look good—push to /jill for now and I’ll review later",
        time: "2:08 PM",
        unread: false,
      },
      {
        id: 3,
        name: "Aaron",
        preview: "Can you move the toggle below the search on mobile?",
        time: "Yesterday",
        unread: false,
      },
    ]);
    setLoading(false);
  }, []);

  return (
    <div className={styles.pageWrap}>
      <NavBar />
      <main className={styles.page}>
        <section className={styles.card}>
          <h1 className={styles.title}>Messages</h1>

          {loading ? (
            <div className={styles.loading}>Loading…</div>
          ) : threads.length === 0 ? (
            <div className={styles.empty}>No messages yet</div>
          ) : (
            <ul className={styles.list} role="list">
              {threads.map((t) => (
                <li
                  key={t.id}
                  className={styles.row}
                  onClick={() => navigate(`/messages/${t.id}`)}
                >
                  <div className={styles.rowMain}>
                    <div className={styles.nameTime}>
                      <span className={styles.name}>{t.name}</span>
                      <span className={styles.time}>{t.time}</span>
                    </div>
                    <div className={styles.preview} title={t.preview}>
                      {t.preview}
                    </div>
                  </div>
                  {t.unread && <span className={styles.unreadDot} aria-label="unread" />}
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
