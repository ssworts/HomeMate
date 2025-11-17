import React, { useEffect, useState } from "react";
import styles from "./HomePage.module.css";
import NavBar from "../../components/NavBar/NavBar";
import FilterSheet from "../../components/FilterSheet/FilterSheet";
import { Link } from "react-router-dom";
import { BASE_URL } from "../../App";

// ICONS
import analyticsIcon from "../../assets/analytics.png";
import viewsIcon from "../../assets/views.png";
import commentsIcon from "../../assets/comments.png";
import clickIcon from "../../assets/click.png";

export default function HomePage() {
  const [globalLists, setGlobalLists] = useState([]);
  const [displayLists, setDisplayLists] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [scope, setScope] = useState("public");
  const [showFilters, setShowFilters] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedListing, setSelectedListing] = useState(null);

  const [filters, setFilters] = useState({
    minPrice: "",
    maxPrice: "",
    bedrooms: "",
    bathrooms: "",
    minSqft: "",
    maxSqft: "",
    utils: [],
    tags: [],
    customUtil: "",
    customTag: "",
  });

  // Use the path to the PHP script
  const API_URL = `${BASE_URL}aaron/get_homepage.php`;

  // ------------------------ FETCH LISTINGS ------------------------
  useEffect(() => {
    let cancelled = false;

    async function fetchListings() {
      setIsLoading(true);
      try {
        const response = await fetch(`${API_URL}?scope=${scope}&_=${Date.now()}`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const data = await response.json();

        const rawListings = Array.isArray(data)
          ? data
          : Array.isArray(data.listings)
          ? data.listings
          : Array.isArray(data.data)
          ? data.data
          : [];

        const fetched = rawListings.map((item) => {
          const imageArray = Array.isArray(item.image_paths) ? item.image_paths : [];
          const firstImage = imageArray[0] || item.img || item.image || "";

          const imgSrc =
            !firstImage
              ? `${BASE_URL}uploads/postPhotos/noImage.jpg` // Default placeholder image
              : firstImage.startsWith("http") || firstImage.startsWith("/")
              ? firstImage
              : `${BASE_URL}${firstImage}`;

          const utils = Array.isArray(item.utils)
            ? item.utils.map((u) => String(u).toLowerCase())
            : String(item.utils || "")
                .split(",")
                .map((u) => u.trim().toLowerCase())
                .filter((u) => u.length > 0);

          const tags = Array.isArray(item.tags)
            ? item.tags.map((t) => String(t).toLowerCase())
            : String(item.tags || "")
                .split(",")
                .map((t) => t.trim().toLowerCase())
                .filter((t) => t.length > 0);

          return {
            id: item.post_id,
            authorId: item.user_id || item.creator || item.owner_id || null,
            img: imgSrc,
            title: item.title || "",
            price: Number(item.rent !== undefined ? item.rent : item.price || 0),
            bedrooms: parseInt(item.bed !== undefined ? item.bed : item.bedrooms || 0),
            bathrooms: parseInt(item.bath !== undefined ? item.bath : item.bathrooms || 0),
            address: item.addr || item.address || "",
            sqft: Number(item.sqFT !== undefined ? item.sqFT : item.sqft || 0),
            utils: Array.isArray(item.utils)
              ? item.utils.map((u) => String(u).toLowerCase())
              : String(item.utils || "")
                  .split(",")
                  .map((u) => u.trim().toLowerCase())
                  .filter((u) => u.length > 0),
            tags: Array.isArray(item.tags)
              ? item.tags.map((t) => String(t).toLowerCase())
              : String(item.tags || "")
                  .split(",")
                  .map((t) => t.trim().toLowerCase())
                  .filter((t) => t.length > 0),
            pageLink: item.post_id,
            closed: item.closed == 1,
          };
        });

        if (!cancelled) {
          setGlobalLists(fetched);
          setDisplayLists(fetched);
        }
      } catch (err) {
        console.error("HomePage fetch error:", err);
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
  }, [scope, API_URL, searchTerm]); // Added searchTerm dependency to re-fetch when search bar is used

  // ------------------------ FILTER + ADDRESS SEARCH ------------------------
  const applyFiltersAndSearch = (searchQuery, appliedFilters) => {
    // Note: The main search by title/addr is handled server-side via the useEffect above.
    // This client-side logic only handles filtering by numeric/tag fields on the already fetched `globalLists`.
    const q = searchQuery.toLowerCase();

    const results = globalLists.filter((listing) => {
      const price = listing.price || 0;
      const beds = listing.bedrooms || 0;
      const baths = listing.bathrooms || 0;
      const sqft = listing.sqft || 0;

      const { minPrice, maxPrice, bedrooms, bathrooms, minSqft, maxSqft, utils, tags } =
        appliedFilters;

      if (minPrice && price < minPrice) return false;
      if (maxPrice && price > maxPrice) return false;

      if (bedrooms && beds !== parseInt(bedrooms)) return false;
      if (bathrooms && baths !== parseInt(bathrooms)) return false;

      if (minSqft && sqft < minSqft) return false;
      if (maxSqft && sqft > maxSqft) return false;

      // Sqft Filter
      if (minSqft && sqft < parseFloat(minSqft)) return false;
      if (maxSqft && sqft > parseFloat(maxSqft)) return false;

      // Utils Filter (must include ALL selected utilities)
      if (utils.length > 0) {
        if (!utils.every((u) => listing.utils.includes(u.toLowerCase()))) return false;
      }

      // Tags Filter (must include ALL selected tags)
      if (tags.length > 0) {
        if (!tags.every((t) => listing.tags.includes(t.toLowerCase()))) return false;
      }

      // ---------------- ADDRESS-ONLY SEARCH (Your Choice) ----------------
      if (q) {
        const addr = listing.address ? listing.address.toLowerCase() : "";
        if (!addr.startsWith(q)) return false;
      }

      return true;
    });

    setDisplayLists(results);
  };

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    // Since the main search term is now a dependency of useEffect,
    // the filter/search logic is mostly server-side. We still run this
    // for client-side filters (price, beds, etc.).
    applyFiltersAndSearch(value, filters);
  };

  const handleApplyFilters = (f) => {
    setFilters(f);
    applyFiltersAndSearch(searchTerm, f);
    setShowFilters(false);
  };

  const handleClearFilters = () => {
    const cleared = {
      minPrice: "",
      maxPrice: "",
      bedrooms: "",
      bathrooms: "",
      minSqft: "",
      maxSqft: "",
      utils: [],
      tags: [],
      customUtil: "",
      customTag: "",
    };
    setFilters(cleared);
    applyFiltersAndSearch(searchTerm, cleared);
  };

  // ------------------------ RENDER ------------------------
  return (
    <div className={styles.page}>
      <NavBar />

      <header className={styles.header}>
        <div className={styles.searchBarWrap}>
          <input
            className={styles.searchBar}
            type="text"
            placeholder="Search by title or address"
            value={searchTerm}
            onChange={handleSearchChange}
          />
        </div>

        <div className={styles.topRight}>
          <button className={styles.filterButton} onClick={() => setShowFilters(true)}>
            Filters
          </button>

          <div className={styles.scopeToggle}>
            <button
              className={scope === "public" ? styles.scopeButtonActive : styles.scopeButton}
              onClick={() => setScope("public")}
            >
              Public Listings
            </button>

            <button
              className={scope === "mine" ? styles.scopeButtonActive : styles.scopeButton}
              onClick={() => setScope("mine")}
            >
              My Listings
            </button>
          </div>
        </div>
      </header>

      {showFilters && (
        <FilterSheet
          filters={filters}
          onClose={() => setShowFilters(false)}
          onApply={handleApplyFilters}
          onClear={handleClearFilters}
        />
      )}

      {/* LISTINGS */}
      {isLoading ? (
        <div className="container">Loading…</div>
      ) : displayLists.length === 0 ? (
        <div className="container">No listings found.</div>
      ) : (
        <section className={styles.grid}>
          {displayLists.map((l, i) => (
            <article key={i} className={styles.card}>
              <div className={styles.price}>${l.price}/month</div>

              <div className={styles.imageWrap}>
                <Link
                  to={`/houseListing/${l.pageLink}`}
                  onClick={async () => {
                    try {
                      await fetch(`${BASE_URL}backend/track_event.php`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          event_type: "listing_click",
                          post_id: l.pageLink,
                        }),
                      });
                    } catch (err) {
                      console.error("Track error:", err);
                    }
                  }}
                >
                  <img
                    src={l.img}
                    alt="Listing"
                    className={l.closed ? styles.grayscaleClosed : ""}
                  />

                  {l.closed && <div className={styles.closedOverlay}>CLOSED</div>}
                </Link>
              </div>

              <div className={styles.meta}>
                <div className={styles.title}>
                  {l.bedrooms} bed, {l.bathrooms} bath apartment
                </div>

                <div className={styles.subtitleRow}>
                  <div className={styles.subtitle}>{l.address}</div>

                  {scope === "mine" && (
                    <button
                      className={styles.analyticsBtn}
                      onClick={() => setSelectedListing(l)}
                      title="View Analytics"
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

      {selectedListing && (
        <AnalyticsPanel listing={selectedListing} onClose={() => setSelectedListing(null)} />
      )}
    </div>
  );
}

/* ---------------- ANALYTICS PANEL ---------------- */

function AnalyticsPanel({ listing, onClose }) {
  const [totals, setTotals] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams();
    params.set("post_id", listing.pageLink);

    if (listing.authorId) params.set("author_id", listing.authorId);

    params.set("_ts", Date.now().toString());

    setIsLoading(true);
    setError(null);

    fetch(`${BASE_URL}backend/get_listing_totals.php?${params.toString()}`)
      .then(async (r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}: ${r.statusText}`);

        const text = await r.text();
        try {
          return JSON.parse(text);
        } catch {
          console.error("Invalid JSON:", text);
          throw new Error("Invalid JSON response from server");
        }
      })
      .then((data) => {
        if (data.ok === false) {
          setError(data.error || "Unknown server error");
          setTotals(null);
        } else {
          setTotals(data);
        }
      })
      .catch((err) => {
        setError(err.message || "Failed to load analytics");
      })
      .finally(() => setIsLoading(false));
  }, [listing.pageLink, listing.authorId]);

  return (
    <div className={styles.analyticsSheet} onClick={onClose}>
      <div className={styles.sheetContent} onClick={(e) => e.stopPropagation()}>
        <div className={styles.sheetHeader}>
          <div className={styles.sheetTitleBlock}>
            {listing.title && <h3 className={styles.sheetListingTitle}>{listing.title}</h3>}

            <h2 className={styles.sheetTitleBig}>
              {listing.bedrooms} bed, {listing.bathrooms} bath apartment
            </h2>

            <div className={styles.sheetSubInfo}>
              <span className={styles.sheetPrice}>${listing.price}/month</span>
              <span className={styles.dot}>•</span>
              <span className={styles.sheetAddress}>{listing.address}</span>
            </div>
          </div>

          <button className={styles.closeBtn} onClick={onClose}>
            ✕
          </button>
        </div>

        <div className={styles.sheetBody}>
          {isLoading ? (
            <div style={{ padding: 20, textAlign: "center" }}>Loading analytics…</div>
          ) : error ? (
            <div style={{ padding: 20, color: "#e53e3e" }}>
              <strong>Error:</strong> {error}
              {!listing.authorId && (
                <div style={{ marginTop: 10, fontSize: 14 }}>
                  Note: Author ID is missing for this listing.
                </div>
              )}
            </div>
          ) : (
            <div className={styles.cardGrid3}>
              <MiniStat icon={clickIcon} label="Listing Clicks" value={totals?.listing_clicks ?? 0} />
              <MiniStat icon={commentsIcon} label="Comments" value={totals?.comments ?? 0} />
              <MiniStat icon={viewsIcon} label="Profile Views" value={totals?.profile_views ?? 0} />
            </div>
          )}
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
