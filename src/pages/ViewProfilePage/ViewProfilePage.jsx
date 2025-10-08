import React from "react";
import { useParams } from "react-router-dom";
import NavBar from "../../components/NavBar/NavBar";
import styles from "./ViewProfilePage.module.css";
import pfp_default from "../../assets/pfp_default.png";

export default function ViewProfilePage() {
  const { username } = useParams();

  return (
    <div className={styles.page}>
      <NavBar />
      <main className={styles.outerContainer}>
        <div className={styles.innerContainer}>
          <img src={pfp_default} alt="Profile" className={styles.avatar} />
          <h1 className={styles.name}>
            {username === "matthew" ? "Matthew Hertz" : username}
          </h1>
          <p className={styles.details}>Resident on 138 Main Street, Buffalo NY</p>
          <p className={styles.details}>Roommate of @Shane, @Sam</p>
          <p className={styles.details}>Email: matthewhertz@buffalo.edu</p>

          {/* Basic Information Section */}
          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>Basic Information</h2>
            <ul className={styles.profileList}>
              <li><b>Full Name:</b> Matthew Hertz</li>
              <li><b>Gender:</b> Male</li>
              <li><b>Age:</b> 35</li>
              <li><b>Major/Occupation:</b> Professor of Computer Science</li>
            </ul>
          </div>

          {/* About Me Section */}
          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>About Me</h2>
            <p className={styles.about}>
              Easygoing, enjoys coding and mentoring students. Passionate about education,
              problem-solving, and empowering students to build impactful projects.
            </p>
          </div>

          {/* Preferences Section */}
          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>Preferences</h2>
            <div className={styles.preferences}>
              <div className={styles.prefBox}>Pet Friendly</div>
              <div className={styles.prefBox}>No Smoking</div>
              <div className={styles.prefBox}>Quiet Environment</div>
            </div>
          </div>

          <div className={styles.buttons}>
            <button className={styles.messageBtn}>Message Me!</button>
          </div>
        </div>
      </main>
    </div>
  );
}
