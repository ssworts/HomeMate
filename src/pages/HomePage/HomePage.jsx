import React, { useEffect, useState } from "react";
import styles from "./HomePage.module.css";
import NavBar from "../../components/NavBar/NavBar";
import FilterSheet from "../../components/FilterSheet/FilterSheet";
import { Link } from "react-router-dom";
import { BASE_URL } from "../../App";

// ✅ Import the icon from src/assets to avoid 404s
import analyticsIcon from "../../assets/analytics.png";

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
                <Link to={`/houseListing/${l.pageLink}`}>
                  <img src={l.img} alt={l.title || "Listing image"} />
                </Link>
              </div>

              <div className={styles.meta}>
                <div className={styles.title}>
                  {l.bedrooms} bed, {l.bathrooms} bath apartment
                </div>

                {/* Address + analytics icon (only on "My Listings") */}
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

      {/* Centered Analytics Sheet */}
      {selectedListing && (
        <AnalyticsPanel
          listing={selectedListing}
          onClose={() => setSelectedListing(null)}
        />
      )}
    </div>
  );
}

/* ---------- Inline components (no external libs needed) ---------- */

function AnalyticsPanel({ listing, onClose }) {
  // Build last 12 month labels (Jan, Feb, etc.)
  const lastNMonths = (n) => {
    const fmt = new Intl.DateTimeFormat(undefined, { month: "short" });
    const arr = [];
    const d = new Date();
    for (let i = n - 1; i >= 0; i--) {
      const t = new Date(d.getFullYear(), d.getMonth() - i, 1);
      arr.push(fmt.format(t));
    }
    return arr;
  };
  const labels = lastNMonths(12);

  // Temporary random monthly data (replace later with real backend data)
  const randomMonthSeries = (base, jitter = 0.3) =>
    Array.from({ length: 12 }, () => {
      const delta = base * jitter * (Math.random() * 2 - 1);
      return Math.max(0, Math.round(base + delta));
    });

  const clicks = randomMonthSeries(40);
  const comments = randomMonthSeries(6);
  const visits = randomMonthSeries(25);

  const sum = (arr) => arr.reduce((a, b) => a + b, 0);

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
          <button
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className={styles.sheetBody}>
          <div className={styles.graphContainer}>
            <StatCard
              title="Listing Clicks"
              value={sum(clicks)}
              labels={labels}
              data={clicks}
            />
            <StatCard
              title="Comments"
              value={sum(comments)}
              labels={labels}
              data={comments}
            />
            <StatCard
              title="Profile Visits"
              value={sum(visits)}
              labels={labels}
              data={visits}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, labels, data }) {
  const [selected, setSelected] = useState(null);

  const current =
    selected != null
      ? `${labels[selected]}: ${data[selected]}`
      : "Tap a bar to see monthly data";

  return (
    <div className={styles.graphBox}>
      <div className={styles.statHeader}>
        <h4>{title}</h4>
        <span className={styles.statValue}>{value}</span>
      </div>
      <BarChart
        data={data}
        labels={labels}
        onSelect={(i) => setSelected(i)}
        selectedIndex={selected}
      />
      <div className={styles.selectionNote}>{current}</div>
    </div>
  );
}

function BarChart({ data, labels, onSelect, selectedIndex }) {
  const W = 300,
    H = 120,
    pad = 14;
  const n = data.length;
  const max = Math.max(...data, 1);
  const gap = 6;
  const barW = (W - pad * 2 - gap * (n - 1)) / n;

  return (
    <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} role="img">
      <defs>
        <linearGradient id="barGrad" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#e24c4c" />
          <stop offset="100%" stopColor="#ffbcbc" />
        </linearGradient>
      </defs>
      <line
        x1={pad}
        y1={H - pad}
        x2={W - pad}
        y2={H - pad}
        stroke="#eee"
        strokeWidth="2"
      />
      {data.map((v, i) => {
        const h = Math.round(((H - pad * 2) * v) / max);
        const x = pad + i * (barW + gap);
        const y = H - pad - h;
        const isSel = i === selectedIndex;

        return (
          <rect
            key={i}
            x={x}
            y={y}
            width={barW}
            height={h}
            rx="6"
            className={styles.barRect}
            fill="url(#barGrad)"
            opacity={isSel ? 1 : 0.95}
            stroke={isSel ? "#e24c4c" : "transparent"}
            strokeWidth={isSel ? 2 : 0}
            role="button"
            tabIndex={0}
            aria-label={`${labels[i]}: ${v}`}
            onClick={() => onSelect(i)}
            onKeyDown={(e) =>
              (e.key === "Enter" || e.key === " ") && onSelect(i)
            }
          />
        );
      })}
    </svg>
  );
}

