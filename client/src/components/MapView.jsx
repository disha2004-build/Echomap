
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup
} from "react-leaflet";

import "leaflet/dist/leaflet.css";

function MapView({ stories }) {
  return (
    <div className="map-container">
      <MapContainer
        center={[20, 0]}
        zoom={2}
        scrollWheelZoom={true}
        className="leaflet-map"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {stories.map((story) => (
          <Marker
            key={story.id}
            position={story.coordinates}
          >
            <Popup>
              <strong>{story.title}</strong>
              <br />
              {story.location}
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      <div className="map-label">
        <span className="live-dot"></span>
        Exploring stories around the world
      </div>
    </div>
  );
}

export default MapView;
