import { React, useState, useEffect } from "react";
import { useParams, useNavigate } from 'react-router-dom'; // <-- ADDED useNavigate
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
import CommentSection from "../../components/CommentSection/CommentSection";
import MapViewListing from "../../components/MapViewListing/MapViewListing";


export default function HouseListingGeneric() {
    //ok but how does it know when i click the card get this id and put it in the route - ask aaron?
    //maybe has to do with homepage on click?
    const { id } = useParams(); //takes out from dynamic route
    const navigate = useNavigate(); // <-- ADDED: Hook for navigation/redirection

    const [listing, setListing] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    // NEW STATE: For the "Close/Reopen Listing" confirmation popup
    const [showClosePopup, setShowClosePopup] = useState(false);
    
    // ✨ NEW STATE: For generic success/failure status messages (replaces alerts)
    const [showStatusPopup, setShowStatusPopup] = useState(false);
    const [statusTitle, setStatusTitle] = useState("");
    const [statusMessage, setStatusMessage] = useState("");

    //fetch data for post with that id from backend w useEffect
    useEffect(() => {
        const fetchPost = async () => {
            setLoading(true);
            setError(null);
            try {
                //TODO: CHANGE TO BACKEND/
                const response = await fetch(`${BASE_URL}aaron/view_listing.php?id=${id}`);
                
                // ==========================================================
                // NEW LOGIC: Check for 404 response and redirect
                // ==========================================================
                if (response.status === 404) {
                    // Redirect to your 404 page, assuming the route is /404
                    navigate('/404', { replace: true });
                    return; // Stop further execution in this effect
                }
                // ==========================================================
                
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
    }, [id, navigate]); // <-- ADDED navigate to dependency array

    // UPDATED FUNCTION: Handles the AJAX call to update the listing status (0=reopen, 1=close)
    const handleUpdateListingStatus = async (newStatus) => {
        // 1. Hide the confirmation popup immediately
        setShowClosePopup(false);

        const actionText = newStatus === 1 ? "closing" : "re-opening";

        try {
            const response = await fetch(`${BASE_URL}backend/close_listing.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                // Send the post_id and the new status
                body: `post_id=${listing.post_id}&new_status=${newStatus}`
            });

            const data = await response.json();

            if (data.success) {
                // Success: Reload the page
                //window.location.reload(); 
                setStatusTitle(`Success!`);
                setStatusMessage(`Listing successfully ${actionText.replace('-ing', 'ed')}! The page will now refresh.`);
                setShowStatusPopup(true);
                // Wait briefly and then reload
                setTimeout(() => window.location.reload(), 1500); 
            } else {
                // Failure 1: Backend reported an error
                setStatusTitle(`Operation Failed`);
                setStatusMessage(`Could not complete action: ${data.message}`);
                setShowStatusPopup(true);
            }

        } catch (error) {
            // Failure 2: Network/Fetch error
            console.error(`${actionText} listing failed:`, error);
            setStatusTitle("Connection Error");
            setStatusMessage("An error occurred while connecting to the server. Please check your network and try again.");
            setShowStatusPopup(true);
        }
    };


    if (loading) return <div><NavBar /> Loading...</div>;
    if (error) return <div><NavBar /> Error: {error.message}</div>;
    // NOTE: We don't need a check for !listing here because the 404 logic
    // handles the case where the post isn't found/authorized.
    if (!listing) return null; 

    //get all info from listing data into variables
    const post_id = listing.post_id
    const title = listing.title
    const creator = listing.creator // This is the ID of the creator (from the 'creator' column)
    const rent = listing.rent
    const addr = listing.addr
    const utils = listing.utils
    const bed = listing.bed
    const bath = listing.bath
    const size = listing.sqFT
    const description = listing.description
    const tags = listing.tags
    const roommates = listing.roomates
    const LLrating = listing.llRating
    const LLcomments = listing.comments
    const img_paths = listing.image_paths
    const creator_name = listing.creator_name ?? listing.creatorName ?? listing.poster_name ?? listing.name ?? null;
    const rawAvatar = listing.creator_avatar ?? listing.avatar_path ?? null;
    const closed = listing.closed == 1; // Get the closed status

    // Check if the current viewer is the creator
    const isCreator = listing.viewer_session_id && (listing.viewer_session_id == listing.creator);
    
    // NEW: Logic to determine button text and action for the popup
    const buttonAction = closed ? 'Re-open' : 'Close';
    const buttonStatus = closed ? 0 : 1; // 0 for re-open, 1 for close
    const popupTitle = closed ? 'Confirm Re-open Listing' : 'Confirm Listing Closure';
    const popupMessage = closed 
        ? 'Are you sure you want to re-open this listing? It will immediately become visible to other users for searching and browsing.'
        : 'Are you sure you want to mark this listing as closed? It will no longer be visible to other users for searching or browsing, but the data will remain in your account.';
    const confirmButtonText = closed ? 'Yes, Re-open It' : 'Yes, Mark as Closed';


// if the DB gives a relative path like "/CSE442/…/uploads/xyz.jpg", prepend the host
    const avatarUrl = rawAvatar
        ? (rawAvatar.startsWith("http") ? rawAvatar : `${BASE_URL}/backend/${rawAvatar}`)
        : null;



    const allUtilities = [
        { key: "water", icon: waterUtilities, label: "Water" },
        { key: "gas", icon: gasUtilities, label: "Gas" },
        { key: "trash", icon: trashUtilities, label: "Trash Removal" },
        { key: "electricity", icon: electricUtilities, label: "Electricity" },
        { key: "parking", icon: parkingUtilities, label: "Parking" },
        { key: "laundry", icon: laundryUtilities, label: "Washer/Drier" },
    ];

    // normalize utils to an array
    const utilsList = Array.isArray(utils)
        ? utils
        : (typeof utils === "string"
            ? utils.split(",").map(s => s.trim()).filter(Boolean)
            : []);

    const activeUtilities = allUtilities.filter(u => utilsList.includes(u.key));


    // normalize tags to an array of strings
    const tagsArr = Array.isArray(tags)
        ? tags
        : (typeof tags === "string"
            ? tags.split(",").map(t => t.trim()).filter(Boolean)
            : []);


    // same ^ but for roommates, turn str -> arr
    // Normalize roommates into [{name, id|null}, ...]
    let roommateItems = [];

    if (Array.isArray(roommates)) {
        roommateItems = roommates.map((r) => {
            if (typeof r === "string") {
                // "Name|ID" or just a name
                const parts = r.split("|").map(s => s.trim());
                return { name: parts[0].replace(/^@/, ""), id: parts[1] ?? null };
            } else if (r && typeof r === "object") {
                return { name: r.name || r.username || `User #${r.id ?? ""}`.trim(), id: r.id ?? null };
            }
            return null;
        }).filter(Boolean);
    } else if (typeof roommates === "string" && roommates.trim() !== "") {
        // Try JSON first (in case DB has a JSON string), else treat as CSV
        try {
            const parsed = JSON.parse(roommates);
            if (Array.isArray(parsed)) {
                roommateItems = parsed.map((r) =>
                    (typeof r === "object")
                        ? { name: r.name || r.username || `User #${r.id ?? ""}`.trim(), id: r.id ?? null }
                        : { name: String(r).replace(/^@/, "").trim(), id: null }
                );
            }
        } catch {
            roommateItems = roommates
                .split(",")
                .map(s => s.trim())
                .filter(Boolean)
                .map(tok => {
                    const parts = tok.split("|").map(x => x.trim());
                    return { name: parts[0].replace(/^@/, ""), id: parts[1] ?? null };
                });
        }
    }


    // handling imgs array — accept array or CSV
    const imgPathsArr = Array.isArray(img_paths)
        ? img_paths.filter(Boolean)
        : (typeof img_paths === "string"
            ? img_paths.split(",").map(p => p.trim()).filter(p => p !== "")
            : []);

// prepend host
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
                    
                    {/* UPDATED: Button logic - show EITHER close OR reopen if creator */}
                    {isCreator && (
                        <div className={styles.topActions}>
                            <button 
                                className={closed ? styles.reopenButton : styles.closeButton} 
                                onClick={() => setShowClosePopup(true)}
                            >
                                {buttonAction} Listing
                            </button>
                        </div>
                    )}
                    
                    {/* Display status if closed AND not the creator (creator sees the Re-open button) */}
                    {closed && !isCreator && (
                         <div className={styles.topActions}>
                            <span className={styles.closedStatus}>LISTING CLOSED</span>
                        </div>
                    )}

                    {/* Left: big house photo */}
                    {/* Left: big house photo (desktop only) */}
                    <div className={`${styles.heroWrap} ${styles.desktopOnly}`}>
                        {/* hero wrap is around both imgs and map (left column) */}
                            <div className={styles.carouselWrap}>
                                    {fullImageURLs.length > 1 ? (
                                        <Swiper
                                            modules={[Navigation, Keyboard, A11y]}
                                            slidesPerView={1}
                                            loop={true}                      // 2+ only here
                                            navigation={true}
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
                                                        onError={(e) => (e.currentTarget.src = placeholder)}
                                                    />
                                                </SwiperSlide>
                                            ))}
                                        </Swiper>
                                    ) : fullImageURLs.length === 1 ? (
                                        <div className={styles.singleImageWrap}>
                                            <img
                                                src={fullImageURLs[0]}
                                                alt="Listing image"
                                                className={styles.hero}
                                                onError={(e) => (e.currentTarget.src = placeholder)}
                                            />
                                        </div>
                                    ) : (
                                        <img className={styles.hero} src={placeholder} alt="No images available" />
                                    )}

                            </div>
                        
                        {/* component for the leaflet map */}
                        <MapViewListing address={listing.addr} />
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

                        {/* MOBILE: images directly below title/rent */}
                        <div className={`${styles.heroWrap} ${styles.mobileOnly}`}>
                            <div className={styles.carouselWrap}>
                                {fullImageURLs.length > 1 ? (
                                    <Swiper
                                        modules={[Navigation, Keyboard, A11y]}
                                        slidesPerView={1}
                                        loop={true}
                                        navigation={true}
                                        keyboard={{ enabled: true }}
                                        speed={500}
                                        a11y={{ enabled: true }}
                                        touchStartPreventDefault={false}
                                        className={styles.swiper}
                                    >
                                        {fullImageURLs.map((url, i) => (
                                            <SwiperSlide key={`mob-${i}`}>
                                                <img
                                                    src={url}
                                                    alt={`Listing image ${i + 1}`}
                                                    className={styles.hero}
                                                    onError={(e) => (e.currentTarget.src = placeholder)}
                                                />
                                            </SwiperSlide>
                                        ))}
                                    </Swiper>
                                ) : fullImageURLs.length === 1 ? (
                                    <div className={styles.singleImageWrap}>
                                        <img
                                            src={fullImageURLs[0]}
                                            alt="Listing image"
                                            className={styles.hero}
                                            onError={(e) => (e.currentTarget.src = placeholder)}
                                        />
                                    </div>
                                ) : (
                                    <img className={styles.hero} src={placeholder} alt="No images available" />
                                )}
                            </div>
                        </div>


                        {/* Host */}
                        {creator && (
                            <div className={styles.host}>
                                <div className={styles.avatarWrap}>
                                    <img
                                        src={avatarUrl || profilePic}
                                        alt="Profile"
                                        className={styles.avatar}
                                        onError={(e) => { e.currentTarget.src = profilePic; }}
                                    />
                                </div>
                                <div>
                                    {/* clickable name */}

                                    <Link to={`/profile/${creator}`} className={`${styles.hostNameLink} ${styles.underline}`}>
                                        {creator_name ? `@${creator_name}` : `@User${creator}`}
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
                        {/* Current Roommates */}
                        {roommateItems && roommateItems.length > 0 ? (
                            <div className={styles.section}>
                                <div className={styles.titleRow}>
                                    <h3 className={styles.h3}>Current Residents:</h3>
                                </div>
                                {roommateItems.map((p, i) =>
                                    p.id ? (
                                        <Link
                                            key={i}
                                            to={`/profile/${p.id}`}
                                            className={`${styles.peopleLink} ${styles.underline}`}
                                        >
                                            @{p.name}
                                        </Link>
                                    ) : (
                                        <span key={i} className={`${styles.peopleLink} ${styles.underline}`}>
                                      @{p.name}
                                  </span>
                                    )
                                )}
                            </div>
                        ) : null}
                        </div>
                    {/* ---- Landlord rating & comments BELOW everything ---- */}
                    <div className={styles.bottomSections}>
                        {(LLrating || LLcomments) && (
                            <div className={`${styles.section} ${styles.ratingSection}`}>
                                {LLrating && (
                                    <>
                                        <div className={styles.ratingTitleRow}>
                                            <h3 className={styles.h3}>Landlord Rating:</h3>
                                        </div>
                                        <div className={styles.starsDisplay}>
                                            {[...Array(5)].map((_, i) => (
                                                <img
                                                    key={i}
                                                    src={i < LLrating ? filledStar : emptyStar}
                                                    alt={i < LLrating ? "filled star" : "empty star"}
                                                    className={styles.starIcon}
                                                />
                                            ))}
                                        </div>
                                    </>
                                )}

                                {LLcomments && (
                                    <p className={styles.review}>
                                        {decodeHtml(LLcomments)}
                                    </p>
                                )}
                            </div>
                        )}

                        <div className={styles.section}>
                            {/* UPDATED: Pass the closed status to the CommentSection */}
                            <CommentSection isClosed={closed} />
                        </div>
                    </div>
                </section>
            </main>

            {/* NEW: Confirmation Popup (Close/Reopen) */}
            {showClosePopup && (
                <div className={styles.popupOverlay}>
                    <div className={styles.popupContent}>
                        <h2>{popupTitle}</h2>
                        <p>{popupMessage}</p>
                        <div className={styles.popupActions}>
                            <button 
                                className={closed ? styles.confirmReopenBtn : styles.confirmCloseBtn} 
                                onClick={() => handleUpdateListingStatus(buttonStatus)} // Pass 0 for reopen, 1 for close
                            >
                                {confirmButtonText}
                            </button>
                            <button className={styles.cancelBtn} onClick={() => setShowClosePopup(false)}>
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ✨ NEW: Generic Status/Error Popup (Replaces alerts) */}
            {showStatusPopup && (
                <div className={styles.popupOverlay} onClick={() => setShowStatusPopup(false)}>
                    <div className={styles.popupContent} onClick={(e) => e.stopPropagation()}>
                        <h2>{statusTitle}</h2>
                        <p>{statusMessage}</p>
                        <div className={styles.popupActions}>
                            {/* Reusing the cancel button style for a simple dismiss action */}
                            <button className={styles.cancelBtn} onClick={() => setShowStatusPopup(false)}>
                                Dismiss
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
        
    )
}