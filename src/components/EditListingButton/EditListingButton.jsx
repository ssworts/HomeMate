import React from "react";
import styles from "./EditListingButton.module.css";
import { useNavigate } from 'react-router-dom';

export default function EditListingButton({postId}) {
    const navigate = useNavigate(); //this must be outside of function handleClick!!

    function handleClick() {
        navigate(`/edit-listing/${postId}`); //dynamic route (w post id prop)
    }

    return (
        <button onClick={handleClick} className={styles.editButton}>
            Edit Listing
        </button>
    )
}