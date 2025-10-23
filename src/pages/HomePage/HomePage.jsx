import React, { useEffect, useState } from "react";
import styles from "./HomePage.module.css";
import NavBar from "../../components/NavBar/NavBar";
import { Link } from "react-router-dom";

export default function HomePage() {
  // ---- State ----
  const [globalLists, setGlobalLists] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [scope, setScope] = useState("public"); // "public" | "mine"
  const [query, setQuery] = useState("");       // para búsqueda futura

  // ---- API endpoint ----
  // ⬇️ Elige UNA de estas líneas (deja descomentada la que corresponda a tu despliegue):
  // const API_URL = "https://aptitude.cse.buffalo.edu/CSE442/2025-Fall/cse-442d/backend/get_homepage.php"; // sandbox /
  const API_URL = "https://aptitude.cse.buffalo.edu/CSE442/2025-Fall/cse-442d/backend/get_homepage.php";        // despliegue general

  // ---- Fetch listings whenever scope (or query) changes ----
  useEffect(() => {
    let cancelled = false;

    async function fetchListings() {
      setIsLoading(true);
      try {
        const url = `${API_URL}?scope=${scope}`;
        // console.log("FETCH:", url);
        const response = await fetch(url /*, { credentials: "include" }*/);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const listings = await response.json();

        // Adaptar la forma de cada item a lo que ya renderizas
        const fetched = (listings || []).map((item) => ({
          price: item.rent,
          title: item.title,
          img:
            (Array.isArray(item.image_paths) && item.image_paths[0]) ||
            "https://aptitude.cse.buffalo.edu/CSE442/2025-Fall/cse-442d/uploads/postPhotos/noImage.jpg",
          bathrooms: item.bath || "",
          bedrooms: item.bed,
          address: item.addr,
          pageLink: item.post_id,
        }));

        if (!cancelled) setGlobalLists(fetched);
      } catch (err) {
        console.error("Could not fetch or parse listings:", err);
        if (!cancelled) setGlobalLists([]);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    fetchListings();
    return () => {
      cancelled = true;
    };
  }, [scope, API_URL /*, query*/]);

  // ---- Toggle helpers ----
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

        {/* Switch — usa clases CSS para que en móvil baje debajo del search */}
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

      {/* Listings */}
      {isLoading ? (
        <div className="container">Loading listings…</div>
      ) : globalLists.length === 0 ? (
        <div className="container" style={{ paddingTop: 12 }}>
          {scope === "mine"
            ? "You don't have any listings yet."
            : "No listings found."}
        </div>
      ) : (
        <section className={styles.grid}>
          {globalLists.map((l, i) => (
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
