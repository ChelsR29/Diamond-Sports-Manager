// src/pages/Profile.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Profile.css";

function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (!storedUser) {
      navigate("/login");
    } else {
      setUser(storedUser);
    }
  }, [navigate]);

  if (!user) return null;

  return (
    <div className="profile-page">
      <header className="homepage-header">
        <h1 className="homepage-title">LINEUP MANAGER</h1>
        <div className="homepage-nav">
          <a href="/" className="homepage-link">Home</a>
        </div>
      </header>

      <main className="profile-main">
        <div className="profile-card">
          <h2>Welcome, {user.username}!</h2>
          <p>Role: <strong>{user.role}</strong></p>
          {user.role === "player" && (
            <>
              <p>Team ID: {user.teamId}</p>
              <p>Player Name: {user.playerName}</p>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default Profile;
