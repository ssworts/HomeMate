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
import CommentSection from "../../components/CommentSection/CommentSection";
import MapViewListing from "../../components/MapViewListing/MapViewListing";
import EditListingButton from "../../components/EditListingButton/EditListingButton";


export default function HouseListingGeneric() {
    const { id } = useParams(); //takes out from dynamic route

    //tiny fetch - get current user id
    const [userId, setUserId] = useState(null);
    useEffect(() => {
        fetch(`${BASE_URL}backend/whoami.php`)
            .then(res => res.json())
            .then(data => setUserId(data.user_id));
        console.log("userID: ", userId);
    }, []);

    const [listing, setListing] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Fetch data for post with that id from backend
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
                setListing(data);
            } catch(error) {
                setError(error);
            } finally {
                setLoading(false);
            }
        };
        if (id) {
            fetchPost();
        }
    }, [id]);

    // Track profile view function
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
            console.log(`Tracked profile view for user ${targetUserId} from listing ${id}`);
        } catch (err) {
            console.error("Track profile view error:", err);
        }
    };

    //for swiper mounting
    const [ready, setReady] = useState(false);

    useEffect(() => {
        setReady(true);
    }, []);

    if (loading) return <div><NavBar /> Loading...</div>;
    if (error) return <div><NavBar /> Error: {error.message}</div>;
    if (!listing) return <div><NavBar /> No listing found</div>;

    // Get all info from listing data into variables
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
    const creator_name = listing.creator_name ?? listing.creatorName ?? listing.poster_name ?? listing.name ?? null;
    const rawAvatar = listing.creator_avatar ?? listing.avatar_path ?? null;

    console.log("creator: ", creator);
    console.log("userId == creator? ", userId == creator);

    // If the DB gives a relative path, prepend the host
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

    // Normalize utils to an array
    const utilsList = Array.isArray(utils)
        ? utils
        : (typeof utils === "string"
            ? utils.split(",").map(s => s.trim()).filter(Boolean)
            : []);

    const activeUtilities = allUtilities.filter(u => utilsList.includes(u.key));

    // Normalize tags to an array of strings
    const tagsArr = Array.isArray(tags)
        ? tags
        : (typeof tags === "string"
            ? tags.split(",").map(t => t.trim()).filter(Boolean)
            : []);

    // Normalize roommates into [{name, id|null}, ...]
    let roommateItems = [];

    if (Array.isArray(roommates)) {
        roommateItems = roommates.map((r) => {
            if (typeof r === "string") {
                const parts = r.split("|").map(s => s.trim());
                return { name: parts[0].replace(/^@/, ""), id: parts[1] ?? null };
            } else if (r && typeof r === "object") {
                return { name: r.name || r.username || `User #${r.id ?? ""}`.trim(), id: r.id ?? null };
            }
            return null;
        }).filter(Boolean);
    } else if (typeof roommates === "string" && roommates.trim() !== "") {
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

    // Handling imgs array – accept array or CSV
    const imgPathsArr = Array.isArray(img_paths)
        ? img_paths.filter(Boolean)
        : (typeof img_paths === "string"
            ? img_paths.split(",").map(p => p.trim()).filter(p => p !== "")
            : []);

    // Prepend host
    const baseURL = "https://aptitude.cse.buffalo.edu";
    const fullImageURLs = imgPathsArr.map(path => baseURL + path);

    // For html escaped stuff like apostrophes
    function decodeHtml(html) {
        const txt = document.createElement("textarea");
        txt.innerHTML = html;
        return txt.value;
    }

    return (
        <div className={styles.pageWrap}>
            <NavBar />

            <main className={styles.page}>
                <section className={styles.card}>
                    {/* Desktop images and map */}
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

                    {/* Right: details */}
                    <div className={styles.details}>
                        <h1>{title}</h1>
                        
                        {/* Price / address / specs */}
                        <div className={styles.topline}>
                            {(rent && bed) && (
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

                        {/* Host - WITH PROFILE VIEW TRACKING */}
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
                                    {/* Clickable name with tracking */}
                                    <Link 
                                        to={`/profile/${creator}`} 
                                        className={`${styles.hostNameLink} ${styles.underline}`}
                                        onClick={() => handleProfileClick(creator)}
                                    >
                                        {creator_name ? `@${creator_name}` : `@User${creator}`}
                                    </Link>
                                    <div className={styles.hostRole}>Roommate</div>
                                </div>
                            </div>)}

                        {/* Description */}
                        {description && (
                            <p className={styles.blurb}>
                                {decodeHtml(description)}
                            </p>)}

                        {/* Amenities */}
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

                        {/* Tags */}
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

                        {/* Current Roommates - WITH PROFILE VIEW TRACKING */}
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
                                            onClick={() => handleProfileClick(parseInt(p.id))}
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
                    

                    {/* Landlord rating & comments */}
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
                            <CommentSection />
                        </div>
                    </div>
                    
                </section>
                {/* edit listing button (outside card) - render conditionally only if own post */}
                        {userId == creator && (
                        <div className={styles.editButton}>
                            <div style={{background:"blue"}}>EDIT BTN SHOULD BE HERE</div>
                            <EditListingButton postId={post_id}/>
                        </div>)}
            </main>
        </div>
    )
}