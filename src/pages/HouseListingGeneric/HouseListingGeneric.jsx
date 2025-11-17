import { React, useState, useEffect } from "react";
import { useParams, useNavigate } from 'react-router-dom';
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
    const { id } = useParams();
    const navigate = useNavigate();

    const [listing, setListing] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Close/Reopen popup and status popup
    const [showClosePopup, setShowClosePopup] = useState(false);
    const [showStatusPopup, setShowStatusPopup] = useState(false);
    const [statusTitle, setStatusTitle] = useState("");
    const [statusMessage, setStatusMessage] = useState("");

    // Fetch listing
    useEffect(() => {
        const fetchPost = async () => {
            setLoading(true);
            setError(null);

            try {
                const response = await fetch(`${BASE_URL}aaron/view_listing.php?id=${id}`);

                if (response.status === 404) {
                    navigate('/404', { replace: true });
                    return;
                }

                if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

                const data = await response.json();
                setListing(data);

            } catch (error) {
                setError(error);
            } finally {
                setLoading(false);
            }
        };

        if (id) fetchPost();
    }, [id, navigate]);

    // Track profile clicks
    const handleProfileClick = async (targetUserId) => {
        try {
            await fetch(`${BASE_URL}backend/track_event.php`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    event_type: "profile_view",
                    post_id: parseInt(id),
                    target_user_id: targetUserId,
                }),
            });
        } catch (err) {
            console.error("Track profile view error:", err);
        }
    };

    // Close/Reopen listing handler
    const handleUpdateListingStatus = async (newStatus) => {
        setShowClosePopup(false);

        const actionText = newStatus === 1 ? "closing" : "re-opening";

        try {
            const response = await fetch(`${BASE_URL}backend/close_listing.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: `post_id=${listing.post_id}&new_status=${newStatus}`
            });

            const data = await response.json();

            if (data.success) {
                setStatusTitle("Success!");
                setStatusMessage(`Listing successfully ${actionText.replace('-ing', 'ed')}! Reloading...`);
                setShowStatusPopup(true);

                setTimeout(() => window.location.reload(), 1500);
            } else {
                setStatusTitle("Operation Failed");
                setStatusMessage(data.message);
                setShowStatusPopup(true);
            }
        } catch (err) {
            console.error(`${actionText} listing failed:`, err);
            setStatusTitle("Connection Error");
            setStatusMessage("Could not reach server.");
            setShowStatusPopup(true);
        }
    };

    if (loading) return <div><NavBar /> Loading...</div>;
    if (error) return <div><NavBar /> Error: {error.message}</div>;
    if (!listing) return null;

    // Extract listing fields
    const post_id = listing.post_id;
    const title = listing.title;
    const creator = listing.creator;
    const rent = listing.rent;
    const addr = listing.addr;
    const utils = listing.utils;
    const bed = listing.bed;
    const bath = listing.bath;
    const size = listing.sqFT;
    const description = listing.description;
    const tags = listing.tags;
    const roommates = listing.roomates;
    const LLrating = listing.llRating;
    const LLcomments = listing.comments;
    const img_paths = listing.image_paths;
    const creator_name = listing.creator_name ?? listing.creatorName ?? listing.poster_name ?? listing.name ?? null;
    const rawAvatar = listing.creator_avatar ?? listing.avatar_path ?? null;
    const closed = listing.closed == 1;

    const isCreator = listing.viewer_session_id && (listing.viewer_session_id == listing.creator);

    // Popup button states
    const buttonAction = closed ? 'Re-open' : 'Close';
    const buttonStatus = closed ? 0 : 1;
    const popupTitle = closed ? 'Confirm Re-open Listing' : 'Confirm Listing Closure';
    const popupMessage = closed
        ? 'Are you sure you want to re-open this listing?'
        : 'Are you sure you want to close this listing?';
    const confirmButtonText = closed ? 'Yes, Re-open It' : 'Yes, Mark as Closed';

    // Avatar path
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

    const utilsList = Array.isArray(utils)
        ? utils
        : (typeof utils === "string" ? utils.split(",").map(s => s.trim()) : []);

    const activeUtilities = allUtilities.filter(u => utilsList.includes(u.key));

    const tagsArr = Array.isArray(tags)
        ? tags
        : (typeof tags === "string" ? tags.split(",").map(t => t.trim()) : []);

    let roommateItems = [];
    if (Array.isArray(roommates)) {
        roommateItems = roommates.map((r) => {
            if (typeof r === "string") {
                const parts = r.split("|").map(s => s.trim());
                return { name: parts[0].replace(/^@/, ""), id: parts[1] ?? null };
            } else if (typeof r === "object") {
                return { name: r.name || r.username || `User #${r.id}`, id: r.id ?? null };
            }
            return null;
        }).filter(Boolean);
    }

    const imgPathsArr = Array.isArray(img_paths)
        ? img_paths.filter(Boolean)
        : (typeof img_paths === "string"
            ? img_paths.split(",").map(p => p.trim())
            : []);

    const baseURL = "https://aptitude.cse.buffalo.edu";
    const fullImageURLs = imgPathsArr.map(path => baseURL + path);

    const decodeHtml = (html) => {
        const txt = document.createElement("textarea");
        txt.innerHTML = html;
        return txt.value;
    };

    return (
        <div className={styles.pageWrap}>
            <NavBar />

            <main className={styles.page}>
                <section className={styles.card}>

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

                    {closed && !isCreator && (
                        <div className={styles.topActions}>
                            <span className={styles.closedStatus}>LISTING CLOSED</span>
                        </div>
                    )}

                    <div className={`${styles.heroWrap} ${styles.desktopOnly}`}>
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

                        <MapViewListing address={listing.addr} />
                    </div>

                    <div className={styles.details}>
                        <h1>{title}</h1>

                        <div className={styles.topline}>
                            {(rent && bed) && (
                                <h1 className={styles.price}>
                                    ${rent}/month <span className={styles.sub}>(${Math.ceil(rent / bed)}/room)</span>
                                </h1>
                            )}
                            {addr && <p className={styles.addr}>{addr}</p>}
                            {(bed && bath && size) && (
                                <p className={styles.specs}>{bed} Bedroom • {bath} Bathroom • {size} sqft</p>
                            )}
                        </div>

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

                        {creator && (
                            <div className={styles.host}>
                                <div className={styles.avatarWrap}>
                                    <img
                                        src={avatarUrl || profilePic}
                                        alt="Profile"
                                        className={styles.avatar}
                                        onError={(e) => { e.currentTarget.src = profilePic }}
                                    />
                                </div>

                                <div>
                                    <Link
                                        to={`/profile/${creator}`}
                                        className={`${styles.hostNameLink} ${styles.underline}`}
                                        onClick={() => handleProfileClick(creator)}
                                    >
                                        {creator_name ? `@${creator_name}` : `@User${creator}`}
                                    </Link>
                                    <div className={styles.hostRole}>Roommate</div>
                                </div>
                            </div>
                        )}

                        {description && (
                            <p className={styles.blurb}>{decodeHtml(description)}</p>
                        )}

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
                            </div>
                        )}

                        {tags && (
                            <div className={styles.section}>
                                <h3 className={styles.h3}>Tags:</h3>
                                <div className={styles.tagsWrap}>
                                    {tagsArr.length > 0 ? (
                                        tagsArr.map((tag, i) => (
                                            <span key={i} className={styles.tagChip}>{tag}</span>
                                        ))
                                    ) : (
                                        <span className={styles.noTags}>No tags available</span>
                                    )}
                                </div>
                            </div>
                        )}

                        {roommateItems.length > 0 && (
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
                                            onClick={() => handleProfileClick(parseInt(p.id))}
                                        >
                                            @{p.name}
                                        </Link>
                                    ) : (
                                        <span key={i} className={styles.peopleLink}>
                                            @{p.name}
                                        </span>
                                    )
                                )}
                            </div>
                        )}
                    </div>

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
                                    <p className={styles.review}>{decodeHtml(LLcomments)}</p>
                                )}
                            </div>
                        )}

                        <div className={styles.section}>
                            <CommentSection isClosed={closed} />
                        </div>
                    </div>
                </section>
            </main>

            {showClosePopup && (
                <div className={styles.popupOverlay}>
                    <div className={styles.popupContent}>
                        <h2>{popupTitle}</h2>
                        <p>{popupMessage}</p>

                        <div className={styles.popupActions}>
                            <button
                                className={closed ? styles.confirmReopenBtn : styles.confirmCloseBtn}
                                onClick={() => handleUpdateListingStatus(buttonStatus)}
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

            {showStatusPopup && (
                <div className={styles.popupOverlay} onClick={() => setShowStatusPopup(false)}>
                    <div className={styles.popupContent} onClick={(e) => e.stopPropagation()}>
                        <h2>{statusTitle}</h2>
                        <p>{statusMessage}</p>

                        <div className={styles.popupActions}>
                            <button className={styles.cancelBtn} onClick={() => setShowStatusPopup(false)}>
                                Dismiss
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
