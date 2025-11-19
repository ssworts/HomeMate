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
import wifiIcon from "../../assets/wi-fi.png";
import amenitiesIcon from "../../assets/lightbulb.png";
import maintenanceIcon from "../../assets/wrench.png";
import priceTagIcon from "../../assets/price_tag.png";
import locationMarkerIcon from "../../assets/location_marker.png";
import keyIcon from "../../assets/key_icon.png";
import emptyStarOutline from "../../assets/emptyStar.png";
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
import EditListingButton from "../../components/EditListingButton/EditListingButton";

function CategoryIcon({ type }) {
    const icons = {
        overall: emptyStarOutline,
        amenities: amenitiesIcon,
        maintenance: maintenanceIcon,
        landlord: keyIcon,
        neighborhood: locationMarkerIcon,
        rent_price: priceTagIcon,
        wifi: wifiIcon,
    };

    const src = icons[type];

    return (
        <img
            src={src}
            alt={type}
            className={`${styles.ratingImgIcon} ${styles[`ratingImgIcon_${type}`] || ""}`}
            onError={(e) => {
                e.currentTarget.style.display = "none";
            }}
        />
    );
}

export default function HouseListingGeneric() {
    const { id } = useParams(); //takes out from dynamic route

    //tiny fetch - get current user id
    const [userId, setUserId] = useState(null);
    useEffect(() => {
        fetch(`${BASE_URL}backend/whoami.php`)
            .then(res => res.json())
            .then(data => setUserId(data.user_id));
    }, []);
  
    const navigate = useNavigate();

    const [listing, setListing] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // --- POPUP states (from teammates code, preserved)
    const [showClosePopup, setShowClosePopup] = useState(false);
    const [showStatusPopup, setShowStatusPopup] = useState(false);
    const [statusTitle, setStatusTitle] = useState("");
    const [statusMessage, setStatusMessage] = useState("");

    // Reviews Section UI
    const [activeCategory, setActiveCategory] = useState(null);  // for "what does this mean?"
    const [showAllReviews, setShowAllReviews] = useState(false); // expand more reviews

    // New review form
    const [showReviewForm, setShowReviewForm] = useState(false);
    const [reviewRatings, setReviewRatings] = useState({
        overall: 0,
        amenities: 0,
        maintenance: 0,
        landlord: 0,
        neighborhood: 0,
        rent_price: 0,
        wifi: 0,
    });
    const [reviewText, setReviewText] = useState("");
    const [submittingReview, setSubmittingReview] = useState(false);
    const [reviewError, setReviewError] = useState("");


    // Fetch listing
    useEffect(() => {
        const fetchPost = async () => {
            setLoading(true);
            setError(null);

            try {
                const response = await fetch(`${BASE_URL}backend/view_listing.php?id=${id}`, {
                    credentials: "include",
                });

                if (response.status === 404) {
                    navigate('/404', { replace: true });
                    return;
                }

                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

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


    // -------- PROFILE TRACKING --------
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

    //for swiper mounting
    const [ready, setReady] = useState(false);

    useEffect(() => {
        setReady(true);
    }, []);
  
    // -------- CLOSE / REOPEN LISTING (teammate feature) --------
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

    // ---------------- VARIABLES ----------------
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
    const roommates = listing.roommates;
    const LLrating = listing.llRating;
    const LLcomments = listing.comments;
    const img_paths = listing.image_paths;

    const creator_username = listing.creator_username || null;
    const rawAvatar = listing.creator_avatar ?? listing.avatar_path ?? null;
    const closed = listing.closed == 1;

    const isCreator = listing.viewer_session_id && (listing.viewer_session_id == listing.creator);

    const canReview = !!listing.viewer_session_id;
    console.log("viewer_session_id =", listing.viewer_session_id, "isCreator =", isCreator, "canReview =", canReview);


    // Popup button states
    const buttonAction = closed ? 'Re-open' : 'Close';
    const buttonStatus = closed ? 0 : 1;
    const popupTitle = closed ? 'Confirm Re-open Listing' : 'Confirm Listing Closure';
    const popupMessage = closed
        ? 'Are you sure you want to re-open this listing?'
        : 'Are you sure you want to close this listing?';
    const confirmButtonText = closed ? 'Yes, Re-open It' : 'Yes, Mark as Closed';

    //const closed = listing.closed == 1;
    //const isCreator = listing.viewer_session_id && (listing.viewer_session_id == listing.creator);

    // ---- Avatar URL ----
    const avatarUrl = rawAvatar
        ? (rawAvatar.startsWith("http") ? rawAvatar : `${BASE_URL}backend/${rawAvatar}`)
        : null;

    // ------------- Utilities -------------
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

    // ------------ Tags ------------
    const tagsArr = Array.isArray(tags)
        ? tags
        : (typeof tags === "string" ? tags.split(",").map(t => t.trim()) : []);

    // ----------- Roommates (MATCHED TO YOUR PARSER) -----------
    let roommateItems = [];
    if (Array.isArray(roommates)) {
        roommateItems = roommates.map((r) => {
            if (typeof r === "string") {
                const parts = r.split("|").map(s => s.trim());
                return { username: parts[0].replace(/^@/, ""), id: parts[1] ?? null };
            } else if (typeof r === "object") {
                return { username: r.username || r.name || `user${r.id}`, id: r.id ?? null };
            }
            return null;
        }).filter(Boolean);
    }

    // ---------- IMAGES ----------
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

    // ---- Rating categories shown in the Airbnb-style header ----
    const ratingCategories = [
        {
            key: "overall",
            label: "Stars",
            iconKey: "overall",
            value: listing.overall_rating ?? LLrating ?? null,
            description:
                "Overall impression of living here, taking into account all the other categories.",
        },
        {
            key: "amenities",
            label: "Amenities",
            iconKey: "amenities",
            value: listing.amenities_rating ?? null,
            description:
                "Are shared spaces and listed amenities (laundry, kitchen, parking, etc.) in good condition and reliably available when you need them?",
        },
        {
            key: "maintenance",
            label: "Maintenance",
            iconKey: "maintenance",
            value: listing.maintenance_rating ?? null,
            description:
                "How quickly and thoroughly maintenance issues (repairs, broken appliances, leaks, etc.) are handled.",
        },
        {
            key: "landlord",
            label: "Landlord",
            iconKey: "landlord",
            value: listing.landlord_rating ?? null,
            description:
                "How clear, respectful, and responsive the landlord or property manager is when you interact with them.",
        },
        {
            key: "neighborhood",
            label: "Neighborhood",
            iconKey: "neighborhood",
            value: listing.neighborhood_rating ?? null,
            description:
                "Safety, cleanliness, and convenience of the neighborhood (proximity to campus, groceries, buses, etc.).",
        },
        {
            key: "rent_price",
            label: "Rent Price",
            iconKey: "rent_price",
            value: listing.rent_price_rating ?? null,
            description:
                "Whether the rent feels fair for the size, condition, and location of the apartment.",
        },
        {
            key: "wifi",
            label: "Wi-Fi Reliability",
            iconKey: "wifi",
            value: listing.wifi_rating ?? null,
            description:
                "Consistency and speed of the internet for classes, streaming, and calls.",
        },
    ];

    // For the visual grid we want 8 slots (4 top, 4 bottom),
    // with the 8th currently blank.
    const ratingCategoriesDisplay = [
        ...ratingCategories,
        {
            key: "blank_slot",
            label: "",
            iconKey: null,
            value: null,
            description: "",
        },
    ];

    const firstRow = ratingCategoriesDisplay.slice(0, 4);
    const secondRow = ratingCategoriesDisplay.slice(4, 8);

    const renderRatingCard = (cat) => {
        // Empty 8th slot: just render a blank card for layout
        if (cat.key === "blank_slot") {
            return (
                <div
                    key={cat.key}
                    className={`${styles.ratingCard} ${styles.ratingCardEmpty}`}
                />
            );
        }

        return (
            <div key={cat.key} className={styles.ratingCard}>
                <div className={styles.ratingTopRow}>
                    <div className={styles.ratingLabelRow}>
                        <span className={styles.ratingIcon}>
                            <CategoryIcon type={cat.iconKey} />
                        </span>
                        <span className={styles.ratingLabel}>{cat.label}</span>
                    </div>

                    <span
                        className={
                            cat.value != null
                                ? styles.ratingValue
                                : styles.ratingValueMuted
                        }
                    >
                        {cat.value != null
                            ? Number(cat.value).toFixed(1)
                            : "—"}
                    </span>
                </div>

                <button
                    type="button"
                    className={styles.infoButton}
                    onClick={() => setActiveCategory(cat)}
                >
                    <span className={styles.infoIcon}>i</span>
                    <span className={styles.srOnly}>
                        What does this mean?
                    </span>
                </button>
            </div>
        );
    };


    // ---- Worded reviews (fallback to old single landlord comment if that's all we have) ----
    let reviews = [];
    if (Array.isArray(listing.reviews)) {
        reviews = listing.reviews;
    } else if (LLcomments) {
        reviews = [
            {
                id: 1,
                author_name: creator_username || `User${creator}`,
                location: "",           // optional – can be filled by backend later
                created_at: "Recently", // placeholder text
                stay_summary: "",       // e.g. "Lived here for one semester"
                stars: LLrating || null,
                text: decodeHtml(LLcomments),
                avatar_url: avatarUrl || profilePic,
            },
        ];
    }

    const totalReviews = reviews.length;
    const MAX_INITIAL_REVIEWS = 3;
    const visibleReviews = showAllReviews ? reviews : reviews.slice(0, MAX_INITIAL_REVIEWS);

    const handleFormStarClick = (categoryKey, value) => {
        setReviewRatings((prev) => ({
            ...prev,
            [categoryKey]: value,
        }));
    };

    const handleSubmitReview = async () => {
        setReviewError("");

        const hasAnyRating = Object.values(reviewRatings).some((v) => v > 0);
        if (!hasAnyRating && !reviewText.trim()) {
            setReviewError("Please rate at least one category or write a short review.");
            return;
        }

        try {
            setSubmittingReview(true);

            const response = await fetch(`${BASE_URL}backend/submit_review.php`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    post_id,
                    ratings: reviewRatings,
                    text: reviewText.trim(),
                }),
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Failed to submit review.");
            }

            // simple approach: reload to pull new averages + review
            window.location.reload();
        } catch (err) {
            console.error("Review submit error:", err);
            setReviewError(err.message || "Something went wrong submitting your review.");
        } finally {
            setSubmittingReview(false);
        }
    };

    return (
        <div className={styles.pageWrap}>
            <NavBar />

            <main className={styles.page}>
                <section className={styles.card}>

                    {/* OWNER ACTIONS */}
                    {isCreator && (
                        <div className={styles.topActions}>
                            <button
                                className={closed ? styles.reopenButton : styles.closeButton}
                                onClick={() => setShowClosePopup(true)}
                            >
                                {closed ? "Re-open" : "Close"} Listing
                            </button>
                        </div>
                    )}

                    {/* CLOSED badge for others */}
                    {closed && !isCreator && (
                        <div className={styles.topActions}>
                            <span className={styles.closedStatus}>LISTING CLOSED</span>
                        </div>
                    )}

                    {/* DESKTOP IMAGES */}
                    <div className={`${styles.heroWrap} ${styles.desktopOnly}`}>
                    <div className={styles.imgPlusEdit}>
                    <div className={styles.carouselWrap}>
                            {(fullImageURLs.length > 1 && ready) ? (
                                <Swiper
                                    onInit={(swiper) => swiper.update()} //recalc on update
                                    onResize={(swiper) => swiper.update()}
                                    observer={true}
                                    observeParents={true}
                                    observeSlideChildren={true}
                                    modules={[Navigation, Keyboard, A11y]}
                                    slidesPerView={1}
                                    loop={true}
                                    navigation={true}
                                    keyboard={{ enabled: true }}
                                    speed={500}
                                    className={styles.swiper}
                                >
                                    {fullImageURLs.map((url, i) => (
                                        <SwiperSlide key={i}>
                                            <img
                                                src={url}
                                                alt={`Listing image ${i + 1}`}
                                                className={styles.hero}
                                                onError={(e) => (e.currentTarget.src = placeholder)}
                                                style={{height: "100%"}}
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
                                        style={{height: "100%"}}
                                    />
                                </div>
                            ) : (
                                <img className={styles.hero} src={placeholder} alt="No images available" style={{height: "100%"}}/>
                            )}
                        </div>  
                    </div>
                        <MapViewListing address={listing.addr} />
                    </div>

                    {/* DETAILS */}
                    <div className={styles.details}>
                        <h1>{title}</h1>

                        <div className={styles.topline}>
                            {rent && bed && (
                                <h1 className={styles.price}>
                                    ${rent}/month <span className={styles.sub}>(${Math.ceil(rent / bed)}/room)</span>
                                </h1>
                            )}

                            {addr && <p className={styles.addr}>{addr}</p>}
                            {(bed && bath && size) &&
                                <p className={styles.specs}>{bed} Bedroom • {bath} Bathroom • {size} sqft</p>}
                        </div>

                        {/* MOBILE IMAGES */}
                        <div className={`${styles.heroWrap} ${styles.mobileOnly}`}>
                            <div className={styles.carouselWrap}>
                                {fullImageURLs.length ? (
                                    <Swiper
                                        modules={[Navigation, Keyboard, A11y]}
                                        slidesPerView={1}
                                        loop={true}
                                        navigation={true}
                                        keyboard={{ enabled: true }}
                                        speed={500}
                                        className={styles.swiper}
                                    >
                                        {fullImageURLs.map((url, i) => (
                                            <SwiperSlide key={`mob-${i}`}>
                                                <img
                                                    src={url}
                                                    className={styles.hero}
                                                    onError={(e) => (e.currentTarget.src = placeholder)}
                                                    alt=""
                                                />
                                            </SwiperSlide>
                                        ))}
                                    </Swiper>
                                ) : (
                                    <img src={placeholder} className={styles.hero} alt="" />
                                )}
                            </div>
                        </div>

                        {/* HOST */}
                        {creator && (
                            <div className={styles.host}>
                                <div className={styles.avatarWrap}>
                                    <img
                                        src={avatarUrl || profilePic}
                                        className={styles.avatar}
                                        onError={(e) => { e.currentTarget.src = profilePic }}
                                        alt="Profile"
                                    />
                                </div>

                                <div>
                                    <Link
                                        to={`/profile/${creator}`}
                                        className={`${styles.hostNameLink} ${styles.underline}`}
                                        onClick={() => handleProfileClick(creator)}
                                    >
                                        {creator_username ? `@${creator_username}` : "@unknown"}
                                    </Link>
                                    <div className={styles.hostRole}>Roommate</div>
                                </div>
                            </div>
                        )}

                        {/* DESCRIPTION */}
                        {description && (
                            <p className={styles.blurb}>{decodeHtml(description)}</p>
                        )}

                        {/* UTILITIES */}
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

                        {/* TAGS */}
                        {tagsArr.length > 0 && (
                            <div className={styles.section}>
                                <h3 className={styles.h3}>Tags:</h3>
                                <div className={styles.tagsWrap}>
                                    {tagsArr.map((tag, i) => (
                                        <span key={i} className={styles.tagChip}>{tag}</span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* ROOMMATES */}
                        {roommateItems.length > 0 && (
                            <div className={styles.section}>
                                <h3 className={styles.h3}>Current Residents:</h3>

                                {roommateItems.length > 0 && (
                                    <div className={styles.section}>
                                        <div className={styles.titleRow}>
                                            <h3 className={styles.h3}>Current Residents:</h3>
                                        </div>

                                        {roommateItems.map((p, i) => {
                                            const Element = p.id ? Link : "span";
                                            const props = p.id
                                                ? {
                                                    to: `/profile/${p.id}`,
                                                    className: `${styles.peopleLink} ${styles.underline}`,
                                                    onClick: () => handleProfileClick(parseInt(p.id)),
                                                }
                                                : {
                                                    className: styles.peopleLink,
                                                };

                                            return (
                                                <Element key={i} {...props}>
                                                    @{p.name}
                                                    {i < roommateItems.length - 1 ? ", " : ""}
                                                </Element>
                                            );
                                        })}
                                    </div>
                                )}

                            </div>
                        ) }
                    

                    <div className={styles.bottomSections}>
                        {/* ---- Airbnb-style ratings summary ---- */}
                        <div className={`${styles.section} ${styles.reviewsSummarySection}`}>
                            <div className={styles.reviewsHeader}>
                                <div className={styles.reviewsHeaderLeft}>
                                    <h3 className={styles.h3}>Resident Reviews</h3>
                                    {totalReviews > 0 && (
                                        <span className={styles.reviewsCount}>
                                            {totalReviews} review{totalReviews !== 1 ? "s" : ""}
                                        </span>
                                    )}
                                </div>

                                {canReview && (
                                    <button
                                        type="button"
                                        className={styles.leaveReviewBtn}
                                        onClick={() => setShowReviewForm(true)}
                                    >
                                        Leave a review
                                    </button>
                                )}
                            </div>


                            <div className={styles.ratingGrid}>
                                <div className={styles.ratingRow}>
                                    {firstRow.map((cat) => renderRatingCard(cat))}
                                </div>
                                <div className={styles.ratingRow}>
                                    {secondRow.map((cat) => renderRatingCard(cat))}
                                </div>
                            </div>


                        </div>

                        {/* ---- Individual worded reviews ---- */}
                        <div className={`${styles.section} ${styles.reviewListSection}`}>
                            {totalReviews === 0 ? (
                                <p className={styles.noReviewsText}>
                                    No reviews yet. Be the first to share your experience living here!
                                </p>
                            ) : (
                                <>
                                    <div className={styles.reviewCardsRow}>
                                        {visibleReviews.map((rev) => (
                                            <article key={rev.id} className={styles.reviewCard}>
                                                <header className={styles.reviewHeader}>
                                                    <img
                                                        className={styles.reviewAvatar}
                                                        src={rev.avatar_url || profilePic}
                                                        alt={rev.author_name || "Resident avatar"}
                                                        onError={(e) => {
                                                            e.currentTarget.src = profilePic;
                                                        }}
                                                    />
                                                    <div className={styles.reviewMeta}>
                                                        <div className={styles.reviewName}>
                                                            {(rev.author_name || "Resident").replace(/^@/, "")}
                                                        </div>
                                                        <div className={styles.reviewSubline}>
                                                            {rev.location && (
                                                                <span>{rev.location}</span>
                                                            )}
                                                            {rev.location && " • "}
                                                            {rev.created_at && (
                                                                <span>{rev.created_at}</span>
                                                            )}
                                                            {rev.stay_summary && (
                                                                <>
                                                                    {" "}
                                                                    •{" "}
                                                                    <span>{rev.stay_summary}</span>
                                                                </>
                                                            )}
                                                        </div>
                                                        {rev.stars != null && (
                                                            <div className={styles.reviewStarsRow}>
                                                                {[...Array(5)].map((_, i) => (
                                                                    <img
                                                                        key={i}
                                                                        src={
                                                                            i < rev.stars
                                                                                ? filledStar
                                                                                : emptyStar
                                                                        }
                                                                        alt={
                                                                            i < rev.stars
                                                                                ? "filled star"
                                                                                : "empty star"
                                                                        }
                                                                        className={styles.reviewStarIcon}
                                                                    />
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                </header>

                                                <p className={styles.reviewText}>{rev.text}</p>
                                            </article>
                                        ))}
                                    </div>

                                    {totalReviews > MAX_INITIAL_REVIEWS && (
                                        <button
                                            type="button"
                                            className={styles.showMoreBtn}
                                            onClick={() => setShowAllReviews((prev) => !prev)}
                                        >
                                            {showAllReviews
                                                ? "Show fewer reviews"
                                                : `Show all ${totalReviews} reviews`}
                                        </button>
                                    )}
                                </>
                            )}
                        </div>

                        {/* Existing comment section stays below reviews */}
                        <div className={styles.section}>
                            <CommentSection isClosed={closed} />
                        </div>
                    </div>
                    </div>
                    
                </section>
                {/* edit listing button (outside card) - render conditionally only if own post */}
                        {userId == creator && (
                        <div className={styles.editButton}>
                            <EditListingButton postId={post_id}/>
                        </div>)}
            </main>

            {/* POPUPS FROM TEAMMATES CODE */}
            {showClosePopup && (
                <div className={styles.popupOverlay}>
                    <div className={styles.popupContent}>
                        <h2>{closed ? "Confirm Re-open Listing" : "Confirm Listing Closure"}</h2>
                        <p>
                            {closed
                                ? "Are you sure you want to re-open this listing?"
                                : "Are you sure you want to close this listing?"}
                        </p>

                        <div className={styles.popupActions}>
                            <button
                                className={closed ? styles.confirmReopenBtn : styles.confirmCloseBtn}
                                onClick={() => handleUpdateListingStatus(closed ? 0 : 1)}
                            >
                                {closed ? "Yes, Re-open It" : "Yes, Mark as Closed"}
                            </button>

                            <button
                                className={styles.cancelBtn}
                                onClick={() => setShowClosePopup(false)}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showStatusPopup && (
                <div
                    className={styles.popupOverlay}
                    onClick={() => setShowStatusPopup(false)}
                >
                    <div
                        className={styles.popupContent}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h2>{statusTitle}</h2>
                        <p>{statusMessage}</p>

                        <div className={styles.popupActions}>
                            <button
                                className={styles.cancelBtn}
                                onClick={() => setShowStatusPopup(false)}
                            >
                                Dismiss
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {activeCategory && (
                <div className={styles.popupOverlay} onClick={() => setActiveCategory(null)}>
                    <div
                        className={styles.popupContent}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h2>{activeCategory.label}</h2>
                        <p>{activeCategory.description}</p>
                        <div className={styles.popupActions}>
                            <button
                                className={styles.cancelBtn}
                                onClick={() => setActiveCategory(null)}
                            >
                                Got it
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showReviewForm && (
                <div className={styles.popupOverlay} onClick={() => setShowReviewForm(false)}>
                    <div
                        className={`${styles.popupContent} ${styles.reviewForm}`}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h2>Rate this listing</h2>
                        <div className={styles.reviewFormGrid}>
                            {ratingCategories.map((cat) => (
                                <div key={cat.key} className={styles.reviewFormRow}>
                                    <div className={styles.reviewFormRowLabel}>
                                          <span className={styles.ratingIcon}>
                                            <CategoryIcon type={cat.iconKey} />
                                          </span>
                                        <div className={styles.reviewFormLabelTextBlock}>
                                            <div className={styles.reviewFormLabelTitle}>{cat.label}</div>
                                            <div className={styles.reviewFormLabelDesc}>{cat.description}</div>
                                        </div>
                                    </div>


                                    <div className={styles.formStarsRow}>
                                        {[1, 2, 3, 4, 5].map((starVal) => (
                                            <button
                                                key={starVal}
                                                type="button"
                                                className={styles.starBtn}
                                                onClick={() => handleFormStarClick(cat.key, starVal)}
                                            >
                                                <img
                                                    src={
                                                        starVal <= (reviewRatings[cat.key] || 0)
                                                            ? filledStar
                                                            : emptyStar
                                                    }
                                                    alt={starVal <= (reviewRatings[cat.key] || 0)
                                                        ? "filled star"
                                                        : "empty star"}
                                                    className={styles.reviewStarIcon}
                                                />
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className={styles.reviewTextBlock}>
                            <label htmlFor="reviewText">Additional Comments (Optional)</label>
                            <textarea
                                id="reviewText"
                                className={styles.reviewTextarea}
                                placeholder="Share anything about your experience living here..."
                                value={reviewText}
                                onChange={(e) => setReviewText(e.target.value)}
                            />
                        </div>

                        {reviewError && <p className={styles.formError}>{reviewError}</p>}

                        <div className={styles.popupActions}>
                            <button
                                className={styles.confirmReopenBtn}
                                onClick={handleSubmitReview}
                                disabled={submittingReview}
                            >
                                {submittingReview ? "Submitting..." : "Submit review"}
                            </button>
                            <button
                                className={styles.cancelBtn}
                                onClick={() => setShowReviewForm(false)}
                                disabled={submittingReview}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
