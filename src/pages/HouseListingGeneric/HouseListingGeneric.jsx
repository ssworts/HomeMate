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
import EditListingButton from "../../components/EditListingButton/EditListingButton";


export default function HouseListingGeneric() {
    const { id } = useParams(); //takes out from dynamic route

    //tiny fetch - get current user id
    const [userId, setUserId] = useState(null);
    useEffect(() => {
        fetch(`${BASE_URL}backend/whoami.php`)
            .then(res => res.json())
            .then(data => setUserId(data.user_id));
    }, []);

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

    //for swiper mounting
    const [ready, setReady] = useState(false);

    useEffect(() => {
        setReady(true);
    }, []);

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
    const creator_name = listing.creator_name ?? listing.creatorName ?? listing.poster_name ?? listing.name ?? null;
    const rawAvatar = listing.creator_avatar ?? listing.avatar_path ?? null;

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
                    {/* Left: big house photo */}
                    {/* Left: big house photo (desktop only) */}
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
                        {/* Comment Section Below Landlord Rating */}
<div className={styles.section}>
  <CommentSection />
</div>

                    </div>
                </section>
                {/* edit listing button (outside card) - render conditionally only if own post */}
                        {userId == creator && (
                        <div className={styles.editButton}>
                            <EditListingButton postId={post_id}/>
                        </div>)}
            </main>
        </div>
        
    )
}