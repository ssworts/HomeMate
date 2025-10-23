import React from "react";
import { useForm, Controller } from 'react-hook-form';
import TagsInput from "../TagsInput/TagsInput";
import Rating from "react-rating";
import styles from "./CreateListingForm.module.css";
import { useNavigate } from "react-router-dom";
import { BASE_URL } from "../../App";
import RoommateSelector from "../RoommateSelector/RoommateSelector";




export default function CreateListingPage() {
    const {register, 
        handleSubmit,
        formState: { errors },
        control
    } = useForm({
  defaultValues: { landlord_rating: 0 }
});

    const navigate = useNavigate();

    function onSubmit(data) {
        const formData = new FormData();
        const address = data.addressLine1 + (data.addressLine2 ? " " + data.addressLine2 : "");
        formData.append("address", address);

        for (const key in data) {
            // skip address subfields, they’re combined separately
            if (key === "addressLine1" || key === "addressLine2") continue;

            if (key === "images") {
                // multiple photos
                if (data.images && data.images.length > 0) {
                    Array.from(data.images).forEach((file) => {
                        formData.append("images[]", file);
                        console.log(`Photo selected: ${file.name}`);
                    });
                }

            } else if (key === "roommates") {
                // serialize [{id,name}, ...] → "Name|ID"
                if (Array.isArray(data.roommates)) {
                    data.roommates.forEach((r) => {
                        if (r && typeof r === "object" && "id" in r) {
                            formData.append("roommates[]", `${r.name}|${r.id}`);
                        } else if (typeof r === "string") {
                            formData.append("roommates[]", r.trim());
                        }
                    });
                }

            } else if (key === "utilities" || key === "tags") {
                // arrays of simple strings
                if (Array.isArray(data[key])) {
                    data[key].forEach((val) => {
                        formData.append(`${key}[]`, val);
                    });
                }

            } else {
                // normal scalar fields
                formData.append(key, data[key]);
            }
        }


        console.log("Form data object:", data);

    fetch(`${BASE_URL}backend/create_listing.php`, {
            method: "POST",
            body: formData,
        })
        .then((res) => res.text()) // backend is echoing JSON or text
        .then((result) => {
        console.log("Success:", result);
        navigate("/home"); // redirect home after submission successful
        })
        .catch((err) => console.error("Error submitting form:", err));
    }

    

    return (
        <form onSubmit={handleSubmit(onSubmit)} className={styles.component}>
            <div className={styles.inputGroup}>
                <label htmlFor="title">Title</label>
                <input id="title" 
                    {...register("title", 
                        {required: "Title is required",
                        minLength: { value: 3, message: "Title must be at least 3 characters" },
                        maxLength: { value: 100, message: "Title cannot exceed 100 characters" }})} 
                    placeholder="Title" />
                {errors.title && <p>{errors.title.message}</p>}
            </div>

            <div className={styles.inputGroup}>
                <label htmlFor="rent">Rent</label>
                <input type="number" id="rent" 
                    {...register("rent", { 
                        required: "Rent is required", 
                        min: { value: 1, message: "Rent must be at least $1" }})} 
                    placeholder="$/month" />
                {errors.rent && <p>{errors.rent.message}</p>}
            </div>

            <div className={styles.inputGroup}>
                <label htmlFor="address1">Address</label>
                <input id="address1" 
                    {...register("addressLine1", 
                        {required: "Street Address is required", 
                        maxLength: { value: 100, message: "Address cannot exceed 100 characters" }
                        })} 
                    placeholder="Street Address" />
                <input id="address2" 
                    {...register("addressLine2", 
                        {maxLength: { value: 100, message: "Address cannot exceed 100 characters" }})} 
                    placeholder="Apt/Suite" />
                {errors.addressLine1 && <p>{errors.addressLine1.message}</p>}
                {errors.addressLine2 && <p>{errors.addressLine2.message}</p>}
            </div>
            
            <div className={styles.inputGroup}>
                <label htmlFor="images">Upload Photo</label>
                <input type="file" id="images" accept=".jpg,.jpeg,.png" multiple 
                {...register("images", {
                required: "At least one photo is required",
                })}/>
                {errors.images && <p>{errors.images.message}</p>}
            </div>
            
            <div className={`${styles.inputGroup} ${styles.utilitiesGroup}`}>
                <label>Utilities/Amenities Included</label>
                <div>
                <div>
                    <input type="checkbox" id="water" value="water" {...register("utilities")}/>
                    <label htmlFor="water" className={styles.checkboxLabel}>Water</label>
                </div>

                <div>
                    <input type="checkbox" id="parking" value="parking" {...register("utilities")}/>
                    <label htmlFor="parking" className={styles.checkboxLabel}>Parking</label>
                </div>

                <div>
                    <input type="checkbox" id="electricity" value="electricity" {...register("utilities")}/>
                    <label htmlFor="electricity" className={styles.checkboxLabel}>Electricity</label>
                </div>

                <div>
                    <input type="checkbox" id="gas" value="gas" {...register("utilities")}/>
                    <label htmlFor="gas" className={styles.checkboxLabel}>Gas</label>
                </div>

                <div>
                    <input type="checkbox" id="laundry" value="laundry" {...register("utilities")}/>
                    <label htmlFor="laundry" className={styles.checkboxLabel}>Laundry</label>
                </div>

                <div>
                    <input type="checkbox" id="trash" value="trash" {...register("utilities")}/>
                    <label htmlFor="trash" className={styles.checkboxLabel}>Trash Collection</label>
                </div>
                </div>
            </div>


            <div className={styles.inputGroup}>
                <label htmlFor="bedrooms"># Bedrooms</label>
                <input type="number" id="bedrooms" 
                    {...register("bedrooms", { 
                        required: "# Bedrooms is required", 
                        min: { value: 1, message: "# Bedrooms must be at least 1" }})} 
                    placeholder="# Bedrooms" />
                {errors.bedrooms && <p>{errors.bedrooms.message}</p>}
            </div>

            <div className={styles.inputGroup}>
                <label htmlFor="bathrooms"># Bathrooms</label>
                <input type="number" id="bathrooms" 
                    {...register("bathrooms", { 
                        required: "# BRs is required", 
                        min: { value: 1, message: "# BRs must be at least 1" }})} 
                    placeholder="# Bathrooms" />
                {errors.bathrooms && <p>{errors.bathrooms.message}</p>}
            </div>

            <div className={styles.inputGroup}>
                <label htmlFor="square_foot">Size (sqft)</label>
                <input type="number" id="square_foot" 
                    {...register("square_foot", { 
                        required: "Size is required", 
                        min: { value: 1, message: "Size must be at least 1 sqft" }})} 
                    placeholder="Size in sqft" />
                {errors.square_foot && <p>{errors.square_foot.message}</p>}
            </div>

            <div className={`${styles.inputGroup} ${styles.fullWidth}`}>
                <label htmlFor="description">Description</label>
                <textarea
                    id="description"
                    {...register("description", 
                        {required: "Description is required",
                        maxLength: { value: 1000, message: "Description cannot exceed 1000 characters" }
                        })}
                    placeholder="Describe the neighborhood, commute, roommates, utilities, etc."
                />
                {errors.description && <p>{errors.description.message}</p>}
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
                name="landlord_rating"
                control={control}
                render={({ field }) => (
                <div>
                    <label>Landlord Rating</label><br/>
                    <Rating
                    emptySymbol={<span style={{ fontSize: '2rem', color: '#ccc' }}>☆</span>}
                    fullSymbol={<span style={{ fontSize: '2rem', color: '#EC221F' }}>★</span>}
                    initialRating={field.value}
                    onClick={(rate) => field.onChange(rate)}
                    />
                </div>
                )}
            />
            <div className={styles.comments}>
                <label htmlFor="comments">Comments</label>
                <textarea
                    id="comments"
                    {...register("comments", {maxLength: { value: 500, message: "Comments cannot exceed 500 characters" }})}
                    placeholder="Landlord comments"
                />
                {errors.comments && <p>{errors.comments.message}</p>}
            </div>
            </div>
            
            <div className={styles.formActions}>
                <button type="submit">Submit</button>
            </div>
        </form>
    )
}