import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import NavBar from "../../components/NavBar/NavBar";
import styles from "./MessagesPage.module.css";
import { BASE_URL } from "../../App";

export default function MessagesPage() {
  const [items, setItems] = useState([]);
  const [err, setErr] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${BASE_URL}/backend/messages/list_conversations.php`, { credentials: "include" });
        const data = await res.json();
        if (!res.ok || data.error) throw new Error(data.error || "Failed to load");
        setItems((data.conversations || []).map(c => ({ ...c, is_unread: !!Number(c.is_unread) })));
      } catch (e) { setErr(e.message); }
    })();
  }, []);

  const fmt = (ts) => {
  if (!ts) return "";
  // force to local timezone and readable format
  const d = new Date(ts + "Z"); // append Z → treat as UTC
  return d.toLocaleString([], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    month: "short",
    day: "numeric"
  });
};


  return (
    <div className={styles.page}>
      <NavBar />
      <div className={styles.container}>
        <div className={styles.card}>
          <div className={styles.header}>Messages</div>
          {err && <div className={styles.error}>{err}</div>}
          <div className={styles.list}>
            {items.map(c => (
              <button
                key={c.conversation_id}
                className={`${styles.item} ${c.is_unread ? styles.unread : ""}`}
                onClick={() => navigate(`/messages/${c.conversation_id}`)}
              >
                {/* Top row: dot + name (left) | timestamp (right) */}
                <div className={styles.topRow}>
                  <div className={styles.leftTop}>
                    {c.is_unread && <span className={styles.dot} />}
                    <span className={styles.name}>{c.other_user?.name || "User"}</span>
                  </div>
                  <time className={styles.time}>{fmt(c.last_message_time)}</time>
                </div>

                {/* Bottom row: preview */}
                <div className={styles.preview}>{c.last_message_text || ""}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
