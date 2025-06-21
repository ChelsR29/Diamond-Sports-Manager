import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ManagePlayers from "../components/managePlayers"; // 👈 import the component
import "./Profile.css";

function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [teamName, setTeamName] = useState("");
  const [showTeamPrompt, setShowTeamPrompt] = useState(false);
  const [newTeamName, setNewTeamName] = useState("");
  const [showManagePlayers, setShowManagePlayers] = useState(false); // 👈 toggle for component

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch("http://localhost:5001/api/profile", {
          method: "GET",
          credentials: "include",
        });

        if (res.status === 401) {
          navigate("/login");
        } else {
          const data = await res.json();
          setUser(data);

          if (data.role === "coach") {
            if (!data.teamId) {
              setShowTeamPrompt(true);
            } else {
              const teamRes = await fetch(`http://localhost:5001/api/team/${data.teamId}`, {
                method: "GET",
                credentials: "include",
              });
              const teamData = await teamRes.json();
              setTeamName(teamData.name);
            }
          }
        }
      } catch (err) {
        console.error("Auth error", err);
        navigate("/login");
      }
    };

    fetchProfile();
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await fetch("http://localhost:5001/api/logout", {
        method: "POST",
        credentials: "include",
      });
      navigate("/");
    } catch (err) {
      console.error("Logout failed", err);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete your account?")) return;
    try {
      await fetch("http://localhost:5001/api/delete-account", {
        method: "DELETE",
        credentials: "include",
      });
      navigate("/");
    } catch (err) {
      console.error("Account deletion failed", err);
    }
  };

  const handleCreateTeam = async () => {
    try {
      const res = await fetch("http://localhost:5001/api/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name: newTeamName }),
      });

      const data = await res.json();
      if (res.ok) {
        setTeamName(data.name);
        setShowTeamPrompt(false);
      } else {
        console.error(data.error);
      }
    } catch (err) {
      console.error("Team creation failed", err);
    }
  };

  if (!user) return null;

  return (
    <div className="profile-page">
      <header className="profile-header">
        <h1 className="profile-title">DIAMOND SPORTS MANAGER</h1>
        <nav className="profile-nav">
          <a href="/" className="homepage-link">Home</a>
          <button onClick={handleLogout} className="homepage-link logout-button">Logout</button>
        </nav>
      </header>
      <main className="profile-main">
        {user.role === "coach" && showTeamPrompt ? (
          <div className="team-prompt">
            <h2>Welcome, {user.username}!</h2>
            <p>You don't have a team yet. Create one to get started.</p>
            <input
              type="text"
              placeholder="Enter team name"
              value={newTeamName}
              onChange={(e) => setNewTeamName(e.target.value)}
            />
            <button onClick={handleCreateTeam}>Create Team</button>
          </div>
        ) : (
          <>
            {/* TEAM NAME ABOVE EVERYTHING */}
            <div className="team-title-wrapper">
              <h2 className="team-title">Manage {teamName}</h2>
            </div>

            {/* INLINE LAYOUT */}
            <div className="profile-layout">
              <div className="sidebar">
                <button className="sidebar-button" onClick={() => setShowManagePlayers(!showManagePlayers)}>
                  {showManagePlayers ? "Close Manage Players" : "Manage Players"}
                </button>
                <button className="sidebar-button" onClick={() => navigate("/manage-lineups")}>Manage Lineups</button>
                <button className="sidebar-button delete" onClick={handleDelete}>Delete Account</button>
              </div>

              <div className="profile-content">
                {showManagePlayers ? (
                  <ManagePlayers teamId={user?.teamId} />
                ) : (
                  <div className="placeholder-image">
                    <p>Placeholder Image</p>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default Profile;


