import React from "react";
import styles from "./HomePage.module.css";
import NavBar from "../../components/NavBar/NavBar";
import { Link } from 'react-router-dom';

import { useState, useEffect } from 'react';

export default function HomePage() {
  // 1. Use useState to create a state variable for your listings
  //    This is the *correct* way to make a variable "global" within the component
  const [globalLists, setGlobalLists] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const url = 'https://aptitude.cse.buffalo.edu/CSE442/2025-Fall/cse-442d/backend/get_homepage.php';

  // 2. Wrap the fetch logic in useEffect to run it once when the component mounts
  useEffect(() => {
    async function fetchListings() {
      try {
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const listings = await response.json();

        // Map the fetched data to your desired format
        const fetchedListings = listings.map(item => ({
          price: item.rent,
          title: item.title,
          // Use optional chaining just in case image_paths is null/undefined
          img: item.image_paths?.[0] || "https://aptitude.cse.buffalo.edu/CSE442/2025-Fall/cse-442d/uploads/postPhotos/noImage.jpg", //Make sure this actually works

          bathrooms: item.bath || "",

          bedrooms: item.bed,

          address: item.addr,

          pageLink: item.post_id,
          
        }));

        // 3. Assign the value using the state setter function
        //    This tells React to re-render the component with the new data.
        setGlobalLists(fetchedListings);
        console.log("Listings successfully set in state:", fetchedListings);
        
      } catch (error) {
        console.error("Could not fetch or parse listings:", error);
      } finally {
        // Stop loading whether successful or not
        setIsLoading(false);
      }
    }

    fetchListings();
  }, []); // The empty array [] ensures this runs only ONCE after the initial render

  // --- Component's render logic ---

  if (isLoading) {
    return <div>Loading listings...</div>;
  }  



  // demo data – swap with real listings later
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
        {globalLists.map((l, i) => (
          <article key={i} className={styles.card}>
            <div className={styles.price}>${l.price}/month</div>
            <div className={styles.imageWrap}>
              <Link to={`/houseListing/${l.pageLink}`}>
              <img src={l.img} alt={l.title} />
              </Link>
            </div>
            <div className={styles.meta}>
              <div className={styles.title}>{l.bedrooms} bed, {l.bathrooms} bath apartment</div>
              <div className={styles.subtitle}>{l.address}</div>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
