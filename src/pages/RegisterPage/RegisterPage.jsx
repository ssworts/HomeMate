import React from "react";
import LoginForm from "../../components/LoginForm/LoginForm";
import { Link } from "react-router-dom";
import styles2 from "./RegisterPage.module.css";
import styles from "./RegisterPage2.module.css"
import logo2 from '../../assets/house-icon-red.png';


import { useState } from "react";
import { useNavigate } from 'react-router-dom';
import logo from "../../assets/RegisterAssets/Logo.png";
import emailImage from "../../assets/RegisterAssets/email.png";
import lock from "../../assets/RegisterAssets/lock.png";
import user from "../../assets/RegisterAssets/user.png";
import homeLogo from "../../assets/RegisterAssets/Home.png"
import homeMateText from "../../assets/RegisterAssets/Welcome to HomeMate.png"
import {BASE_URL} from "../../App";


export default function LoginPage() {





    const navigate = useNavigate();

    const [msg, setMsg] = useState({ type: "", text: "" });

    const [formData, setFormData] = useState({
        name: '',
        username: '',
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

        if (!formData.username.trim()) {
             setMsg({ type: "error", text: "Username is required" });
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

            const usernameRegex = /^[a-zA-Z0-9_]+$/;
            if (!usernameRegex.test(formData.username)) {
                setMsg({ type: "error", text: "Username can only contain letters, numbers, and _" });
                return false;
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
        formDataToSend.append('username', formData.username);
        formDataToSend.append('email', formData.email);
        formDataToSend.append('password', formData.password);
        formDataToSend.append('passC', formData.confirmPassword); // Match the 'name' attribute in your original HTML form

        try {
            //TODO: When adding to cattle switch link to https://cattle.cse.buffalo.edu/CSE442/2025-Fall/cse-442d/backend/register.php
            const response = await fetch(`${BASE_URL}backend/register.php`, {
                method: "POST",
                 
                // IMPORTANT: Do NOT set the 'Content-Type' header.
                // The browser will automatically set it to 'application/x-www-form-urlencoded'
                // and define the boundary for the FormData object.
               body: formDataToSend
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
                    else if (respMessage === "username already taken") {
                     setMsg({ type: "error", text: "That username is already taken" });
                    }
                    else if (respMessage !== "OK") {
                     setMsg({ type: "error", text: respMessage });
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
        <div className={styles2.component}>
            <div className={styles2.inner}>
                <div className={styles2.headerL}>
                    <img src={logo2} width={60} height={60}/>
                    <h1 className={styles2.topText}>Welcome to</h1> 
                    <h1 className={styles2.bottomText}>HomeMate</h1>
                </div>
                <div className={styles2.formBlockR}>


                 <form className={styles.formContent} onSubmit={handleSubmit}>
                        <h2 className={styles.signUp}>Sign Up</h2>
                     <div className={styles.inputRect}>
                         <input className={styles.textBoxes} type="text" placeholder="Full Name" name="name" value={formData.name} onChange={handleChange} required />
                     </div>
                    <div className={styles.inputRect}>
                         <input className={styles.textBoxes} type="text" placeholder="Username" name="username" value={formData.username} onChange={handleChange} required />
                     </div>
                     

                     <div className={styles.inputRect}>
                         <input className={styles.textBoxes} type="text" placeholder="Email" name="email" value={formData.email} onChange={handleChange} required />
                     </div>

                     <div className={styles.inputRect}>
                         <input className={styles.textBoxes} type="password" placeholder="Password" name="password" value={formData.password} onChange={handleChange} required />
                     </div>

                     <div className={styles.inputRect}>
                         <input className={styles.textBoxes} type="password" placeholder="Confirm Password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} required />
                     </div>

                     <input className={styles.submit} type="submit" value="Sign Up"></input>

                        <a className={styles.login} href={`${BASE_URL}/#/login`}>Already Have An Account? Log In</a>

                        {msg.text && (
            <div
              className={
                msg.type === "success" ? styles.alertSuccess : styles.alertError
              }
              role="status"
            >
              <p>{msg.text}</p>
            </div> )}
        


                    </form>

                </div>
            </div>
        </div>
    )
}