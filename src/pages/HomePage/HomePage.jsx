import React, { useEffect, useState } from "react";
import styles from "./HomePage.module.css";
import NavBar from "../../components/NavBar/NavBar";
import FilterSheet from "../../components/FilterSheet/FilterSheet";
import { Link } from "react-router-dom";
import { BASE_URL } from "../../App";

// icons
import analyticsIcon from "../../assets/analytics.png";
import viewsIcon from "../../assets/views.png";
import commentsIcon from "../../assets/comments.png";
import clickIcon from "../../assets/click.png";

export default function HomePage() {
  // ---- State -----
  const [globalLists, setGlobalLists] = useState([]);
  const [displayLists, setDisplayLists] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [scope, setScope] = useState("public"); // "public" | "mine"
  const [showFilters, setShowFilters] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedListing, setSelectedListing] = useState(null); // analytics sheet

  const [filters, setFilters] = useState({
    minPrice: "",
    maxPrice: "",
    bedrooms: "",
    bathrooms: "",
    minSqft: "",
    maxSqft: "",
    tags: [],
    utils: [],
    customTag: "",
  });

  //TODO: update to use backend/--------!!!!!!!!
  const API_URL = `${BASE_URL}aaron/get_homepage.php`;

  // ---- Fetch listings whenever scope changes ----
  useEffect(() => {
    let cancelled = false;

    async function fetchListings() {
      setIsLoading(true);
      try {
        const url = `${API_URL}?scope=${scope}&_=${Date.now()}`;
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const listings = await response.json();

        const fetched = (listings || []).map((item) => ({
          price: parseFloat(item.rent) || 0,
          title: item.title,
          img:
            (Array.isArray(item.image_paths) && item.image_paths[0]) ||
            `${BASE_URL}uploads/postPhotos/noImage.jpg`,
          bathrooms: parseInt(item.bath) || 0,
          bedrooms: parseInt(item.bed) || 0,
          sqft: Number(item.sqFT) || 0,
          utils: Array.isArray(item.utils)
            ? item.utils.map((u) => u.toLowerCase())
            : String(item.utils || "")
                .split(",")
                .map((u) => u.trim().toLowerCase())
                .filter((u) => u.length > 0),
          tags: Array.isArray(item.tags)
            ? item.tags.map((t) => t.toLowerCase())
            : String(item.tags || "")
                .split(",")
                .map((t) => t.trim().toLowerCase())
                .filter((t) => t.length > 0),
          address: item.addr,
          pageLink: item.post_id,
          // *** ADDED: Closed status from the backend
          closed: item.closed == 1, 
        }));

        if (!cancelled) {
          setGlobalLists(fetched);
          setDisplayLists(fetched);
        }
      } catch (err) {
        console.error("Could not fetch or parse listings:", err);
        if (!cancelled) {
          setGlobalLists([]);
          setDisplayLists([]);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    fetchListings();
    return () => {
      cancelled = true;
    };
  }, [scope, API_URL]);

  // ---- Filter + search logic ----
  const applyFiltersAndSearch = (searchQuery, appliedFilters) => {
    const q = searchQuery.toLowerCase();
    const {
      minPrice,
      maxPrice,
      bedrooms,
      bathrooms,
      minSqft,
      maxSqft,
      tags,
      utils,
      customTag,
    } = appliedFilters;

    const normalize = (text) =>
      text.toLowerCase().replace(/\s+/g, "").replace("trashcollection", "trash");

    const results = globalLists.filter((listing) => {
      const price = parseFloat(listing.price) || 0;
      const beds = parseInt(listing.bedrooms) || 0;
      const baths = parseInt(listing.bathrooms) || 0;
      const sqft = parseFloat(listing.sqft) || 0;

      if (minPrice && price < parseFloat(minPrice)) return false;
      if (maxPrice && price > parseFloat(maxPrice)) return false;
      if (bedrooms && beds !== parseInt(bedrooms)) return false;
      if (bathrooms && baths !== parseInt(bathrooms)) return false;
      if (minSqft && sqft < parseFloat(minSqft)) return false;
      if (maxSqft && sqft > parseFloat(maxSqft)) return false;

      if (utils.length > 0) {
        const selectedUtils = utils.map((u) => normalize(u));
        const listingUtils = (listing.utils || []).map((u) => normalize(u));
        if (!selectedUtils.every((u) => listingUtils.includes(u))) return false;
      }

      if (tags.length > 0) {
        const selectedTags = tags.map((t) => t.toLowerCase());
        const listingTags = (listing.tags || []).map((t) => t.toLowerCase());
        if (!selectedTags.every((t) => listingTags.includes(t))) return false;
      }

      if (customTag) {
        const enteredTags = customTag
          .toLowerCase()
          .split(",")
          .map((t) => t.trim())
          .filter((t) => t.length > 0);
        const listingTags = (listing.tags || []).map((t) => t.toLowerCase());
        if (!enteredTags.every((t) => listingTags.includes(t))) return false;
      }

      if (q.trim() !== "") {
        const searchable = [
          listing.title,
          listing.address,
          listing.price?.toString(),
          listing.sqft?.toString(),
          listing.bedrooms?.toString(),
          listing.bathrooms?.toString(),
          ...(listing.utils || []),
          ...(listing.tags || []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        if (!searchable.includes(q)) return false;
      }

      return true;
    });

    setDisplayLists(results);
  };

  useEffect(() => {
    applyFiltersAndSearch(query, filters);
  }, [query, filters, globalLists]);

  const handleApplyFilters = (newFilters) => {
    setFilters(newFilters);
    applyFiltersAndSearch(query, newFilters);
  };

  const handleClearFilters = () => {
    const cleared = {
      minPrice: "",
      maxPrice: "",
      bedrooms: "",
      bathrooms: "",
      minSqft: "",
      maxSqft: "",
      tags: [],
      utils: [],
      customTag: "",
    };
    setFilters(cleared);
    applyFiltersAndSearch(query, cleared);
  };

  const toggleScope = (next) => setScope(next);

  // ---- Render ----
  return (
    <div className={styles.page}>
      <NavBar />

      {/* Search + Switch */}
      <div className={styles.searchRow}>
        <input
          className={styles.search}
          placeholder="Search by address"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        <button className={styles.filterBtn} onClick={() => setShowFilters(true)}>
          Filters
        </button>

        <div className={styles.switch} role="tablist" aria-label="Listings scope switch">
          <button
            role="tab"
            aria-selected={scope === "public"}
            className={`${styles.switchBtn} ${scope === "public" ? styles.active : ""}`}
            onClick={() => toggleScope("public")}
          >
            Public Listings
          </button>
          <button
            role="tab"
            aria-selected={scope === "mine"}
            className={`${styles.switchBtn} ${scope === "mine" ? styles.active : ""}`}
            onClick={() => toggleScope("mine")}
          >
            My Listings
          </button>
        </div>
      </div>

      {/* Filter Modal */}
      {showFilters && (
        <FilterSheet
          filters={filters}
          onClose={() => setShowFilters(false)}
          onApply={handleApplyFilters}
          onClear={handleClearFilters}
        />
      )}

      {/* Listings */}
      {isLoading ? (
        <div className="container">Loading listings…</div>
      ) : displayLists.length === 0 ? (
        <div className="container" style={{ paddingTop: 12 }}>
          {scope === "mine"
            ? "You don't have any listings yet."
            : "No listings found."}
        </div>
      ) : (
        <section className={styles.grid}>
          {displayLists.map((l, i) => (
            <article key={l.pageLink ?? i} className={styles.card}>
              <div className={styles.price}>${l.price}/month</div>

              <div className={styles.imageWrap}>
                <Link
                  to={`/houseListing/${l.pageLink}`}
                  onClick={() => {
                    // optional: track click
                    fetch(`${BASE_URL}backend/analytics/track_event.php`, {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ event_type: "listing_click", post_id: l.pageLink })
                    }).catch(()=>{});
                  }}
                >
                  <img 
                    src={l.img} 
                    alt={l.title || "Listing image"} 
                    // *** UPDATED: Conditionally apply grayscale class
                    className={l.closed ? styles.grayscaleClosed : ''}
                  />
                  {/* *** ADDED: CLOSED badge overlay if listing is closed */}
                  {l.closed && (
                      <div className={styles.closedOverlay}>CLOSED</div>
                  )}
                </Link>
              </div>

              <div className={styles.meta}>
                <div className={styles.title}>
                  {l.bedrooms} bed, {l.bathrooms} bath apartment
                </div>

                <div className={styles.subtitleRow}>
                  <span className={styles.subtitle}>{l.address}</span>

                  {scope === "mine" && (
                    <button
                      className={styles.analyticsBtn}
                      title="View analytics"
                      onClick={() => setSelectedListing(l)}
                    >
                      <img src={analyticsIcon} alt="Analytics" />
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Analytics Sheet (cards only, no graphs) */}
      {selectedListing && (
        <AnalyticsPanel
          listing={selectedListing}
          onClose={() => setSelectedListing(null)}
        />
      )}
    </div>
  );
}

/* ---------- Analytics Panel (cards only) ---------- */

function AnalyticsPanel({ listing, onClose }) {
  // fake monthly arrays -> totals (replace with backend later)
  const randomMonthSeries = (base, jitter = 0.3) =>
    Array.from({ length: 12 }, () => {
      const delta = base * jitter * (Math.random() * 2 - 1);
      return Math.max(0, Math.round(base + delta));
    });
  const sum = (arr) => arr.reduce((a, b) => a + b, 0);

  const clicksTotal = sum(randomMonthSeries(40));
  const commentsTotal = sum(randomMonthSeries(6));
  const profileViewsTotal = sum(randomMonthSeries(25));

  const priceText =
    typeof listing.price === "number" && !Number.isNaN(listing.price)
      ? `$${listing.price}/month`
      : "";

  return (
    <div className={styles.analyticsSheet} onClick={onClose}>
      <div
        className={styles.sheetContent}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className={styles.sheetHeader}>
          <div className={styles.handle} />
          <h2 className={styles.sheetTitle}>
            {priceText}
            {priceText && listing.address ? " · " : ""}
            {listing.address || ""}
          </h2>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div className={styles.sheetBody}>
          <div className={styles.cardGrid3}>
            <MiniStat
              icon={clickIcon}
              label="Listing Clicks"
              value={clicksTotal}
            />
            <MiniStat
              icon={commentsIcon}
              label="Comments"
              value={commentsTotal}
            />
            <MiniStat
              icon={viewsIcon}
              label="Profile Views"
              value={profileViewsTotal}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function MiniStat({ icon, label, value }) {
  return (
    <div className={styles.miniStat}>
      <div className={styles.miniLeft}>
        <img src={icon} alt="" className={styles.miniIcon} />
        <div className={styles.miniLabel}>{label}</div>
      </div>
      <div className={styles.miniValue}>{value}</div>
    </div>
  );
}