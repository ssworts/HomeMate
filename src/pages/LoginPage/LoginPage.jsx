import React from "react";
import LoginForm from "../../components/LoginForm/LoginForm";

export default function LoginPage() {
    return (
        <>
            <div>
                <h1>Welcome to</h1> 
                <h1>HomeMate</h1>
            </div>
            {/* create this component: */}
            <LoginForm/> 
            {/* links that redirect to other pages */}
            <p>Forgot your password?</p>
            <p>Already have an account? Sign up</p>
        </>
    )
}