// src/components/CreateListingForm/RoommateSelector.jsx
import React, { useState, useEffect, useRef } from "react";
import { BASE_URL } from "../../App";
import styles from "./RoommateSelector.module.css";

export default function RoommateSelector({ value = [], onChange }) {    
    const [query, setQuery] = useState("");
    const [suggestions, setSuggestions] = useState([]);
    const [open, setOpen] = useState(false);
    const abortRef = useRef(null);

    useEffect(() => {
        const q = query.trim();
        if (q.length < 1) {
            setSuggestions([]);
            return;
        }

        const controller = new AbortController();
        abortRef.current?.abort();
        abortRef.current = controller;

        const delay = setTimeout(async () => {
            try {
                const res = await fetch(
                    `${BASE_URL}backend/search_users.php?q=${encodeURIComponent(q)}`,
                    { signal: controller.signal }
                );
                const data = await res.json();
                setSuggestions(Array.isArray(data) ? data : []);
                setOpen(true);
            } catch {}
        }, 200);

        return () => {
            clearTimeout(delay);
            controller.abort();
        };
    }, [query]);

    const addRoommate = (user) => {
        if (!user) return;
        if (value.some((r) => r.id === user.id)) return;
        onChange([...value, user]);
        setQuery("");
        setOpen(false);
    };

    const removeRoommate = (id) => {
        onChange(value.filter((r) => r.id !== id));
    };

    const serialized = value.map((r) => `${r.name}|${r.id}`).join(", ");

    return (
        <div className={styles.wrapper}>
            <label className={styles.label}>Current Roommates</label>
            <div className={styles.inputBox}>
                {value.map((r) => (
                    <span key={r.id} className={styles.chip}>
            {r.name} (id: {r.id})
            <button type="button" onClick={() => removeRoommate(r.id)}>×</button>
          </span>
                ))}
                <input
                    type="text"
                    value={query}
                    placeholder="Type a name…"
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => setOpen(suggestions.length > 0)}
                    onBlur={() => setTimeout(() => setOpen(false), 100)}
                />
            </div>

            {open && suggestions.length > 0 && (
                <ul className={styles.dropdown}>
                    {suggestions.map((u) => (
                        <li key={u.id} onMouseDown={() => addRoommate(u)}>
                            {u.name} (id: {u.id})
                        </li>
                    ))}
                </ul>
            )}

            {/* Hidden value for submission */}
            <input type="hidden" name="roommates" value={serialized} />
        </div>
    );
}
