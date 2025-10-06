import React from "react";
import styles from "./CreateListingPage.module.css"
import CreateListingForm from "../../components/CreateListingForm/CreateListingForm";
import NavBar from "../../components/NavBar/NavBar";

export default function CreateListingPage() {
    return (
        <div>
        <NavBar/>
        <CreateListingForm/>
        </div>
    )
}