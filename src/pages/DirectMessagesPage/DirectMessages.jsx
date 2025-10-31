import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import NavBar from "../../components/NavBar/NavBar";
import styles from "./DirectMessages.module.css";
import returnIcon from "../../assets/returnIcon.png";
import { BASE_URL } from "../../App";

/** Dedupe helpers — prevent duplicates by id */
function useDedupe() {
    const lastIdRef = useRef(0);
    const seenIdsRef = useRef(new Set());

    const seed = (existingMessages) => {
        const list = existingMessages || [];
        lastIdRef.current = list.length ? list[list.length - 1].id : 0;
        seenIdsRef.current = new Set(list.map((m) => m.id));
    };

    const mergeById = (setMessages, incoming) => {
        if (!incoming?.length) return;
        const fresh = [];
        for (const m of incoming) {
            if (!seenIdsRef.current.has(m.id)) {
                seenIdsRef.current.add(m.id);
                fresh.push(m);
                if (m.id > lastIdRef.current) lastIdRef.current = m.id;
            }
        }
        if (fresh.length) setMessages((prev) => [...prev, ...fresh]);
    };

    const getSinceQS = () =>
        lastIdRef.current ? `&since_id=${encodeURIComponent(lastIdRef.current)}` : "";

    return { seed, mergeById, getSinceQS, lastIdRef };
}

export default function DirectMessagePage() {
    const { threadId } = useParams();
    const navigate = useNavigate();
    const [otherUser, setOtherUser] = useState(null);
    const [messages, setMessages] = useState([]);
    const [draft, setDraft] = useState("");
    const [err, setErr] = useState("");
    const [loading, setLoading] = useState(true);

    const bottomRef = useRef(null);
    const { seed, mergeById, getSinceQS } = useDedupe();

    const scrollToBottom = () =>
        bottomRef.current?.scrollIntoView({ behavior: "auto" });

    const loadConversation = async () => {
        const res = await fetch(
            `${BASE_URL}/backend/messages/get_conversation.php?conversation_id=${encodeURIComponent(
                threadId
            )}`,
            { credentials: "include" }
        );
        const data = await res.json();
        if (!res.ok || data.error)
            throw new Error(data.error || "Failed to load conversation.");
        setOtherUser(data.other_user);
        setMessages(data.messages || []);
        seed(data.messages || []);
        // notify backend that this conversation was opened
        fetch(`${BASE_URL}/backend/messages/mark_read.php`, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ conversation_id: Number(threadId) }),
        });

    };



    useEffect(() => {
        let alive = true;
        (async () => {
            try {
                await loadConversation();
            } catch (e) {
                if (alive) setErr(e.message);
            } finally {
                if (alive) setLoading(false);
            }
        })();
        return () => {
            alive = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [threadId]);

    useLayoutEffect(scrollToBottom, [messages]);

    /**
     * Visibility-aware polling:
     * - Completely SUSPENDS when the tab is hidden (no timers, no fetch).
     * - Aborts any in-flight fetch on hide.
     * - On show, performs ONE immediate fetch, then resumes 700ms cadence.
     */
    useEffect(() => {
        let alive = true;
        let controller = null;       // AbortController for the current fetch
        let timerId = null;          // next poll timeout id
        let running = false;         // guard against overlapping polls
        let visible = document.visibilityState === "visible";

        const clearPending = () => {
            if (timerId) {
                clearTimeout(timerId);
                timerId = null;
            }
            if (controller) {
                controller.abort();
                controller = null;
            }
            running = false;
        };

        const schedule = (ms) => {
            if (!alive || !visible) return;
            timerId = setTimeout(pollOnce, ms);
        };

        const pollOnce = async () => {
            if (!alive || running || !visible) return;
            running = true;
            controller = new AbortController();
            try {
                const url =
                    `${BASE_URL}/backend/messages/get_conversation.php` +
                    `?conversation_id=${encodeURIComponent(threadId)}` +
                    getSinceQS();

                const res = await fetch(url, {
                    credentials: "include",
                    signal: controller.signal,
                });
                const data = await res.json();

                if (res.ok && !data.error && Array.isArray(data.messages)) {
                    mergeById(setMessages, data.messages);
                }
            } catch {
                // ignore; likely aborted due to hide/navigation
            } finally {
                running = false;
                controller = null;
                // only schedule next tick if still visible
                if (alive && visible) schedule(700);
            }
        };

        const onVisibility = () => {
            const nowVisible = document.visibilityState === "visible";
            if (nowVisible === visible) return; // no change
            visible = nowVisible;

            if (!visible) {
                // tab became hidden: stop ALL activity
                clearPending();
            } else {
                // tab became visible: do an immediate single fetch, then resume cadence
                clearPending();
                pollOnce();
            }
        };

        // Initial kick: only start if visible
        if (visible) {
            pollOnce(); // immediate
        }

        document.addEventListener("visibilitychange", onVisibility);
        // Mobile Safari lifecycle quirks: also stop on pagehide/freeze, resume on pageshow
        const stopAll = () => { visible = false; clearPending(); };
        const resumeAll = () => { visible = true; clearPending(); pollOnce(); };
        window.addEventListener("pagehide", stopAll);
        window.addEventListener("pageshow", resumeAll);

        return () => {
            alive = false;
            clearPending();
            document.removeEventListener("visibilitychange", onVisibility);
            window.removeEventListener("pagehide", stopAll);
            window.removeEventListener("pageshow", resumeAll);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [threadId, BASE_URL]); // restart loop when switching threads

    const send = async () => {
        const text = draft.trim();
        if (!text) return;
        setDraft("");
        try {
            const res = await fetch(`${BASE_URL}/backend/messages/send_message.php`, {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    conversation_id: Number(threadId),
                    body: text,
                }),
            });
            const data = await res.json();
            if (!res.ok || data.error) throw new Error(data.error || "Send failed.");
            // Route the just-sent message through the deduper
            mergeById(setMessages, [data.message]);
            // Scroll down on send
            bottomRef.current?.scrollIntoView({ behavior: "smooth" });
        } catch (e) {
            setErr(e.message);
        }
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

            <div className={styles.threadBar}>
                <button
                    className={styles.backBtn}
                    onClick={() => navigate("/messages")}
                    aria-label="Back to message list"
                >
                    <img className={styles.backIcon} src={returnIcon} alt="" />
                </button>
                <div className={styles.threadInfo}>
                    <div className={styles.threadName}>
                        {otherUser?.name || "Direct Message"}
                    </div>
                    <div className={styles.threadSub}>{otherUser?.subtitle || ""}</div>
                </div>
            </div>

            <div className={styles.chatWrap}>
                <div className={styles.scroller}>
                    {loading && <div>Loading…</div>}
                    {err && <div style={{ color: "crimson" }}>{err}</div>}

                    {messages.map((m) => (
                        <div key={m.id} className={m.is_me ? styles.rowMe : styles.rowThem}>
                            <div className={styles.bubble}>
                                <div>{m.body}</div>
                                <div style={{ fontSize: 12, opacity: 0.7, marginTop: 6 }}>
                                    {new Date(m.created_at).toLocaleString()}
                                </div>
                            </div>
                        </div>
                    ))}
                    <div ref={bottomRef} />
                </div>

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
            </div>
        </div>
    );
}
