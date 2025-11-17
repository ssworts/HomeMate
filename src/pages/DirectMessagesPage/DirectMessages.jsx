import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import NavBar from "../../components/NavBar/NavBar";
import styles from "./DirectMessages.module.css";
import returnIcon from "../../assets/returnIcon.png";
import { BASE_URL } from "../../App";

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
    // ✅ Support both /messages/:threadId and /messages/new/:userId
    const { threadId, userId } = useParams();
    const isNew = !threadId && !!userId;

    const navigate = useNavigate();
    const [otherUser, setOtherUser] = useState(null);
    const [messages, setMessages] = useState([]);
    const [draft, setDraft] = useState("");
    const [err, setErr] = useState("");
    const [loading, setLoading] = useState(true);

    const bottomRef = useRef(null);
    const { seed, mergeById, getSinceQS } = useDedupe();

    const scrollToBottom = () => bottomRef.current?.scrollIntoView({ behavior: "auto" });

    const [flash, setFlash] = useState({ type: "", text: "" });
    const flashTimerRef = useRef(null);

    function showFlash(text, type = "error", ms = 4000) {
        setFlash({ type, text });
        if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
        flashTimerRef.current = setTimeout(() => setFlash({ type: "", text: "" }), ms);
    }

    // Clean up any flash timer on unmount
    useEffect(() => {
        return () => {
            if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
        };
    }, []);

    // ✅ Load either an existing conversation OR just the other user's profile in "new" mode
    const loadConversation = async () => {
        if (isNew) {
            // "new DM" mode – no conversation yet.
            const res = await fetch(
                `${BASE_URL}/backend/display_profile.php?user_id=${encodeURIComponent(
                    userId
                )}`
            );
            const data = await res.json();
            if (!res.ok || !data.success || !data.profile) {
                throw new Error(data.error || "Failed to load user.");
            }
            setOtherUser({
                id: data.profile.user_id,
                username: data.profile.username,
                avatar_path: data.profile.avatar_path,
            });
            setMessages([]);
            seed([]);
            return;
        }

        // Existing conversation mode – what you already had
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
    }, [threadId, userId]);

    useLayoutEffect(scrollToBottom, [messages]);

    /**
     * Visibility-aware polling
     */
    useEffect(() => {
        // ✅ No polling when there is no conversation yet
        if (!threadId) return;

        let alive = true;
        let controller = null;
        let timerId = null;
        let running = false;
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
                if (alive && visible) schedule(700);
            }
        };

        const onVisibility = () => {
            const nowVisible = document.visibilityState === "visible";
            if (nowVisible === visible) return;
            visible = nowVisible;
            if (!visible) {
                clearPending();
            } else {
                clearPending();
                pollOnce();
            }
        };

        if (visible) {
            pollOnce();
        }

        document.addEventListener("visibilitychange", onVisibility);
        const stopAll = () => {
            visible = false;
            clearPending();
        };
        const resumeAll = () => {
            visible = true;
            clearPending();
            pollOnce();
        };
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
    }, [threadId, BASE_URL]);

    const send = async () => {
        const text = draft.trim();
        if (!text) return;

        if (text.length > 200) {
            showFlash("Message too long (max 200 characters).", "error");
            return;
        }

        // ✅ Use other_user_id in "new" mode; conversation_id otherwise
        const payload = isNew
            ? {
                body: text,
                other_user_id: Number(userId),
            }
            : {
                body: text,
                conversation_id: Number(threadId),
            };

        try {
            const res = await fetch(`${BASE_URL}/backend/messages/send_message.php`, {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            const data = await res.json();

            if (!res.ok || data.error) {
                showFlash(data.error || "Send failed.", "error");
                return;
            }

            setDraft("");
            mergeById(setMessages, [data.message]);
            bottomRef.current?.scrollIntoView({ behavior: "smooth" });

            // ✅ After the first message in "new" mode, jump to the real conversation route
            if (isNew && data.conversation_id) {
                navigate(`/messages/${data.conversation_id}`);
            }
        } catch (e) {
            showFlash(e.message || "Network error. Please try again.", "error");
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
            {/* Sticky NavBar */}
            <div className={styles.navBarWrap}>
                <NavBar />
            </div>

            {/* Sticky conversation header */}
            <div className={styles.threadBar}>
                <button
                    className={styles.backBtn}
                    onClick={() => navigate("/messages")}
                    aria-label="Back to message list"
                >
                    <img className={styles.backIcon} src={returnIcon} alt="" />
                </button>

                {/* Conversation name + subtitle inside threadBar */}
                <div className={styles.threadInfo}>
                    <div
                        className={styles.threadName}
                        onClick={() => {
                            if (otherUser?.id) navigate(`/profile/${otherUser.id}`);
                        }}
                        title="View Profile"
                    >
                        {loading
        ? "Direct Message"                   // before anything loads
        : otherUser?.username
            ? `@${otherUser.username}`        // username exists
            : "@unknown"                      // AFTER load but no username
    }
                    </div>
                    <div className={styles.threadSub}>{otherUser?.subtitle || ""}</div>
                </div>
            </div>

            {/* Flash message display */}
            {flash.text && (
                <div
                    className={
                        flash.type === "error" ? styles.alertError : styles.alertSuccess
                    }
                >
                    {flash.text}
                </div>
            )}

            {/* Scrollable chat area */}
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
