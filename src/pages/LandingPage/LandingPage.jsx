import React from "react";
import Button from "../../components/Button/Button";
import styles from './LandingPage.module.css';
import logo from '../../assets/house-icon-logo.png';
import { useNavigate } from "react-router-dom";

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
        <div className={styles.component}>
            {/* i might make this header piece a component bc many screens use it i think */}
            <div className={styles.landingHeader}>
                <div className={styles.logoName}>
                    <img src={logo} width={60} height={60}/>
                    <h1>HomeMate</h1>
                </div>
            <h2>Find your place. Find your people.</h2>
            <p>All your housing needs. All in one app.</p>
            </div>

            <div className={styles.splitScreen}>
                <div className={styles.leftBlock}>
                    <h2>Subleasing doesn't mean compromising.</h2>
                    <p>Connect with your future roommates, avoid cranky landlords, and find your dream house!</p>
                    <Button onClick={handleClickRegister}>Register Now!</Button>
                </div>

                <div className={styles.rightBlock}>
                    <h2>All your subleasing needs, just a click away!</h2>
                    <ul>
                        <li>Verified listings</li>
                        <li>Filter apartment preferences</li>
                        <li>Match with compatible roommates</li>
                        <li>Easy communication</li>
                    </ul>
                    <div className={styles.loginText}>
                        <p>Already have an account?</p> 
                        {/* ^ should i make this text part of a dif comp like the button */}
                        <Button onClick={handleClickLogin}>Log In!</Button>
                    </div>
                </div>
            </div>
        </div>
    );
}