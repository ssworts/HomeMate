import React, { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import TagsInput from "../TagsInput/TagsInput";
import Rating from "react-rating";
import styles from "./EditListingForm.module.css";
import { useNavigate, useParams } from "react-router-dom";
import { BASE_URL } from "../../App";
import RoommateSelector from "../RoommateSelector/RoommateSelector";
import NavBar from "../../components/NavBar/NavBar";

export default function EditListingPage() {
    const {
        register,
        handleSubmit,
        control,
        clearErrors,
        formState: { errors, submitCount },
        reset,
    } = useForm({
        defaultValues: { llRating: 1 },
        mode: "onSubmit",
    });

    //local state to set initial listing data var for form prefill
    const [listing, setListing] = useState(null);

    //the moment we have the fetched data, the form will update (also clean data)
    useEffect(() => {
        if (listing) { //fill form
            console.log("RESETTING WITH LISTING:", listing);
            setExistingImages(listing.image_paths || []); //set alr existing images state
            //need to turn into array bc could be ""
            const arrRoommates = Array.isArray(listing.roommates) ? listing.roommates : [];
            const roommates = arrRoommates.map(r => {
                if (typeof r === "string") {
                    const [name, id] = r.split("|");
                    return { name, id };
                }
                return r;
            });
            const actualTags = Array.isArray(listing.tags)
                ? listing.tags.filter(Boolean)
                : typeof listing.tags === "string" && listing.tags.trim() !== ""
                    ? listing.tags.split(",").filter(Boolean)
                    : [];
            reset({
                title: listing.title ?? "",
                rent: listing.rent ?? "",
                addressLine1: listing.addr ?? "",
                addressLine2: "",
                utils: Array.isArray(listing.utils) ? listing.utils : [],
                bed: listing.bed ?? "",
                bath: listing.bath ?? "",
                sqFT: listing.sqFT ?? "",
                description: listing.description ?? "",
                tags: actualTags, //handle empty above
                roommates: Array.isArray(roommates) ? roommates : [], //fixed format above
                llRating: listing.llRating ?? 1,
                comments: listing.comments ?? "",
                image_paths: listing.image_paths?.filter(Boolean) ?? [],
            });
        }
    }, [listing, reset]);

    // UPDATED: Clear field-level validation errors after 5 seconds (was 3000)
    useEffect(() => {
        if (Object.keys(errors).length > 0) {
            const timer = setTimeout(() => {
                clearErrors();
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [submitCount, errors, clearErrors]);

    //fetch post data to prefill form
    const { id } = useParams(); // get post id from previous page via dynamic routing (it's in the url)

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    //fetch data for post with that id from backend w useEffect
    useEffect(() => {
        const fetchPost = async () => {
            setLoading(true);
            setError(null);
            //view listing php is correct for this use case (not edit YET just fetch info)
            try {
                const response = await fetch(`${BASE_URL}backend/view_listing.php?id=${id}`);
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const data = await response.json();
                setListing(data); //populate initial data obj for prefill
            } catch(error) {
                setError(error);
            } finally {
                setLoading(false);
            }
        };
        if (id) { // Only fetch if an ID is present
            fetchPost();
        }
    }, [id]); //rerun effect when id chngs


    const navigate = useNavigate();

    const [selectedImages, setSelectedImages] = useState([]);
    const [existingImages, setExistingImages] = useState([]);
    const [deletedImages, setDeletedImages] = useState([]);

    function handleDeleteExisting(url) {
        setExistingImages(prev => prev.filter(path => path !== url)); //remove from existing list
        setDeletedImages(prev => [...prev, url]); //add to state for backend to delete later
    }

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files || []);
        if (files.length > 0) {
            // Append to existing list instead of overwriting
            setSelectedImages((prev) => [...prev, ...files]);
        }

        // Clear the input so the same file can be re-selected later if needed
        e.target.value = "";
    };

    const nonNegativeRule = {
        validate: (value) =>
            Number(value) >= 0 || "Numerical inputs cannot be negative",
    };

    // 🔔 Same pattern as SettingsPage: flash banner (success/error)
    const [flash, setFlash] = useState({ type: "", text: "" });
    const showFlash = (text, type = "error") => setFlash({ type, text });

    // NEW: useEffect hook to dismiss flash error messages after 5 seconds
    useEffect(() => {
        if (flash.text && flash.type === "error") {
            const timer = setTimeout(() => {
                setFlash({ type: "", text: "" }); // Clear the message
            }, 5000);

            // Cleanup function to clear the timeout if the component unmounts or flash changes
            return () => clearTimeout(timer);
        }
    }, [flash]);

    const onError = () => {
        showFlash("Please fill out all required fields", "error");
    };

    // Prevent typing "-" or "e" in numeric inputs
    const preventInvalidNumericInput = (e) => {
        if (["-", "e", "E", "+"].includes(e.key)) {
            e.preventDefault();
        }
    };

    //tiny fetch - get user logged in status
    const [isLoggedIn, setIsLoggedIn] = useState(true); // assume yes until checked
    useEffect(() => {
        setTimeout(() => {
            fetch(`${BASE_URL}backend/check_session.php`, {
                method: "GET",
                credentials: "include",
            })
            .then(res => res.json())
            .then(data => setIsLoggedIn(data.logged_in));
        }, 50); // tiny delay gives cookie time to attach
    }, []);

    async function onSubmit(data) {
        const formData = new FormData();
        const totalAfterDeletes = existingImages.length + selectedImages.length;
        // Require at least one uploaded photo (unless there are existing ones alr)
        if (totalAfterDeletes === 0) {
            showFlash("You must have at least one photo before submitting.", "error");
            return;
        }
        // check if user logged in, if not don't allow
        if (!isLoggedIn) {
            showFlash("You must log in to submit form.", "error");
            return;
        }
        const address =
            data.addressLine1 + (data.addressLine2 ? " " + data.addressLine2 : "");
        formData.append("address", address);

        for (const key in data) {
            if (key === "addressLine1" || key === "addressLine2" || key === "images") continue;

            if (key === "roommates") {
                if (Array.isArray(data.roommates)) {
                    data.roommates.forEach((r) => {
                        if (r && typeof r === "object" && "id" in r) {
                            formData.append("roommates[]", `${r.name}|${r.id}`);
                        } else if (typeof r === "string") {
                            formData.append("roommates[]", r.trim());
                        }
                    });
                }
            } else if (key === "utils" || key === "tags") {
                if (Array.isArray(data[key])) {
                    data[key].forEach((val) => {
                        formData.append(`${key}[]`, val);
                    });
                }
            } else {
                formData.append(key, data[key]);
            }
        }

        // --- Ensure empty array fields get sent properly ---
        if (!formData.has("roommates[]")) {
            formData.append("roommates[]", "");  // send empty so backend overwrites
        }

        if (!formData.has("tags[]")) {
            formData.append("tags[]", ""); // or formData.append("tags", "")
        }

        if (!formData.has("utils[]")) {
            formData.append("utils[]", ""); 
        }

        // ✅ Append files after collecting the rest of the data
        selectedImages.forEach((file) => {
            formData.append("images[]", file);
        });

        //append deleted images so backend can remove them
        deletedImages.forEach((file) => {
            formData.append("delete_images[]", file);
        });

        //append post_id! backend needs it
        formData.append("post_id", id);

        //do the fetch to backend
        try {
            const res = await fetch(`${BASE_URL}backend/edit_listing.php`, {
                method: "POST",
                body: formData,
                credentials: "include", //important for session verification
                mode: "cors"
            });

            // Try JSON first, fall back to raw text
            const ct = res.headers.get("content-type") || "";
            const payload = ct.includes("application/json")
                ? await res.json()
                : { raw: await res.text() };

            if (res.ok && (payload?.success ?? true)) {
                setFlash({ type: "success", text: "Listing updated successfully!" });
                // small delay so users can see the banner (optional)
                setTimeout(() => navigate("/home"), 400);
            } else {
                showFlash(
                    `Error: ${payload?.error || payload?.message || payload?.raw || "Could not create listing."}`,
                    "error"
                );
            }
        } catch (e) {
            showFlash("Network error. Please try again.", "error");
        }
    }

    if (loading) return <div><NavBar /> Loading...</div>;
    if (error) return <div><NavBar /> Error: {error.message}</div>;
    if (!listing) return <div><NavBar /> No listing found</div>;

    //get all info from listing data into variables - needs to be after early returns ^
    //actually none of these are used now since we use reset() in line 45 ish
    const post_id = listing.post_id
    const title = listing.title
    const creator = listing.creator
    const rent = listing.rent
    const addr = listing.addr
    const utils = listing.utils
    const bed = listing.bed
    const bath = listing.bath
    const sqFT = listing.sqFT
    const description = listing.description
    const tags = listing.tags
    const llrating = listing.llRating
    const comments = listing.comments
    const image_paths = listing.image_paths
    const creator_name = listing.creator_name ?? listing.creatorName ?? listing.poster_name ?? listing.name ?? null;
    const rawAvatar = listing.creator_avatar ?? listing.avatar_path ?? null;

    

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
                        minLength: { value: 3, message: "Title must be at least 3 characters" },
                        maxLength: { value: 100, message: "Title cannot exceed 100 characters" },
                    })}
                    placeholder="Title"
                    aria-invalid={!!errors.title}
                />
                {errors.title && <p className={styles.fieldError}>{errors.title.message}</p>}
            </div>

            <div className={styles.inputGroup}>
                <label htmlFor="rent">Rent</label>
                <input
                    type="number"
                    id="rent"
                    {...register("rent", {
                        required: "Rent is required",
                        min: { value: 1, message: "Rent must be at least $1" },
                        ...nonNegativeRule,
                    })}
                    onKeyDown={preventInvalidNumericInput}
                    onInput={(e) => {
                        if (e.target.value < 0) e.target.value = 0;
                    }}
                    placeholder="$/month"
                    aria-invalid={!!errors.rent}
                />
                {errors.rent && <p className={styles.fieldError}>{errors.rent.message}</p>}
            </div>

            <div className={styles.inputGroup}>
                <label htmlFor="address1">Address</label>
                <input
                    id="address1"
                    {...register("addressLine1", {
                        required: "Street Address is required",
                        maxLength: { value: 100, message: "Address cannot exceed 100 characters" },
                    })}
                    placeholder="Street Address"
                    aria-invalid={!!errors.addressLine1}
                />
                <input
                    id="address2"
                    {...register("addressLine2", {
                        maxLength: { value: 100, message: "Address cannot exceed 100 characters" },
                    })}
                    placeholder="Apt/Suite"
                    aria-invalid={!!errors.addressLine2}
                />
                {errors.addressLine1 && (
                    <p className={styles.fieldError}>{errors.addressLine1.message}</p>
                )}
                {errors.addressLine2 && (
                    <p className={styles.fieldError}>{errors.addressLine2.message}</p>
                )}
            </div>
            
            
            <div className={styles.inputGroup}>
                <label htmlFor="existing">Existing Photos</label>
                {existingImages.length > 0 && (
                    <ul className={styles.fileList}  id="existing">
                        {existingImages.map((url, idx) => (
                        <li key={idx} className={styles.fileItem}>
                            <span>{url.split("/").pop()}</span>

                            <button
                                type="button"
                                className={styles.removeButton}
                                onClick={() => handleDeleteExisting(url)}
                                >
                                Remove
                            </button>
                        </li>
                        ))}
                    </ul>
                )}
                <label htmlFor="images">Upload Photo</label>
                <input
                    type="file"
                    id="images"
                    accept=".jpg,.jpeg,.png"
                    multiple
                    onChange={handleFileChange}
                />

                {selectedImages.length > 0 && (
                    <ul className={styles.fileList}>
                        {selectedImages.map((file, idx) => (
                            <li key={idx} className={styles.fileItem}>
                                <span>{file.name}</span>
                                <button
                                    type="button"
                                    className={styles.removeButton}
                                    onClick={() =>
                                        setSelectedImages((prev) => prev.filter((_, i) => i !== idx))
                                    }
                                >
                                    Remove
                                </button>
                            </li>
                        ))}
                    </ul>
                )}

                {errors.images && <p className={styles.fieldError}>{errors.images.message}</p>}
            </div>


            <div className={`${styles.inputGroup} ${styles.utilitiesGroup}`}>
                <label>Utilities/Amenities Included</label>
                <div>
                    <div>
                        <input type="checkbox" id="water" value="water" {...register("utils")} />
                        <label htmlFor="water" className={styles.checkboxLabel}>
                            Water
                        </label>
                    </div>

                    <div>
                        <input
                            type="checkbox"
                            id="parking"
                            value="parking"
                            {...register("utils")}
                        />
                        <label htmlFor="parking" className={styles.checkboxLabel}>
                            Parking
                        </label>
                    </div>

                    <div>
                        <input
                            type="checkbox"
                            id="electricity"
                            value="electricity"
                            {...register("utils")}
                        />
                        <label htmlFor="electricity" className={styles.checkboxLabel}>
                            Electricity
                        </label>
                    </div>

                    <div>
                        <input type="checkbox" id="gas" value="gas" {...register("utils")} />
                        <label htmlFor="gas" className={styles.checkboxLabel}>
                            Gas
                        </label>
                    </div>

                    <div>
                        <input
                            type="checkbox"
                            id="laundry"
                            value="laundry"
                            {...register("utils")}
                        />
                        <label htmlFor="laundry" className={styles.checkboxLabel}>
                            Laundry
                        </label>
                    </div>

                    <div>
                        <input type="checkbox" id="trash" value="trash" {...register("utils")} />
                        <label htmlFor="trash" className={styles.checkboxLabel}>
                            Trash Collection
                        </label>
                    </div>
                </div>
            </div>

            <div className={styles.inputGroup}>
                <label htmlFor="bedrooms"># Bedrooms</label>
                <input
                    type="number"
                    id="bedrooms"
                    {...register("bed", {
                        required: "# Bedrooms is required",
                        min: { value: 1, message: "# Bedrooms must be at least 1" },
                        ...nonNegativeRule,
                    })}
                    onKeyDown={preventInvalidNumericInput}
                    onInput={(e) => {
                        if (e.target.value < 0) e.target.value = 0;
                    }}
                    placeholder="# Bedrooms"
                    aria-invalid={!!errors.bedrooms}
                />

                {errors.bedrooms && (
                    <p className={styles.fieldError}>{errors.bedrooms.message}</p>
                )}
            </div>

            <div className={styles.inputGroup}>
                <label htmlFor="bathrooms"># Bathrooms</label>
                <input
                    type="number"
                    id="bathrooms"
                    {...register("bath", {
                        required: "# Bathrooms is required",
                        min: { value: 1, message: "# Bathrooms must be at least 1" },
                        ...nonNegativeRule,
                    })}
                    onKeyDown={preventInvalidNumericInput}
                    onInput={(e) => {
                        if (e.target.value < 0) e.target.value = 0;
                    }}
                    placeholder="# Bathrooms"
                    aria-invalid={!!errors.bathrooms}
                />
                {errors.bathrooms && (
                    <p className={styles.fieldError}>{errors.bathrooms.message}</p>
                )}
            </div>

            <div className={styles.inputGroup}>
                <label htmlFor="square_foot">Size (sqft)</label>
                <input
                    type="number"
                    id="square_foot"
                    {...register("sqFT", {
                        required: "Size is required",
                        min: { value: 1, message: "Size must be at least 1 sqft" },
                        ...nonNegativeRule,
                    })}
                    onKeyDown={preventInvalidNumericInput}
                    onInput={(e) => {
                        if (e.target.value < 0) e.target.value = 0;
                    }}
                    placeholder="Size in sqft"
                    aria-invalid={!!errors.square_foot}
                />
                {errors.square_foot && (
                    <p className={styles.fieldError}>{errors.square_foot.message}</p>
                )}
            </div>

            <div className={`${styles.inputGroup} ${styles.fullWidth}`}>
                <label htmlFor="description">Description</label>
                <textarea
                    id="description"
                    {...register("description", {
                        required: "Description is required",
                        maxLength: { value: 1000, message: "Description cannot exceed 1000 characters" },
                    })}
                    placeholder="Describe the neighborhood, commute, roommates, utilities, etc."
                    aria-invalid={!!errors.description}
                />
                {errors.description && (
                    <p className={styles.fieldError}>{errors.description.message}</p>
                )}
            </div>

            <div className={`${styles.inputGroup} ${styles.fullWidth}`}>
                <TagsInput control={control} name="tags" label="Tags (e.g., vegetarian, dog, cat)" />
            </div>

            <div className={`${styles.inputGroup} ${styles.fullWidth}`}>
                <Controller
                    name="roommates"
                    control={control}
                    render={({ field }) => (
                        <RoommateSelector value={field.value || []} onChange={field.onChange} />
                    )}
                />
            </div>
            
                <div className={styles.inputGroup}>
                <Controller
                    name="llRating"
                    control={control}
                    rules={{
                        required: "Landlord rating is required",
                        validate: (v) => v > 0 || "Landlord rating is required",
                    }}
                    render={({ field }) => (
                        <div>
                            <label>Landlord Rating</label>
                            <br />
                            <Rating
                                emptySymbol={<span style={{ fontSize: "2rem", color: "#ccc" }}>☆</span>}
                                fullSymbol={<span style={{ fontSize: "2rem", color: "#EC221F" }}>★</span>}
                                initialRating={field.value}
                                onClick={(rate) => field.onChange(rate)}
                            />
                            {errors.landlord_rating && (
                                <p className={styles.fieldError}>{errors.landlord_rating.message}</p>
                            )}
                        </div>
                    )}
                />

                <div className={styles.comments}>
                    <label htmlFor="comments">Comments</label>
                    <textarea
                        id="comments"
                        {...register("comments", {
                            maxLength: { value: 500, message: "Comments cannot exceed 500 characters" },
                        })}
                        placeholder="Landlord comments"
                        aria-invalid={!!errors.comments}
                    />
                    {errors.comments && (
                        <p className={styles.fieldError}>{errors.comments.message}</p>
                    )}
                </div>
            </div>

            {flash.text && (
                <div
                    className={flash.type === "success" ? styles.alertSuccess : styles.alertError}
                    role="status"
                    aria-live="polite"
                >
                    {flash.text}
                </div>
            )}

            <div className={styles.formActions}>
                <button type="submit">Submit</button>
            </div>

        </form>
    );
}