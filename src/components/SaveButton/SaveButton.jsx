import React from "react";
import styles from "./SaveButton.module.css";
import filledIcon from "../../assets/filled-bookmark.png";
import unfilledIcon from "../../assets/unfilled-bookmark.png";
// , onToggle
export default function SaveButton({postId, isSaved}) {
 return (
    <button className={styles.button}>
      <img 
         src={isSaved ? filledIcon : unfilledIcon}
         className={styles.icon}
      />
    </button>
 )
}