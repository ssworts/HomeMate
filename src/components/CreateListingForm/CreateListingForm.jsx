import React from "react";
import { useForm} from 'react-hook-form';

export default function CreateListingPage() {
    const {register, 
        handleSubmit,
        formState: { errors }
    } = useForm()

    function onSubmit(data) {
        console.log(data);
    }

    return (
        <div>
            <form onSubmit={handleSubmit(onSubmit)}>
                <div>
                <label htmlFor="title">Title</label>
                <input id="title" {...register("title")} placeholder="Title" />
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
                <input id="address1" {...register("address-line1")} placeholder="Street Address" />
                <input id="address2" {...register("address-line2")} placeholder="Apt/Suite" />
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
                    {...register("description")}
                    placeholder="Describe the neighborhood, commute, roommates, utilities, etc."
                />
                </div>

                <div>
                <label htmlFor="comments">Comments</label>
                <textarea
                    id="comments"
                    {...register("comments")}
                    placeholder="Landlord comments"
                />
                </div>
                <button type="submit">Submit</button>
            </form>
        </div>
    )
}