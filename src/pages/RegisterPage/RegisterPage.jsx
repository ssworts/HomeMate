import React from "react";
import { useRef } from 'react';
import { useState } from "react";

import logo from "../../assets/RegisterAssets/Logo.png";
import emailImage from "../../assets/RegisterAssets/email.png";
import lock from "../../assets/RegisterAssets/lock.png";
import user from "../../assets/RegisterAssets/user.png";
import styles from './RegisterPage.module.css';



export default function RegisterPage() {

    /*
    const email = useRef(null);
    const name = useRef(null);
    const password = useRef(null);
    const passC = useRef(null);
    */

    const [errMessage, setErrText] = useState('');

     const setPasswordsErrorMessage = () => {
    setErrText('***Passwords do not match***');
  };

    

//TODO: make sure you can't have leading or trailing spaces 
const validateForm = (event) =>
{
    const email = event.target.elements.email.value;
    const name = event.target.elements.name.value;
    const password = event.target.elements.password.value;
    const passC = event.target.elements.passC.value;

    
    
    //event.preventDefault();
    /*
const email = document.getElementById('email');
const name = document.getElementById('name');
const password = document.getElementById('password');
const passC = document.getElementById('passC');
*/

let isValid = true;

/*
//if email is empty
if(email.trim() === '')
{
    
	isValid = false;
}

//if name is empty
if(name.trim() === '')
{
	isValid = false;
}

//if password is empty
if(password.trim() === '')
{
	isValid = false;
}
    */

//if passwords don't match
if(password !== passC)
{
    //errMessage = "Passwords do not match"
    isValid = false;
      window.location.reload(false);
    setPasswordsErrorMessage();
    console.log("passwords don't match");

}

    console.log(isValid);

}



    return (
        <>
<head>

</head>

<div className={styles.flexContainer}>

<div className={styles.houseImage}>
    <img src={logo} alt="" className={styles.housingImagePad}></img>
    
    </div>


<div className={styles.rect}>


<div className={styles.mobileLogo}>
    <img src={logo} alt=""></img>
</div>



<form className={styles.formContent} action="https://aptitude.cse.buffalo.edu/CSE442/2025-Fall/cse-442d/register.php" method="POST" onSubmit={validateForm}>
    <h2 className={styles.signUp}>Sign Up</h2>

    <div className={styles.inputRect}>
    <img src={user} className={styles.icon}></img>
    <input className={styles.textBoxes} type="text" placeholder="Full Name" id="name" name="name" required></input>
    </div>

    <br></br>

     <div className={styles.inputRect}>
    <img src={emailImage} className={styles.icon}></img>
    <input className={styles.textBoxes} type="text" placeholder="Email" id="email" name="email" required></input>
    </div>
    
    <br></br>

     <div className={styles.inputRect}>
    <img src={lock} className={styles.icon}></img>
    <input className={styles.textBoxes} type="password" placeholder="Password" id="password" name="password" required></input>
    </div>

    <br></br>

     <div className={styles.inputRect}>
    <img src={lock} className={styles.icon}></img>
    <input className={styles.textBoxes} type="password" placeholder="Confirm Password" id="passC" name="passC" required></input>
    </div>

    <br></br>
    <input className={styles.submit} type = "submit" value = "Sign Up"></input>
    <p>Already have an account?</p>
    <a className={styles.login} href="/CSE442/2025-Fall/cse-442d/#/login">Log In</a>
    <p>{errMessage}</p>
</form>
</div>

</div>

    </>
    )
}
