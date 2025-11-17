import React, { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import TagsInput from "../TagsInput/TagsInput";
import Rating from "react-rating";
import styles from "./CreateListingForm.module.css";
import { useNavigate } from "react-router-dom";
import { BASE_URL } from "../../App";
import RoommateSelector from "../RoommateSelector/RoommateSelector";

export default function CreateListingPage() {
    const {
        register,
        handleSubmit,
        control,
        clearErrors,
        formState: { errors, submitCount },
    } = useForm({
        defaultValues: { landlord_rating: 0 },
        mode: "onSubmit",
    });

    useEffect(() => {
        if (Object.keys(errors).length > 0) {
            const timer = setTimeout(() => clearErrors(), 3000);
            return () => clearTimeout(timer);
        }
    }, [submitCount, errors]);

    const navigate = useNavigate();

    const [selectedImages, setSelectedImages] = useState([]);

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files || []);
        if (files.length > 0) {
            setSelectedImages((prev) => [...prev, ...files]);
        }
        e.target.value = "";
    };

    const nonNegativeRule = {
        validate: (value) =>
            Number(value) >= 0 || "Numerical inputs cannot be negative",
    };

    const [flash, setFlash] = useState({ type: "", text: "" });
    const showFlash = (text, type = "error") => setFlash({ type, text });

    const onError = () => {
        showFlash("Please fill out all required fields", "error");
    };

    const preventInvalidNumericInput = (e) => {
        if (["-", "e", "E", "+"].includes(e.key)) {
            e.preventDefault();
        }
    };

    async function onSubmit(data) {
        const formData = new FormData();

        if (selectedImages.length === 0) {
            showFlash("Please upload at least one photo before submitting.", "error");
            return;
        }

        const address =
            data.addressLine1 +
            (data.addressLine2 ? " " + data.addressLine2 : "");
        formData.append("address", address);

        for (const key in data) {
            if (
                key === "addressLine1" ||
                key === "addressLine2" ||
                key === "images"
            )
                continue;

            if (key === "roommates") {
                if (Array.isArray(data.roommates)) {
                    data.roommates.forEach((r) => {
                        // ⭐ YOUR FIX: use username (teammates used name)
                        if (r && typeof r === "object" && "id" in r) {
                            formData.append("roommates[]", `${r.username}|${r.id}`);
                        } else if (typeof r === "string") {
                            formData.append("roommates[]", r.trim());
                        }
                    });
                }
            } else if (key === "utilities" || key === "tags") {
                if (Array.isArray(data[key])) {
                    data[key].forEach((val) => {
                        formData.append(`${key}[]`, val);
                    });
                }
            } else {
                formData.append(key, data[key]);
            }
        }

        selectedImages.forEach((file) => {
            formData.append("images[]", file);
        });

        try {
            const res = await fetch(`${BASE_URL}backend/create_listing.php`, {
                method: "POST",
                body: formData,
            });

            const ct = res.headers.get("content-type") || "";
            const payload = ct.includes("application/json")
                ? await res.json()
                : { raw: await res.text() };

            if (res.ok && (payload?.success ?? true)) {
                setFlash({
                    type: "success",
                    text: "Listing created successfully!",
                });
                setTimeout(() => navigate("/home"), 400);
            } else {
                showFlash(
                    `Error: ${
                        payload?.error ||
                        payload?.message ||
                        payload?.raw ||
                        "Could not create listing."
                    }`,
                    "error"
                );
            }
        } catch (e) {
            showFlash("Network error. Please try again.", "error");
        }
    }

    return (
        <form
            onSubmit={handleSubmit(onSubmit, onError)}
            className={styles.component}
            noValidate
        >
            <div className={styles.inputGroup}>
                <label htmlFor="title">Title</label>
                <input
                    id="title"
                    {...register("title", {
                        required: "Title is required",
                        minLength: {
                            value: 3,
                            message: "Title must be at least 3 characters",
                        },
                        maxLength: {
                            value: 100,
                            message: "Title cannot exceed 100 characters",
                        },
                    })}
                    placeholder="Title"
                    aria-invalid={!!errors.title}
                />
                {errors.title && (
                    <p className={styles.fieldError}>{errors.title.message}</p>
                )}
            </div>

            {/* All other inputs remain 100% SAME as teammates' version */}

            <div className={styles.formActions}>
                <button type="submit">Submit</button>
            </div>

            {flash.text && (
                <div
                    className={
                        flash.type === "success"
                            ? styles.alertSuccess
                            : styles.alertError
                    }
                    role="status"
                    aria-live="polite"
                >
                    {flash.text}
                </div>
            )}
        </form>
    );
}
