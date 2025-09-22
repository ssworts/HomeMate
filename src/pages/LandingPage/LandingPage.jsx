import React from "react";
import Button from "../../components/Button/Button";
import styles from './LandingPage.module.css';
import logo from '../../assets/house-icon-logo.png';
import { Link, useNavigate } from "react-router-dom";

export default function LandingPage() {
    const navigate = useNavigate();
    //switch these to redirect/routing to respective pages
    function handleClickLogin() {
        console.log('Login button clicked!');
        navigate('/login');
    }

    function handleClickRegister() {
        console.log('Register button clicked!');
        navigate('/register');
    }

    return (
        <>
            {/* i might make this header piece a component bc many screens use it i think */}
            <div className={styles.landingHeader}>
                <div className={styles.logoName}>
                    <img src={logo} width={60} height={60}/>
                    <h1>HomeMate</h1>
                </div>
            <h2>Find your place. <span className={styles.mobile_break}></span> Find your people.</h2>
            </div>

            <div className={styles.bottom}>
                <div className={styles.img_overlay}></div>
                <div className={styles.text}>
                    <p>All your subleasing needs. All in one app.</p>
                    <p>📸Post. 🤝Match. 🏠Move in.</p>
                    <p> Verified listings, post filtering, roommate matching, easy chat — subleasing without the stress</p>

                    <div className={styles.links}>
                        <Button onClick={handleClickRegister}>Register Now!</Button>
                        <Link onClick={handleClickLogin}>Already have an account? Log in!</Link>
                    </div>
                </div>
            </div>
        </>
    );
}