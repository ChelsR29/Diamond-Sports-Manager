import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation } from "@apollo/client";
import { GET_ME, GET_LINEUPS } from "../utils/queries";
import {
  CREATE_TEAM,
  LOGOUT,
  DELETE_ACCOUNT,
} from "../utils/mutations";
import ManagePlayers from "../components/managePlayers";
import ManageLineups from "../components/manageLineups";
import "./profile.css";

function Profile() {
  const navigate = useNavigate();
  const [newTeamName, setNewTeamName] = useState("");
  const [showManagePlayers, setShowManagePlayers] = useState(false);
  const [showManageLineups, setShowManageLineups] = useState(false);
  const [selectedLineup, setSelectedLineup] = useState(null);


  const { data, loading, error, refetch } = useQuery(GET_ME, {
    fetchPolicy: "network-only",
  });

  const user = data?.me;
  const teamName = user?.team?.name || "Team";
  const hasTeam = Boolean(user?.teamId);

  useEffect(() => {
    if (error?.message.includes("Unauthorized")) {
      navigate("/login");
    }
  }, [error, navigate]);

  useEffect(() => {
    if (user?.role === "player") {
      navigate("/team-dashboard");
    }
  }, [user, navigate]);

  const {
    data: lineupData,
    loading: lineupLoading,
    error: lineupError,
    refetch: refetchLineups,
  } = useQuery(GET_LINEUPS, {
    variables: { teamId: user?.teamId },
    skip: !user?.teamId,
    fetchPolicy: "network-only",
  });

  const [createTeamMutation] = useMutation(CREATE_TEAM);
  const [logoutMutation] = useMutation(LOGOUT);
  const [deleteAccountMutation] = useMutation(DELETE_ACCOUNT);


  useEffect(() => {
    if (error?.message.includes("Unauthorized")) {
      navigate("/login");
    }
  }, [error, navigate]);

  const handleLogout = async () => {
    try {
      await logoutMutation();
      navigate("/");
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete your account?")) return;
    try {
      await deleteAccountMutation();
      navigate("/");
    } catch (err) {
      console.error("Account deletion failed:", err);
    }
  };

  const handleCreateTeam = async () => {
    try {
      const { data } = await createTeamMutation({
        variables: { name: newTeamName },
      });

      if (data?.createTeam) {
        await refetch();
        setNewTeamName("");
      }
    } catch (err) {
      console.error("Team creation failed:", err);
    }
  };

  const toggleManagePlayers = () => {
    setShowManagePlayers((prev) => !prev);
    if (!showManagePlayers) setShowManageLineups(false);
  };

  const toggleManageLineups = () => {
    setShowManageLineups((prev) => !prev);
    if (!showManageLineups) setShowManagePlayers(false);
  };

  const formatLineupDate = (dateString) => {
  if (!dateString) return "No date";

  const date = new Date(`${dateString}T00:00:00`);

    return date.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  if (loading) return <p>Loading profile...</p>;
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
        {user.role === "coach" && !hasTeam ? (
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
            <div className="team-title-wrapper">
              <h2 className="team-title">Manage {teamName}</h2>
            </div>

            <div className="profile-layout">
              <div className="sidebar">
                <button className="sidebar-button" onClick={toggleManagePlayers}>
                  {showManagePlayers ? "Close Manage Players" : "Manage Players"}
                </button>
                <button className="sidebar-button" onClick={toggleManageLineups}>
                  {showManageLineups ? "Close Manage Lineups" : "Manage Lineups"}
                </button>
                <button className="sidebar-button delete" onClick={handleDelete}>
                  Delete Account
                </button>
              </div>
              <div className="profile-content">
                {showManagePlayers ? (
                  <ManagePlayers teamId={user.teamId} />
                ) : showManageLineups ? (
                  <ManageLineups
                    teamId={user.teamId}
                    selectedLineup={selectedLineup}
                    setSelectedLineup={setSelectedLineup}
                  />
                ) : (
                  <div className="lineup-list-section">
                    <h3 className="section-title">Saved Lineups</h3>

                    {lineupLoading ? (
                      <p>Loading lineups...</p>
                    ) : lineupError ? (
                      <p>Error loading lineups: {lineupError.message}</p>
                    ) : lineupData?.lineups.length === 0 ? (
                      <p>No lineups saved yet.</p>
                    ) : (
                      <ul className="lineup-list">
                        {[...lineupData.lineups]
                          .sort((a, b) => new Date(b.gameDate) - new Date(a.gameDate))
                          .map((lineup) => (
                          <li
                            key={lineup._id}
                            className="lineup-item"
                          >
                            <details>
                              <summary onClick={(e) => e.stopPropagation()}>
                                <strong>{formatLineupDate(lineup.gameDate)}</strong>
                              </summary>

                              <ul className="lineup-preview">
                                {lineup.battingLineup.map((slot, idx) => (
                                  <li key={idx}>
                                    {idx + 1}. {slot.name} — {slot.battingRole || slot.fieldPosition || "—"}
                                  </li>
                                ))}
                              </ul>

                              <button
                                className="edit-lineup-button"
                                onClick={(e) => {
                                  e.stopPropagation();

                                  setSelectedLineup(lineup);
                                  setShowManageLineups(true);
                                  setShowManagePlayers(false);
                                }}
                              >
                                Edit Lineup
                              </button>
                            </details>
                          </li>
                        ))}
                      </ul>
                    )}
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




