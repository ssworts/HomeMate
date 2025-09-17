import React from "react";
import LoginForm from "../../components/LoginForm/LoginForm";
import { Link } from "react-router-dom";
import styles from "./LoginPage.module.css"

export default function LoginPage() {
    return (
        <div className={styles.component}>
            <div className={styles.inner}>
                <div className={styles.headerL}>
                    <h1 className={styles.topText}>Welcome to</h1> 
                    <h1 className={styles.bottomText}>HomeMate</h1>
                </div>
                <div className={styles.formBlockR}>
                    <div>
                    <h2>Log In</h2>
                    <LoginForm/> 
                    </div>
                    {/* links that redirect to other pages */}
                    <Link to="/forgot" className={styles.forgot}>Forgot your password?</Link>
                    <Link to="/register" className={styles.signup}>Already have an account? Sign up</Link>
                </div>
            </div>
        </div>
    )
}