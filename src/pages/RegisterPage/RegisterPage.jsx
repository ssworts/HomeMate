import React from "react";

import logo from "../../assets/RegisterAssets/Logo.png";
import email from "../../assets/RegisterAssets/email.png";
import lock from "../../assets/RegisterAssets/lock.png";
import user from "../../assets/RegisterAssets/user.png";
import styles from './RegisterPage.module.css';


export default function RegisterPage() {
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



<form className={styles.formContent} action="https://aptitude.cse.buffalo.edu/CSE442/2025-Fall/cse-442d/register.php" method="POST">
    <h2 className={styles.signUp}>Sign Up</h2>

    <div className={styles.inputRect}>
    <img src={user} className={styles.icon}></img>
    <input className={styles.textBoxes} type="text" placeholder="Full Name" id="name" name="name" required></input>
    </div>

    <br></br>

     <div className={styles.inputRect}>
    <img src={email} className={styles.icon}></img>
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
    <a className={styles.login} href="about:blank">Log In</a>
</form>
</div>

</div>
        </>
    )
}