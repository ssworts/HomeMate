import React from "react";
import styles from "./HomePage.module.css";
import NavBar from "../../components/NavBar/NavBar";

export default function HomePage() {
  // demo data – swap with real listings later
  const listings = [
    {
      price: 635,
      title: "4 bed– 2 bathroom apartment",
      subtitle: "138 Main Street, Buffalo NY",
      img: "https://images.unsplash.com/photo-1507089947368-19c1da9775ae?q=80&w=1200&auto=format&fit=crop"
    },
    {
      price: 500,
      title: "2 bedroom apartment",
      subtitle: "The heights",
      img: "https://images.unsplash.com/photo-1484154218962-a197022b5858?q=80&w=1200&auto=format&fit=crop"
    },
    {
      price: 800,
      title: "1 bedroom apartment",
      subtitle: "Berrymore Apts",
      img: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?q=80&w=1200&auto=format&fit=crop"
    }
  ];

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
        {listings.map((l, i) => (
          <article key={i} className={styles.card}>
            <div className={styles.price}>${l.price}/month</div>
            <div className={styles.imageWrap}>
              <img src={l.img} alt={l.title} />
            </div>
            <div className={styles.meta}>
              <div className={styles.title}>{l.title}</div>
              <div className={styles.subtitle}>{l.subtitle}</div>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
