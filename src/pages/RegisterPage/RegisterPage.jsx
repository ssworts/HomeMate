import React from "react";
import { useRef } from 'react';
import { useState } from "react";
import { useNavigate } from 'react-router-dom';

import logo from "../../assets/RegisterAssets/Logo.png";
import emailImage from "../../assets/RegisterAssets/email.png";
import lock from "../../assets/RegisterAssets/lock.png";
import user from "../../assets/RegisterAssets/user.png";
import styles from './RegisterPage.module.css';
import homeLogo from "../../assets/RegisterAssets/Home.png"
import homeMateText from "../../assets/RegisterAssets/Welcome to HomeMate.png"



// Simple Popup component for displaying errors
const Popup = ({ message, onClose }) => {
    return (
        <div className={styles.popupOverlay}>
            <div className={styles.popupContent}>
                <h3 className={styles.popupHeader}>Validation Error</h3>
                <p className={styles.popupMessage}>{message}</p>
                <button className={styles.popupButton} onClick={onClose}>Close</button>
            </div>
        </div>
    );
};

export default function RegisterPage() {

    const navigate = useNavigate();

    const [msg, setMsg] = useState({ type: "", text: "" });

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [showPopup, setShowPopup] = useState(false);
    const [errMessage, setErrMessage] = useState('');

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const validateForm = () => {
        const { name, email, password, confirmPassword } = formData;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!name.trim()) {
            //setErrMessage('Full Name is required.');
            setMsg({ type: "error", text: "Full Name is required" });
            return false;
        }

        if (!emailRegex.test(email)) {
           // setErrMessage('Please enter a valid email address.');
             setMsg({ type: "error", text: "Please enter a valid email address." });
            
            return false;
        }

        if (password.length < 6) {
            //setErrMessage('Password must be at least 6 characters long.');
            setMsg({ type: "error", text: "Password must be at least 6 characters long" });
            return false;
        }

        //confirm that password has at least 1 special character
        const specialCharsRegex = /[^a-zA-Z0-9\s]/;
        if (!specialCharsRegex.test(password)) 
            {
                setMsg({ type: "error", text: "Password must contain at least 1 special character" });
                return false; // Special character found
            } 
            
            const capitalLetterRegex = /[A-Z]/;
             if (!capitalLetterRegex.test(password)) 
            {
                setMsg({ type: "error", text: "Password must contain at least 1 captial letter" });
                return false; // Special character found
            } 



        if (password !== confirmPassword) {
            //setErrMessage('Passwords do not match.');
             setMsg({ type: "error", text: "Passwords do not match" });
             
            return false;
        }

        return true;
    };

    //Submitting function
const handleSubmit = async (e) => {
    e.preventDefault();

    if (validateForm()) {
        // Create a new FormData object
        const formDataToSend = new FormData();
        
        // Append form data from state
        formDataToSend.append('name', formData.name);
        formDataToSend.append('email', formData.email);
        formDataToSend.append('password', formData.password);
        formDataToSend.append('passC', formData.confirmPassword); // Match the 'name' attribute in your original HTML form

        try {
            //TODO: When adding to cattle switch link to https://cattle.cse.buffalo.edu/CSE442/2025-Fall/cse-442d/backend/register.php
            const response = await fetch("https://aptitude.cse.buffalo.edu/CSE442/2025-Fall/cse-442d/backend/register.php", {
                method: "POST",
                // IMPORTANT: Do NOT set the 'Content-Type' header.
                // The browser will automatically set it to 'application/x-www-form-urlencoded'
                // and define the boundary for the FormData object.
                body: formDataToSend,
            });

            // Handle the response from the server
            const result = await response.json();
            
            if (response.ok) {
                let respMessage = result.message;

                if(respMessage === "email already registered")
                    {
                        //alert(respMessage);
                         setMsg({ type: "error", text: "That email is already registered" });
                        
                    }
                else
                    {
                        navigate("/login");
                    }
                
                //If alert is not the email already regsitered, then just
                //redirect here to login
                
              //Should probably change this to an alert  
            } else {
                //setErrMessage(result.message);
                //setShowPopup(true);
                setMsg({ type: "error", text: result.message});
            }
        } catch (error) {
            console.error("Error submitting form:");
            //setErrMessage("An unexpected error occurred. Please try again later.");
            //setShowPopup(true);
            setMsg({ type: "error", text: "An unexpected error occurred. Please try again later" });
            
        }
    } else {
        //setShowPopup(true);
    }
};
    return (
        <>
            <head>
                <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0"></meta>
            </head>
            <div className={styles.flexContainer}>
                <div className={styles.houseImage}>
                    <img src={logo} alt="" className={styles.Logo}></img>
                </div>
                <div className={styles.rect}>
                    <div className={styles.mobileLogo}>
                        
                    </div>
                    <form className={styles.formContent} onSubmit={handleSubmit}>
                        <img className={styles.mobileLogo} src={homeMateText}></img>
                        <h2 className={styles.signUp}>Sign Up</h2>
                        <div className={styles.inputRect}>
                            <img src={user} className={styles.icon}></img>
                            <input className={styles.textBoxes} type="text" placeholder="Full Name" name="name" value={formData.name} onChange={handleChange} required></input>
                        </div>
                        <br></br>
                        <div className={styles.inputRect}>
                            <img src={emailImage} className={styles.icon}></img>
                            <input className={styles.textBoxes} type="text" placeholder="Email" name="email" value={formData.email} onChange={handleChange} required></input>
                        </div>
                        <br></br>
                        <div className={styles.inputRect}>
                            <img src={lock} className={styles.icon}></img>
                            <input className={styles.textBoxes} type="password" placeholder="Password" name="password" value={formData.password} onChange={handleChange} required></input>
                        </div>
                        <br></br>
                        <div className={styles.inputRect}>
                            <img src={lock} className={styles.icon}></img>
                            <input className={styles.textBoxes} type="password" placeholder="Confirm Password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} required></input>
                        </div>
                        <br></br>
                        <input className={styles.submit} type="submit" value="Sign Up"></input>
                        <p>Already have an account?</p>
                        <br></br>
                        <br></br>
                        
                        <a className={styles.login} href="/CSE442/2025-Fall/cse-442d/#/login">Log In</a>
                        <br></br>
                        <br></br>

                        {msg.text && (
            <div
              className={
                msg.type === "success" ? styles.alertSuccess : styles.alertError
              }
              role="status"
            >
              <p>{msg.text}</p>
            </div>
          )}
        


                    </form>
                </div>
            </div>
            
        </>
    );
}

