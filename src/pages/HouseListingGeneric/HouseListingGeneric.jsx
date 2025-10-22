import { React, useState, useEffect } from "react";
import { useParams } from 'react-router-dom';
import styles from "./HouseListingGeneric.module.css";
import NavBar from "../../components/NavBar/NavBar";
import profilePic from "../../assets/profile.png";
import waterUtilities from "../../assets/waterUtilities.png";
import gasUtilities from "../../assets/gasUtilities.png";
import trashUtilities from "../../assets/trashUtilities.png";
import electricUtilities from "../../assets/electricUtilities.png";
import parkingUtilities from "../../assets/parkingUtilities.png";
import laundryUtilities from "../../assets/laundryUtilities.png";
import { Link } from "react-router-dom";
import filledStar from "../../assets/filledStar.png";
import emptyStar from "../../assets/emptyStar.png";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Keyboard, A11y } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import placeholder from "../../assets/placeholder_img.png";
import { BASE_URL } from "../../App";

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
                const response = await fetch(`${BASE_URL}backend/view_listing.php?id=${id}`);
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

    const allUtilities = [
    { key: "water", icon: waterUtilities, label: "Water" },
    { key: "gas", icon: gasUtilities, label: "Gas" },
    { key: "trash", icon: trashUtilities, label: "Trash Removal" },
    { key: "electricity", icon: electricUtilities, label: "Electricity" },
    { key: "parking", icon: parkingUtilities, label: "Parking" },
    { key: "laundry", icon: laundryUtilities, label: "Washer/Drier" },
    ];

    // select checked utils, + defensive guard if utils isn’t defined yet
    const activeUtilities = allUtilities.filter(u => utils?.includes(u.key));

    // for rendering tags
    const tagsArr = tags?.split(",") || [];

    // same ^ but for roommates, turn str -> arr
    const roommatesArr = roommates?.split(",") || [];

    //handling imgs array
    // Split into an array, trim whitespace, remove empty entries
    const imgPathsArr = img_paths
    .split(",")
    .map(p => p.trim())
    .filter(p => p !== "");
    //append base (aptitude) to paths
    const baseURL = "https://aptitude.cse.buffalo.edu";
    const fullImageURLs = imgPathsArr.map(path => baseURL + path);

    //for html escaped stuff like apostrophes
    function decodeHtml(html) {
        const txt = document.createElement("textarea");
        txt.innerHTML = html;
        return txt.value;
    }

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
            <div className={styles.carouselWrap}>
            {fullImageURLs.length > 0 ? (
            <Swiper
                modules={[Navigation, Keyboard, A11y]}
                slidesPerView={1}
                loop={true}               // correct directional looping
                navigation                // renders prev/next arrows
                keyboard={{ enabled: true }}
                speed={500}
                a11y={{ enabled: true }}
                touchStartPreventDefault={false}
                className={styles.swiper}
            >
                {fullImageURLs.map((url, i) => (
                <SwiperSlide key={i}>
                    <img
                    src={url}
                    alt={`Listing image ${i + 1}`}
                    className={styles.hero}
                    onError={(e) => (e.target.src = placeholder)}
                    />
                </SwiperSlide>
                ))}
            </Swiper>) : (
                    <img className={styles.hero} src={placeholder} alt="No images available" />
                )}
            </div>
          </div>

          {/* Right: details */}
          <div className={styles.details}>
            <h1>{title}</h1>
            {/* Price / address / specs */}
            <div className={styles.topline}>
                {(rent && bed) && ( //to control optional/not existing data ui rendering
              <h1 className={styles.price}>
                ${rent}/month <span className={styles.sub}>(${Math.ceil(rent/bed)}/room)</span>
              </h1>)}
              {addr && (
              <p className={styles.addr}>{addr}</p>)}
              {(bed && bath && size) && (
              <p className={styles.specs}>{bed} Bedroom • {bath} Bathroom • {size} sqft</p>)}
            </div>

            {/* Host */}
            {creator && (
            <div className={styles.host}>
                <div className={styles.avatarWrap}>
                    <img src={profilePic} alt="Profile" className={styles.avatar} />
                </div>
                <div>
                    {/* clickable name */}
                    
                    <Link to="#/profile/matthew" className={styles.hostNameLink}>
                    {/* TODO: get their username bc this is just creator id - need from backend data */}
                    User #{creator}
                    </Link>
                    <div className={styles.hostRole}>Roommate</div>
                </div>
            </div>)}

            {/* Blurb/Description */}
            {description && (
            <p className={styles.blurb}>
              {decodeHtml(description)}
            </p>)}

            {/* Amenities - map of what's active from backend */}
            {utils && (
            <div className={styles.section}>
            <h2 className={styles.h2}>Amenities/Utilities included:</h2>
                <div className={styles.amenitiesList}>
                {activeUtilities.map(u => (
                <div key={u.key} className={styles.amenItem}>
                    <img src={u.icon} alt={u.label} className={styles.amenIcon} />
                    <span>{u.label}</span>
                </div>
                ))}
            </div>
            </div>)}

            {/* Tags - display as styled chips for each tag in arr */}
            {tags && (
            <div className={styles.section}>
                <h3 className={styles.h3}>Tags:</h3>
                <div className={styles.tagsWrap}>
                    {tagsArr.length > 0 ? (
                    tagsArr.map((tag, i) => (
                        <span key={i} className={styles.tagChip}>
                        {tag.trim()}
                        </span>
                    ))
                    ) : (
                    <span className={styles.noTags}>No tags available</span>
                    )}
                </div>
            </div>)}

            {/* People */}
            {/* TODO: has to be their username - fix create form? need fetch from backend data */}
              {roommates && (
                  <div className={styles.section}>
                      <h3 className={styles.h3}>Current Residents:</h3>
                      {roommates.length > 0 ? (
                          roommates.map((r, i) => {
                              const [name, id] = r.split("|").map((s) => s.trim());
                              return (
                                  <Link key={i} to={`/profile/${id}`} className={styles.peopleLink}>
                                      {name} (id: {id})
                                  </Link>
                              );
                          })
                      ) : (
                          <span className={styles.noTags}>No roommates listed</span>
                      )}
                  </div>
              )}


              {/* Landlord rating */}
            <div className={`${styles.section} ${styles.ratingSection}`}>
                {LLrating && (
                <div className={styles.ratingTitleRow}>
                    <h3 className={styles.h3}>Landlord Rating:</h3>
                </div>)}
                {/* put static stars display of wtv # comes from backend */}
                {LLrating && (
                <div className={styles.starsDisplay}>
                    {[...Array(5)].map((_, i) => (
                        <img
                        key={i}
                        src={(i < LLrating) ? filledStar : emptyStar}
                        alt={(i < LLrating) ? "filled star" : "empty star"}
                        className={styles.starIcon}
                        />
                    ))}
                </div>)}
                
                {/* Landlord comments */}
                {LLcomments && (
                <p className={styles.review}>
                    {decodeHtml(LLcomments)}
                </p>)}
            </div>
          </div>
        </section>
      </main>
    </div>
    )
}