import React from "react";
import SubmitButton from "../SubmitButton/SubmitButton";
import styles from "./LoginForm.module.css";

export default function LoginForm() {
    function handleSubmit(event) {
        event.preventDefault();
        //handle submitted data here (api call, wtv)
        console.log("Form submitted!");
        alert("You logged in!");
    }

    return (
        <div className={styles.component}>
            <h2>Log In</h2>
            <form id="login" className={styles.login} onSubmit={handleSubmit}>
                <div className={styles.field}>
                    <label for="email">Email:</label><br/>
                    <input type="email" id="email" name="email" placeholder="ex@example.com" required/>
                </div>
                <div className={styles.field}>
                    <label for="pw">Password:</label><br/>
                    <input type="password" id="pw" name="pw" required/>    
                </div>            
            </form>
            {/* separated button into sep component for styling and reuse */}
            <SubmitButton className={styles.submit} form="login">Log In</SubmitButton>
        </div>
    )
}