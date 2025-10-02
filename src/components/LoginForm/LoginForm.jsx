import React, { useState } from "react";
import SubmitButton from "../SubmitButton/SubmitButton";
import styles from "./LoginForm.module.css";
import { useNavigate } from "react-router-dom"; 

export default function LoginForm() {
    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });
    const [showError, setShowError] = useState(false);

    const navigate = useNavigate();  

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
        setShowError(false);  // clear error when typing again
    };

    async function handleSubmit(event) {
        //handle submitted data here (api call, redirect, etc)
        console.log("Form submitted with values: ", formData);
        event.preventDefault();

        try {
            const response = await fetch("https://aptitude.cse.buffalo.edu/CSE442/2025-Fall/cse-442d/backend/login.php", {
                method: "POST",
                credentials: "include",   // <-- required for cookies
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData)
            });

            const data = await response.json(); // parse backend JSON
            localStorage.setItem("authToken", data.token); //save token to localstorage

            if (data.success) {
                // ✅ login ok
                console.log("login successful")
                navigate("/home");
            } else {
                // ❌ login failed
                setShowError(true);
            }
        } catch (err) {
            console.error("Error:", err);
            alert("Something went wrong. Please try again.");
        }
}

    return (
        <div className={styles.component}>
            <h2>Log In</h2>
            <form id="login" className={styles.login} onSubmit={handleSubmit}>
                <div className={styles.field}>
                    <label htmlFor="email">Email:</label><br/>
                    <span className={styles.emailIcon} aria-hidden="true"></span>
                    <input type="email" id="email" className={styles.emailinput} 
                        value={formData.email} onChange={handleChange} name="email" 
                        placeholder="ex@example.com" autocomplete="email" required
                        pattern="^[^@\s]+@[^@\s]+\.(com|edu)$"/>
                </div>
                <div className={styles.field}>
                    <label htmlFor="pw">Password:</label><br/>
                    <span class={styles.lockIcon} aria-hidden="true"></span>
                    <input type="password" id="pw" className={styles.pwinput} 
                        value={formData.password} onChange={handleChange} 
                        autocomplete="current-password" name="password" required/>    
                </div>            
            </form>
            {/* separated button into sep component for styling and reuse */}
            <SubmitButton className={styles.submit} form="login">Log In</SubmitButton>
            {showError && (
                <p className={styles.error}>Invalid email or password</p>
            )}
        </div>
    )
}