import { useEffect, useRef } from "react";
import L from "leaflet";

export default function MapViewListing({address}) {
    const mapRef = useRef(null);
    const containerRef = useRef(null);

    useEffect(() => {
        async function init() {
            // Basic geocoding using Nominatim API
            const res = await fetch(
                `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
                address
                )}&format=json&limit=1`
            );
            const data = await res.json();
            if (!data.length) return;

            const { lat, lng } = data[0];

            //create map
            mapRef.current = L.map(containerRef.current).setView([lat, lng], 15);

            //add tiles
            L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
                maxZoom: 19,
            }).addTo(mapRef.current);

            //marker
            L.marker([lat, lng]).addTo(mapRef.current);
        }

        init();

        // Cleanup
        return () => {
            if (mapRef.current) {
                mapRef.current.remove();
            }
        };
        }, [address]);

    return (
        <div
        ref={containerRef}
        style={{
            height: "200px",
            width: "100%",
            borderRadius: "8px",
            overflow: "hidden",
            }}
        />
    )
}