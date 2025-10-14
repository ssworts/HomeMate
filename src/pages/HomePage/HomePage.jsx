import React from "react";
import styles from "./HomePage.module.css";
import NavBar from "../../components/NavBar/NavBar";
import { Link } from "react-router-dom";

export default function HomePage() {
  // demo data – swap with real listings later - i added ids based on what is in db (28-46 only)
  const listings = [
    {
      id: 50,
      price: 635,
      title: "4 bed– 2 bathroom apartment",
      subtitle: "138 Main Street, Buffalo NY",
      img: "https://images.unsplash.com/photo-1507089947368-19c1da9775ae?q=80&w=1200&auto=format&fit=crop"
    },
    {
      id: 58,
      price: 500,
      title: "2 bedroom apartment",
      subtitle: "The heights",
      img: "https://images.unsplash.com/photo-1484154218962-a197022b5858?q=80&w=1200&auto=format&fit=crop"
    },
    {
      id: 55,
      price: 800,
      title: "1 bedroom apartment",
      subtitle: "Berrymore Apts",
      img: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?q=80&w=1200&auto=format&fit=crop"
    }
  ];

  function handleListingClick() {
    //fetch the post data
    //how to dynamically create page filled out w fetched info from backend based off one page's template
    //and like generate those links like /houseListing/12345 <- post id
  }

  return (
    <div className={styles.page}>
      {/* Header */}
      <NavBar />

      {/* Search */}
      <div className={styles.searchRow}>
        <input
          className={styles.search}
          placeholder="Search (neighborhood, address, price, # of rooms)"
        />
      </div>

      {/* Listings */}
      <section className={styles.grid}>
        {listings.map((listing, i) => (
          // how update listing.id - check db/ask aaron once homepage backend implemented 
          <Link key={listing.id} to={`/houseListing/${listing.id}`}>
            <article className={styles.card}>
              <div className={styles.price}>${listing.price}/month</div>
              <div className={styles.imageWrap}>
                <img src={listing.img} alt={listing.title} />
              </div>
              <div className={styles.meta}>
                <div className={styles.title}>{listing.title}</div>
                <div className={styles.subtitle}>{listing.subtitle}</div>
              </div>
            </article>
          </Link>
        ))}
      </section>
    </div>
  );
}
