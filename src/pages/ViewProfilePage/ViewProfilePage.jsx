import React from "react";
import NavBar from "../../components/NavBar/NavBar";
import styles from "./ViewProfilePage.module.css";
import profilePic from "../../assets/profile.png";

export default function ViewProfilePage() {
  return (
    <div className={styles.pageWrap}>
      <NavBar />

      <main className={styles.container}>
        {/* Profile Header */}
        <div className={styles.profileHeader}>
          <img src={profilePic} alt="Matthew Hertz" className={styles.profileImg} />
          <div className={styles.profileText}>
            <h1 className={styles.name}>Matthew Hertz</h1>
            <p className={styles.address}>Resident on 138 Main Street, Buffalo NY</p>
            <p className={styles.roommates}>
              Roommate of{" "}
              <a href="#/profile/shane" className={styles.link}>@Shane</a>,{" "}
              <a href="#/profile/sam" className={styles.link}>@Sam</a>
            </p>
            <p className={styles.email}>
              Email: <a href="mailto:matthewhertz@buffalo.edu">matthewhertz@buffalo.edu</a>
            </p>
          </div>
        </div>

        {/* Basic Info */}
        <section className={styles.section}>
          <h2>Basic Information</h2>
          <div className={styles.infoGrid}>
            <div>
              <h4>Gender</h4>
              <p>Male</p>
            </div>
            <div>
              <h4>Age</h4>
              <p>35</p>
            </div>
            <div>
              <h4>Major/Occupation</h4>
              <p>Computer Science Professor</p>
            </div>
          </div>
        </section>

        {/* About Me */}
        <section className={styles.section}>
          <h2>About Me</h2>
          <p className={styles.description}>
            I love teaching, coding, and mentoring students. On weekends I usually read or hike.
            I'm an early riser, pretty tidy, and prefer quiet evenings. Not much of a gamer, but
            I enjoy tech meetups and coffee chats!
          </p>
        </section>

        {/* Preferences */}
        <section className={styles.section}>
          <h2>Preferences</h2>
          <div className={styles.preferences}>
            <label className={styles.prefOption}>
              <input type="checkbox" checked readOnly />
              <span>Pet Friendly</span>
            </label>

            <label className={styles.prefOption}>
              <input type="checkbox" checked readOnly />
              <span>No Smoking</span>
            </label>
          </div>
        </section>

        {/* Message Button */}
        <div className={styles.btnWrap}>
          <button className={styles.messageBtn}>Message Me!</button>
        </div>
      </main>
    </div>
  );
}
