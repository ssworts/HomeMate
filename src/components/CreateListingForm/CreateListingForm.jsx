import React from "react";
import { useForm, Controller } from 'react-hook-form';
import TagsInput from "../TagsInput/TagsInput";
import Rating from "react-rating";
import styles from "./CreateListingForm.module.css";


export default function CreateListingPage() {
    const {register, 
        handleSubmit,
        formState: { errors },
        control
    } = useForm({
  defaultValues: { landlordRating: 0 }
});

    function onSubmit(data) {
        const formData = new FormData();

        // Loop through everything in `data`
        for (const key in data) {
            if (key === "photo") {
            // handle file(s)
            if (data.photo && data.photo.length > 0) {
                formData.append("photo", data.photo[0]); // single file
                //log for testing
                console.log(`Photo selected: ${data.photo[0].name} (${data.photo[0].type}, ${data.photo[0].size} bytes)`);
            }
            } else if (Array.isArray(data[key])) {
            // stringify array for backend
            formData.append(key, JSON.stringify(data[key]));
            } else {
            // simple string/number
            formData.append(key, data[key]);
            }
        }
        console.log(data); //log all other submitted fields for testing

        // fetch("/api/listings", {
        //     method: "POST",
        //     body: formData,
        // })
        //     .then((res) => res.json())
        //     .then((result) => console.log("Success:", result))
        //     .catch((err) => console.error("Error:", err));
        // };
    }

    return (
        <div>
            <form onSubmit={handleSubmit(onSubmit)}>
                <div>
                <label htmlFor="title">Title</label>
                <input id="title" 
                    {...register("title", 
                        {required: "Title is required",
                        minLength: { value: 3, message: "Title must be at least 3 characters" },
                        maxLength: { value: 100, message: "Title cannot exceed 100 characters" }})} 
                    placeholder="Title" />
                {errors.title && <p>{errors.title.message}</p>}
                </div>

                <div>
                <label htmlFor="rent">Rent</label>
                <input type="number" id="rent" 
                    {...register("rent", { 
                        required: "Rent is required", 
                        min: { value: 1, message: "Rent must be at least $1" }})} 
                    placeholder="$/month" />
                {errors.rent && <p>{errors.rent.message}</p>}
                </div>

                <div>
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

                <label htmlFor="photo">Upload Photo</label>
                <input type="file" id="photo" accept=".jpg,.jpeg,.png" {...register("photo")}/>
                
                <div>
                <label>Utilities</label>
                <div>
                    <input type="checkbox" id="water" value="water" {...register("utilities")}/>
                    <label htmlFor="water" className={styles.checkboxLabel}>Water</label>
                </div>

                <div>
                    <input type="checkbox" id="sewer" value="sewer" {...register("utilities")}/>
                    <label htmlFor="sewer" className={styles.checkboxLabel}>Sewer</label>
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
                    <input type="checkbox" id="wifi" value="wifi" {...register("utilities")}/>
                    <label htmlFor="wifi" className={styles.checkboxLabel}>Wi-Fi</label>
                </div>

                <div>
                    <input type="checkbox" id="trash" value="trash" {...register("utilities")}/>
                    <label htmlFor="trash" className={styles.checkboxLabel}>Trash Collection</label>
                </div>
                </div>


                <div>
                <label htmlFor="bedrooms"># Bedrooms</label>
                <input type="number" id="bedrooms" 
                    {...register("bedrooms", { 
                        required: "# Bedrooms is required", 
                        min: { value: 1, message: "# Bedrooms must be at least 1" }})} 
                    placeholder="# Bedrooms" />
                {errors.bedrooms && <p>{errors.bedrooms.message}</p>}
                </div>

                <div>
                <label htmlFor="bathrooms"># Bathrooms</label>
                <input type="number" id="bathrooms" 
                    {...register("bathrooms", { 
                        required: "# BRs is required", 
                        min: { value: 1, message: "# BRs must be at least 1" }})} 
                    placeholder="# Bathrooms" />
                {errors.bathrooms && <p>{errors.bathrooms.message}</p>}
                </div>

                <div>
                <label htmlFor="size">Size (sqft)</label>
                <input type="number" id="size" 
                    {...register("size", { 
                        required: "Size is required", 
                        min: { value: 1, message: "Size must be at least 1 sqft" }})} 
                    placeholder="Size in sqft" />
                {errors.size && <p>{errors.size.message}</p>}
                </div>

                <div>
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

                <TagsInput control={control} name="tags" label="Tags (e.g., vegetarian, dog, cat)" />
                <br />
                <TagsInput control={control} name="roommates" label="Current Roommates" />
                <br />

                <Controller
                    name="landlordRating"
                    control={control}
                    render={({ field }) => (
                    <div>
                        <label>Landlord Rating</label>
                        <Rating
                        emptySymbol={<span style={{ fontSize: '2rem', color: '#ccc' }}>☆</span>}
                        fullSymbol={<span style={{ fontSize: '2rem', color: '#f5b50a' }}>★</span>}
                        initialRating={field.value}
                        onClick={(rate) => field.onChange(rate)}
                        />
                    </div>
                    )}
                />

                <div>
                <label htmlFor="comments">Comments</label>
                <textarea
                    id="comments"
                    {...register("comments", {maxLength: { value: 500, message: "Comments cannot exceed 500 characters" }})}
                    placeholder="Landlord comments"
                />
                {errors.comments && <p>{errors.comments.message}</p>}
                </div>

                <button type="submit">Submit</button>
            </form>
        </div>
    )
}