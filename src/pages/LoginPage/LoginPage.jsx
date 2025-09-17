import React from "react";
import LoginForm from "../../components/LoginForm/LoginForm";
import { Link } from "react-router-dom";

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
            <Link to="/forgot">Forgot your password?</Link> <br/>
            <Link to="/register">Already have an account? Sign up</Link>
        </>
    )
}