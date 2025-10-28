import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import NavBar from "../../components/NavBar/NavBar";
import styles from "./DirectMessages.module.css";
import returnIcon from "../../assets/returnIcon.png"; 

export default function DirectMessagePage() {
  const { threadId } = useParams();
  const navigate = useNavigate();
  const [meta, setMeta] = useState({
    name: "Matthew Hertz",
    subtitle: "Resident of 138 Main St",
    userId: 42, // example user ID
  });
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const scrollerRef = useRef(null);

  useEffect(() => {
    // TODO: replace this mock with a backend fetch(`/backend/get_thread.php?id=${threadId}`)
    setMessages([
      { id: "m1", fromMe: false, text: "How do you like the apartment? Is it spacious?", ts: "3:40 PM" },
      { id: "m2", fromMe: true, text: "I hate the landlord, he doesn’t follow development standards!!!😡😡😡", ts: "3:41 PM" },
    ]);
  }, [threadId]);

  useLayoutEffect(() => {
    const el = scrollerRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length]);

  const send = () => {
    const txt = draft.trim();
    if (!txt) return;
    setMessages((prev) => [
      ...prev,
      { id: `local-${Date.now()}`, fromMe: true, text: txt, ts: "now" },
    ]);
    setDraft("");
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <div className={styles.pageWrap}>
      <NavBar />

      {/* Header bar */}
      <div className={styles.threadBar}>
        <button
          className={styles.backBtn}
          onClick={() => navigate("/messages")}
          aria-label="Go back"
        >
          <img
            src={require("../../assets/returnIcon.png")}
            alt="Back"
            className={styles.backIcon}
          />
        </button>

        <div className={styles.threadInfo}>
          <span
            className={styles.threadName}
            onClick={() => navigate(`/profile/${meta.userId}`)}
          >
            {meta.name}
          </span>
          <div className={styles.threadSub}>{meta.subtitle}</div>
        </div>
      </div>

      {/* Chat area */}
      <main className={styles.chatWrap}>
        <div className={styles.scroller} ref={scrollerRef}>
          {messages.map((m) => (
            <div key={m.id} className={m.fromMe ? styles.rowMe : styles.rowThem}>
              <div className={styles.bubble}>{m.text}</div>
            </div>
          ))}
        </div>

        {/* Input bar */}
        <div className={styles.inputBar}>
          <textarea
            className={styles.input}
            placeholder="Type your message here"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKeyDown}
            rows={1}
          />
          <button className={styles.sendBtn} onClick={send}>
            Send
          </button>
        </div>
      </main>
    </div>
  );
}