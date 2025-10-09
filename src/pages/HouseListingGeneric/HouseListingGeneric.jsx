import { React, useState, useEffect } from "react";
import { useParams } from 'react-router-dom';
import styles from "./HouseListingGeneric.module.css";
import NavBar from "../../components/NavBar/NavBar";
import profilePic from "../../assets/profile.png";
import waterUtilities from "../../assets/waterUtilities.png";
import gasUtilities from "../../assets/gasUtilities.png";
import trashUtilities from "../../assets/trashUtilities.png";
import heaterUtilities from "../../assets/heaterUtilities.png";
import parkingUtilities from "../../assets/parkingUtilities.png";
import laundryUtilities from "../../assets/laundryUtilities.png";
import microwaveUtilities from "../../assets/microwaveUtilities.png";
import ovenUtilities from "../../assets/ovenUtilities.png";

export default function HouseListingGeneric() {
    //ok but how does it know when i click the card get this id and put it in the route - ask aaron?
    //maybe has to do with homepage on click?
    const { id } = useParams(); //takes out from dynamic route

    const [listing, setListing] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    //fetch data for post with that id from backend w useEffect
    useEffect(() => {
        const fetchPost = async () => {
            setLoading(true);
            setError(null);
            try {
                const response = await fetch(`https://aptitude.cse.buffalo.edu/CSE442/2025-Fall/cse-442d/backend/view_listing.php?id=${id}`);
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const data = await response.json();
                setListing(data); //populate the listing data
            } catch(error) {
                setError(error);
            } finally {
                setLoading(false);
            }
        };
        if (id) { // Only fetch if an ID is present
            fetchPost();
        }
    }, [id]); //rerun effect when id chngs

    if (loading) return <div><NavBar /> Loading...</div>;
    if (error) return <div><NavBar /> Error: {error.message}</div>;
    if (!listing) return <div><NavBar /> No listing found</div>;

    //get all info from listing data into variables
    const post_id = listing.post_id
    const title = listing.title
    const creator = listing.creator
    const rent = listing.rent
    const addr = listing.addr
    const utils = listing.utils
    const bed = listing.bed
    const bath = listing.bath
    const size = listing.sqFT
    const description = listing.description
    const tags = listing.tags
    const roommates = listing.roommates
    const LLrating = listing.llRating
    const LLcomments = listing.comments
    const img_paths = listing.image_paths

    //normal, correct state
    return (
        <div className={styles.pageWrap}>
      {/* 🧭 NavBar at top */}
      <NavBar />

      {/* Main listing content */}
      <main className={styles.page}>
        {/* Top card */}
        <section className={styles.card}>
          {/* Left: big house photo */}
          <div className={styles.heroWrap}>
            {/* TODO: replace w path from backend, handle mult carousel */}
            <img
              className={styles.hero}
              src="https://images.unsplash.com/photo-1507089947368-19c1da9775ae?q=80&w=1200&auto=format&fit=crop"
              alt="House exterior"
            />
          </div>

          {/* Right: details */}
          <div className={styles.details}>
            {/* Price / address / specs */}
            <div className={styles.topline}>
              <h1 className={styles.price}>
                ${rent}/month <span className={styles.sub}>(${rent/bed}/room)</span>
              </h1>
              <p className={styles.addr}>{addr}</p>
              <p className={styles.specs}>{bed} Bedroom • {bath} Bathroom • {size} sqft</p>
            </div>

            {/* Host */}
            <div className={styles.host}>
  <div className={styles.avatarWrap}>
    <img src={profilePic} alt="Profile" className={styles.avatar} />
  </div>
  <div>
    {/* clickable name */}
    <a href="#/profile/matthew" className={styles.hostNameLink}>
      Matthew Hertz
    </a>
    <div className={styles.hostRole}>Roommate</div>
  </div>
</div>

            {/* Blurb */}
            <p className={styles.blurb}>
              Hey! We’re looking for a 4th roommate to join our cozy home. The house has a
              shared living room and kitchen. It has a basement, backyard and porch. Send us a
              DM if you are interested :).
            </p>

            {/* Amenities */}
            <div className={styles.section}>
  <h2 className={styles.h2}>Amenities/Utilities included:</h2>

  <div className={styles.amenitiesList}>
    <div className={styles.amenItem}>
      <img src={waterUtilities} alt="Water" className={styles.amenIcon} />
      <span>Water</span>
    </div>

    <div className={styles.amenItem}>
      <img src={gasUtilities} alt="Gas" className={styles.amenIcon} />
      <span>Gas</span>
    </div>

    <div className={styles.amenItem}>
      <img src={trashUtilities} alt="Trash removal" className={styles.amenIcon} />
      <span>Trash removal</span>
    </div>

    <div className={styles.amenItem}>
      <img src={heaterUtilities} alt="Heater" className={styles.amenIcon} />
      <span>Heater</span>
    </div>

    <div className={styles.amenItem}>
      <img src={parkingUtilities} alt="Parking" className={styles.amenIcon} />
      <span>Parking</span>
    </div>

    <div className={styles.amenItem}>
      <img src={laundryUtilities} alt="Laundry/drier" className={styles.amenIcon} />
      <span>Laundry/drier</span>
    </div>

    <div className={styles.amenItem}>
      <img src={microwaveUtilities} alt="Microwave" className={styles.amenIcon} />
      <span>Microwave</span>
    </div>

    <div className={styles.amenItem}>
      <img src={ovenUtilities} alt="Oven" className={styles.amenIcon} />
      <span>Oven</span>
    </div>
  </div>
</div>
            {/* Tags */}
            <div className={styles.section}>
              <h3 className={styles.h3}>Tags:</h3>
              <div className={styles.tagsWrap}>
                <ul className={styles.tagsCol}>
                  <li>Males</li>
                  <li>Pet Friendly</li>
                  <li>Smoke-Free</li>
                </ul>
                <ul className={styles.tagsCol}>
                  <li>Students</li>
                  <li>Vegetarian</li>
                  <li>Clean</li>
                </ul>
              </div>
            </div>

            {/* People */}
            <div className={styles.section}>
  <div className={styles.titleRow}>
    <h3 className={styles.h3}>People Currently Living:</h3>
    {/* Option A: internal route */}
    <a href="#/profile/placeholder" className={styles.peopleLink}>@placeholder</a>

    {/* Option B (React Router):
    import { Link } from "react-router-dom";
    <Link to="/profile/placeholder" className={styles.peopleLink}>@placeholder</Link>
    */}
  </div>
</div>

            {/* Landlord rating */}
{/* Landlord rating */}
<div className={`${styles.section} ${styles.ratingSection}`}>
  <div className={styles.ratingTitleRow}>
    <h3 className={styles.h3}>Landlord Rating:</h3>
    {/* <StarRating listingId="house-138-main" initial={4} /> */}
  </div>

  <p className={styles.review}>
    Good overall, if something needs to be fixed he will take care of it ASAP.
    However, sometimes he won’t follow the development standards.
  </p>
</div>

          </div>
        </section>
      </main>
    </div>
    )
}