import React, { useState } from "react";
import SubmitButton from "../SubmitButton/SubmitButton";
import styles from "./LoginForm.module.css";
import { useNavigate } from "react-router-dom"; 

export default function LoginForm() {
    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const navigate = useNavigate();  

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    function handleSubmit(event) {
        event.preventDefault();
        //handle submitted data here (api call, wtv)
        console.log("Form submitted with values: ", formData);
        fetch("https://aptitude.cse.buffalo.edu/CSE442/2025-Fall/cse-442d/jen/login.php", 
            { method: "POST", body: JSON.stringify(formData), 
                headers: { "Content-Type": "application/json" } })
        //navigate("/home") - ONLY IF CREDENTIALS MATCH - extra check here
    }

    return (
        <div className={styles.component}>
            <h2>Log In</h2>
            <form id="login" className={styles.login} onSubmit={handleSubmit}>
                <div className={styles.field}>
                    <label htmlFor="email">Email:</label><br/>
                    <input type="email" id="email" className={styles.emailinput} 
                        value={formData.email} onChange={handleChange} name="email" 
                        placeholder="ex@example.com" autocomplete="email" required
                        pattern="^[^@\s]+@[^@\s]+\.(com|edu)$"/>
                </div>
                <div className={styles.field}>
                    <label htmlFor="pw">Password:</label><br/>
                    <input type="password" id="pw" className={styles.pwinput} 
                        value={formData.password} onChange={handleChange} 
                        autocomplete="current-password" name="password" required/>    
                </div>            
            </form>
            {/* separated button into sep component for styling and reuse */}
            <SubmitButton className={styles.submit} form="login">Log In</SubmitButton>
        </div>
    )
}