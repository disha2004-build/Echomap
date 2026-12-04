
import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMapEvents,
  useMap
} from "react-leaflet";
import { Search, MapPin } from "lucide-react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const markerIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

function MapClickHandler({ onLocationSelect }) {
  useMapEvents({
    click(e) {
      onLocationSelect(e.latlng.lat, e.latlng.lng);
    }
  });

  return null;
}

function MapController({ position }) {
  const map = useMap();

  useEffect(() => {
    map.flyTo(position, 14);
  }, [position, map]);

  return null;
}

function LocationPicker({ coordinates, setCoordinates }) {
  const [position, setPosition] = useState([
    coordinates.latitude,
    coordinates.longitude
  ]);

  const [search, setSearch] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setPosition([
      coordinates.latitude,
      coordinates.longitude
    ]);
  }, [coordinates.latitude, coordinates.longitude]);

  const handleLocationSelect = (place) => {
    const latitude = Number(place.latitude);
    const longitude = Number(place.longitude);

    setPosition([latitude, longitude]);

    setCoordinates({
      latitude,
      longitude,
      name: place.name || ""
    });

    setSearch(place.name || "");
    setResults([]);
    setError("");
  };

  const handleMapClick = async (latitude, longitude) => {
    setPosition([latitude, longitude]);
    setError("");

    // Save coordinates immediately, even if reverse search fails.
    setCoordinates({
      latitude,
      longitude,
      name: ""
    });

    try {
      const response = await fetch(
        `https://photon.komoot.io/reverse?lon=${longitude}&lat=${latitude}`
      );

      if (!response.ok) return;

      const data = await response.json();
      const properties = data.features?.[0]?.properties;

      if (properties) {
        const name = [
          properties.name,
          properties.city,
          properties.state,
          properties.country
        ]
          .filter(Boolean)
          .filter((value, index, array) => array.indexOf(value) === index)
          .join(", ");

        setCoordinates({
          latitude,
          longitude,
          name: name || "Selected map location"
        });

        setSearch(name || "Selected map location");
      } else {
        setSearch("Selected map location");
      }
    } catch (err) {
      console.error("Reverse location search error:", err);
      setSearch("Selected map location");
    }
  };

  const searchLocation = async () => {
    if (!search.trim()) {
      setError("Please enter a location to search.");
      return;
    }

    setSearching(true);
    setError("");
    setResults([]);

    try {
      const response = await fetch(
        `https://photon.komoot.io/api/?q=${encodeURIComponent(search)}&limit=5`
      );

      if (!response.ok) {
        throw new Error("Location search failed");
      }

      const data = await response.json();

      const places = data.features.map((item) => {
        const properties = item.properties;

        const name = [
          properties.name,
          properties.city,
          properties.state,
          properties.country
        ]
          .filter(Boolean)
          .filter((value, index, array) => array.indexOf(value) === index)
          .join(", ");

        return {
          name,
          latitude: item.geometry.coordinates[1],
          longitude: item.geometry.coordinates[0]
        };
      });

      setResults(places);

      if (places.length === 0) {
        setError("No locations found. Try another search.");
      }
    } catch (err) {
      console.error("Location search error:", err);
      setError("Unable to search locations. Please try again.");
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="location-picker">
      <p className="location-instruction">
        Search for a place or click anywhere on the map.
      </p>

      <div className="location-search">
        <Search size={19} />

        <input
          type="text"
          placeholder="Search Malpe Beach, Udupi, Manipal..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              searchLocation();
            }
          }}
        />

        <button
          type="button"
          disabled={searching}
          onClick={searchLocation}
        >
          {searching ? "Searching..." : "Search"}
        </button>
      </div>

      {results.length > 0 && (
        <div className="location-results">
          {results.map((place, index) => (
            <button
              type="button"
              key={`${place.latitude}-${place.longitude}-${index}`}
              className="location-result"
              onClick={() => handleLocationSelect(place)}
            >
              <MapPin size={17} />
              <span>{place.name}</span>
            </button>
          ))}
        </div>
      )}

      {error && (
        <p className="location-error">{error}</p>
      )}

      <MapContainer
        center={position}
        zoom={13}
        className="location-map"
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapClickHandler onLocationSelect={handleMapClick} />
        <MapController position={position} />

        <Marker position={position} icon={markerIcon} />
      </MapContainer>
    </div>
  );
}

export default LocationPicker;
