
import {
  Map, Compass, Heart, Clock,
  Route, Bookmark, Smile, Globe
} from "lucide-react";

const categories = [
  { name: "All Stories", icon: Globe },
  { name: "Memories", icon: Heart },
  { name: "Peaceful Places", icon: Smile },
  { name: "Hidden Gems", icon: Compass },
  { name: "Experiences", icon: Map }
];

function Sidebar({
  category,
  setCategory,
  onExploreMap,
  onDiscover,
  onMoodMap,
  onSavedPlaces
}) {
  return (
    <aside className="sidebar">
      <div className="sidebar-section">
        <p className="sidebar-heading">EXPLORE</p>

        <button className="side-link active" onClick={onExploreMap}>
          <Map size={19} /> Explore Map
        </button>

        <button className="side-link" onClick={onDiscover}>
          <Compass size={19} /> Discover
        </button>

        <button className="side-link" onClick={onMoodMap}>
          <Smile size={19} /> MoodMap
        </button>
      </div>

      <div className="sidebar-section">
        <p className="sidebar-heading">YOUR WORLD</p>

        <button className="side-link" onClick={onSavedPlaces}>
          <Bookmark size={19} /> Saved Places
        </button>

        <button className="side-link" disabled title="Coming soon">
          <Clock size={19} /> Time Travel
          <small>Coming soon</small>
        </button>

        <button className="side-link" disabled title="Coming soon">
          <Route size={19} /> Echo Trails
          <small>Coming soon</small>
        </button>
      </div>

      <div className="sidebar-section">
        <p className="sidebar-heading">CATEGORIES</p>

        {categories.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.name}
              onClick={() => setCategory(item.name)}
              className={`side-link ${
                category === item.name ? "selected" : ""
              }`}
            >
              <Icon size={18} />
              {item.name}
            </button>
          );
        })}
      </div>

      <div className="sidebar-bottom">
        <div className="community-card">
          <Globe size={23} />
          <h4>Explore together</h4>
          <p>Every place has a story waiting to be discovered.</p>
        </div>
        <p className="sidebar-footer">EchoMap © 2026</p>
      </div>
    </aside>
  );
}

export default Sidebar;
