import { React, useState, useEffect } from "react";
import { useParams } from 'react-router-dom';
// import styles from "./HomePage.module.css";
// import NavBar from "../../components/NavBar/NavBar";

export default function HouseListingGeneric() {
    //ok but how does it know when i click the card get this id and put it in the route - ask aaron?
    //maybe has to do with homepage on click?
    const { id } = useParams(); //takes out from dynamic route

    const [listing, setListing] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    //fetch data for post with that id from backend w useEffect
    useEffect(() => {
        const fetchPost = async () => {
            setLoading(true);
            setError(null);
            try {
                const response = await fetch(`https://aptitude.cse.buffalo.edu/CSE442/2025-Fall/cse-442d/backend/view_listing.php?id=${id}`);
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const data = await response.json();
                setListing(data); //populate the listing data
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

    if (loading) return <div>Loading...</div>;
    if (error) return <div>Error: {error.message}</div>;
    if (!listing) return <div>No listing found</div>;

    //normal, correct state
    return (
        <div>
            {listing.post_id}
            {listing.title}
            {listing.creator}
            {listing.rent}
            {listing.addr}
            {listing.utils}
            {listing.bed}
            {listing.bath}
            {listing.sqFT}
            {listing.description}
            {listing.tags}
            {listing.roommates}
            {listing.llRating}
            {listing.comments}
            {listing.image_paths}
        </div>
    )
}