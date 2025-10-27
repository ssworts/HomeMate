

import React, { useEffect, useState } from "react";
import styles from "./HomePage.module.css";
import NavBar from "../../components/NavBar/NavBar";
import FilterSheet from "../../components/FilterSheet/FilterSheet"; // 🧩 Added
import { Link } from "react-router-dom";
import { BASE_URL } from "../../App";

export default function HomePage() {
  // ---- State -----
  const [globalLists, setGlobalLists] = useState([]);
  const [displayLists, setDisplayLists] = useState([]); // 🧩 Added
  const [isLoading, setIsLoading] = useState(true);
  const [scope, setScope] = useState("public"); // "public" | "mine"
  const [showFilters, setShowFilters] = useState(false); // 🧩 Added
  const [query, setQuery] = useState(""); // 🧩 Search text


  const [filters, setFilters] = useState({ // 🧩 Added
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


  const API_URL = `${BASE_URL}backend/get_homepage.php`;

  // ---- Fetch listings whenever scope changes ----
  useEffect(() => {
    let cancelled = false;

    async function fetchListings() {
      setIsLoading(true);
      try {
        const url = `${API_URL}?scope=${scope}&_=${Date.now()}`;
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        console.log("➡️  Fetching from:", url);
        const listings = await response.json();
        console.log("Raw listings response:", listings);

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
        }));

        if (!cancelled) {
          setGlobalLists(fetched);
          console.log("✅ Listings fetched:", fetched.map(l => ({ title: l.title, sqft: l.sqft, type: typeof l.sqft })));
          setDisplayLists(fetched); // 🧩 Added
        }
      } catch (err) {
        console.error("Could not fetch or parse listings:", err);
        if (!cancelled) {
          setGlobalLists([]);
          setDisplayLists([]); // 🧩 Added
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

  // ---- 🧩 Filter + search logic ----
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
          placeholder="Search (neighborhood, address, price, # of rooms)"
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

      {/* 🧩 Filter Modal */}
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
                <Link to={`/houseListing/${l.pageLink}`}>
                  <img src={l.img} alt={l.title || "Listing image"} />
                </Link>
              </div>
              <div className={styles.meta}>
                <div className={styles.title}>
                  {l.bedrooms} bed, {l.bathrooms} bath apartment
                </div>
                <div className={styles.subtitle}>{l.address}</div>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
