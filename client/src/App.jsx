
import { Routes, Route, Navigate } from "react-router-dom";

import Explore from "./pages/Explore";
import Login from "./pages/Login";
import Register from "./pages/Register";
import CreateStory from "./pages/CreateStory";
import Profile from "./pages/Profile";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicProfile from "./pages/PublicProfile";
import Notifications from "./pages/Notifications";
function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
      
        <Route path="/explore" element={<Explore />} />
        <Route path="/create-story" element={<CreateStory />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/users/:userId" element={<PublicProfile />} />
        <Route path="/notifications" element={<Notifications />} />
      </Route>
    </Routes>
  );
}

export default App;
