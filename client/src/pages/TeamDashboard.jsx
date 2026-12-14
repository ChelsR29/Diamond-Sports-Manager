import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useApolloClient } from "@apollo/client";
import { GET_ME, GET_LINEUPS, GET_TEAM_PLAYERS } from "../utils/queries";
import { LOGOUT } from "../utils/mutations";
import "./TeamDashboard.css";

function TeamDashboard() {
  const navigate = useNavigate();
  const client = useApolloClient();

  const [expandedLineupId, setExpandedLineupId] = useState(null);
  const [teamRosterOpen, setTeamRosterOpen] = useState(true);
  const [rosterSort, setRosterSort] = useState("number");
  const [rosterPlayerIndex, setRosterPlayerIndex] = useState(0);
  const [postedLineupsOpen, setPostedLineupsOpen] = useState(true);

  const [logoutMutation] = useMutation(LOGOUT, {
    context: {
      credentials: "include",
    },
  });

  const {
    data: meData,
    loading: meLoading,
    error: meError,
  } = useQuery(GET_ME, {
    fetchPolicy: "cache-and-network",
    context: {
      credentials: "include",
    },
  });

  const user = meData?.me;

  const {
    data: playersData,
    loading: playersLoading,
    error: playersError,
  } = useQuery(GET_TEAM_PLAYERS, {
    variables: {
      teamId: user?.teamId,
    },
    skip: !user?.teamId,
    fetchPolicy: "cache-and-network",
    context: {
      credentials: "include",
    },
  });

  const {
    data: lineupData,
    loading: lineupsLoading,
    error: lineupsError,
  } = useQuery(GET_LINEUPS, {
    variables: {
      teamId: user?.teamId,
    },
    skip: !user?.teamId,
    fetchPolicy: "cache-and-network",
    context: {
      credentials: "include",
    },
  });

  const handleLogout = async () => {
    try {
      await logoutMutation();
      await client.clearStore();

      navigate("/");
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  const toggleLineup = (lineupId) => {
    setExpandedLineupId((prev) => (prev === lineupId ? null : lineupId));
  };

  const handleRosterSortChange = (event) => {
    setRosterSort(event.target.value);

    // Return the mobile carousel to the first card in the newly sorted roster.
    setRosterPlayerIndex(0);
  };

  const getPlayerSpot = (lineup) => {
    const loggedInPlayerId = normalizeId(user?.playerId);

    return lineup.battingLineup?.find((slot) => {
      const lineupPlayerId = normalizeId(slot.playerId);

      return lineupPlayerId === loggedInPlayerId;
    });
  };

  if (meLoading) return <p>Loading dashboard...</p>;

  if (meError) {
    return <p>Error loading your account.</p>;
  }

  if (!user || user.role !== "player") {
    return <p>You must be logged in as a player to view this page.</p>;
  }

  if (playersLoading || lineupsLoading) {
    return <p>Loading player profile...</p>;
  }

  if (playersError) {
    return <p>Error loading player profile.</p>;
  }

  if (lineupsError) {
    return <p>Error loading team lineups.</p>;
  }

  const players = playersData?.teamPlayers || [];
  const lineups = lineupData?.lineups || [];

  const playerProfile = players.find(
    (player) => normalizeId(player._id) === normalizeId(user.playerId)
  );

  // Apply the player's selected roster order to both desktop and mobile views.
  const sortedPlayers = [...players].sort((a, b) =>
    sortRosterPlayers(a, b, rosterSort)
  );

  const sortedLineups = [...lineups].sort(
    (a, b) => new Date(b.gameDate) - new Date(a.gameDate)
  );

  const latestLineup = sortedLineups[0];
  const latestPlayerSpot = latestLineup ? getPlayerSpot(latestLineup) : null;

  return (
    <div className="team-dashboard-page">
      <header className="player-header">
        <h1 className="player-title">DIAMOND SPORTS MANAGER</h1>

        <nav className="player-nav">
          <a href="/" className="player-homepage-link">
            Home
          </a>

          <button
            type="button"
            onClick={handleLogout}
            className="player-homepage-link player-logout-button"
          >
            Logout
          </button>
        </nav>
      </header>

      <main className="player-dashboard-main">
        <section className="player-profile-card">
          <div className="player-profile-banner"></div>

          <div className="player-profile-content">
            <div className="player-avatar">
              {getInitials(playerProfile?.name || user.username)}
            </div>

            <div className="player-profile-main-info">
              <div>
                <h2>{playerProfile?.name || user.username}</h2>

                <p className="player-username">@{user.username}</p>

                <p className="player-team-name">
                  {user.team?.name || "Team not available"}
                </p>
              </div>

              <div className="player-profile-badges">
                {hasDisplayValue(playerProfile?.number) && (
                  <span className="profile-badge">
                    #{playerProfile.number}
                  </span>
                )}

                {formatPositions(playerProfile?.position).map((position) => (
                  <span key={position} className="profile-badge">
                    {position}
                  </span>
                ))}
              </div>
            </div>

            <div className="player-stats-grid">
              <StatCard label="AVG" value={formatBattingAverage(playerProfile?.battingAverage)} />
              <StatCard label="H" value={playerProfile?.hits ?? 0} />
              <StatCard label="HR" value={playerProfile?.homeruns ?? 0} />
              <StatCard label="RBI" value={playerProfile?.rbis ?? 0} />
            </div>

            <div className="latest-assignment-card">
              <span className="latest-assignment-label">Latest Assignment</span>

              {latestLineup ? (
                latestPlayerSpot ? (
                  <>
                    <strong>
                      Batting {latestPlayerSpot.battingOrder}
                    </strong>

                    <span>
                      {formatGameDate(latestLineup.gameDate)}
                    </span>
                  </>
                ) : (
                  <>
                    <strong>Not listed in latest lineup</strong>
                    <span>{formatGameDate(latestLineup.gameDate)}</span>
                  </>
                )
              ) : (
                <>
                  <strong>No lineup posted yet</strong>
                  <span>Check back after your coach posts a lineup.</span>
                </>
              )}
            </div>
          </div>
        </section>
        
        <section
          className={
            postedLineupsOpen
              ? "player-lineups-section"
              : "player-lineups-section lineups-section-collapsed"
          }
        >
            <button
                type="button"
                className="collapsible-section-header"
                onClick={() => setPostedLineupsOpen((prev) => !prev)}
                aria-expanded={postedLineupsOpen}
            >
                <div className="player-section-heading">
                <h2>Posted Lineups</h2>

                <p>
                    View your coach’s posted lineups and your assigned spot.
                </p>
                </div>

                <span className="section-toggle-icon">
                {postedLineupsOpen ? "−" : "+"}
                </span>
            </button>

            {postedLineupsOpen && (
                <>
                {sortedLineups.length === 0 ? (
                    <div className="empty-lineups-card">
                    <h3>No lineups posted yet</h3>
                    <p>Your coach has not posted any lineups for your team.</p>
                    </div>
                ) : (
                    <div className="player-lineup-list">
                    {sortedLineups.map((lineup) => {
                        const isExpanded = expandedLineupId === lineup._id;
                        const playerSpot = getPlayerSpot(lineup);

                        return (
                        <div key={lineup._id} className="player-lineup-card">
                            <div className="lineup-card-summary">
                            <div>
                                <h3>{formatGameDate(lineup.gameDate)}</h3>
                            </div>

                            <button
                                type="button"
                                className="view-lineup-button"
                                onClick={() => toggleLineup(lineup._id)}
                            >
                                {isExpanded ? "Hide Lineup" : "View Lineup"}
                            </button>
                            </div>

                            <div className="player-spot-preview">
                            {playerSpot ? (
                                <>
                                <span className="spot-label">Your Spot</span>

                                <strong>
                                    Batting {playerSpot.battingOrder}
                                </strong>

                                {playerSpot.battingRole && (
                                    <span className="spot-role">
                                    {playerSpot.battingRole}
                                    </span>
                                )}
                                </>
                            ) : (
                                <>
                                <span className="spot-label">Your Spot</span>
                                <strong>Not listed in this lineup</strong>
                                </>
                            )}
                            </div>

                            {isExpanded && (
                            <div className="player-batting-lineup-table">
                                <div className="player-batting-lineup-header">
                                <span>Order</span>
                                <span>Player</span>
                                <span>Role</span>
                                <span>Position</span>
                                </div>

                                {lineup.battingLineup?.map((slot) => (
                                <div
                                    key={`${lineup._id}-${slot.battingOrder}`}
                                    className={
                                    normalizeId(slot.playerId) === normalizeId(user.playerId)
                                        ? "player-batting-lineup-row current-player-row"
                                        : "player-batting-lineup-row"
                                    }
                                >
                                    <span>{slot.battingOrder}</span>
                                    <span>{slot.name || "Empty"}</span>
                                    <span>{slot.battingRole || "-"}</span>
                                    <span>{slot.fieldPosition || "-"}</span>
                                </div>
                                ))}
                            </div>
                            )}
                        </div>
                        );
                    })}
                    </div>
                )}
                </>
            )}
        </section>
        
        <section
          className={
            teamRosterOpen
              ? "team-roster-section"
              : "team-roster-section roster-section-collapsed"
          }
        >
          <button
            type="button"
            className="collapsible-section-header"
            onClick={() => setTeamRosterOpen((prev) => !prev)}
            aria-expanded={teamRosterOpen}
            aria-controls="team-roster-content"
          >
            <div className="player-section-heading">
              <h2>Team Roster</h2>

              <p>
                {sortedPlayers.length} {sortedPlayers.length === 1 ? "player" : "players"}
                {" • "}View jersey numbers, positions, and season stats.
              </p>
            </div>

            <span className="section-toggle-icon" aria-hidden="true">
              {teamRosterOpen ? "−" : "+"}
            </span>
          </button>

          {teamRosterOpen && (
            <div id="team-roster-content">
              {sortedPlayers.length === 0 ? (
                <div className="empty-roster-card">
                  <h3>No players on the roster yet</h3>
                  <p>Your coach has not added any players to this team.</p>
                </div>
              ) : (
                <>
                  <div className="roster-sort-toolbar">
                    <label htmlFor="roster-sort">Sort By</label>

                    <select
                      id="roster-sort"
                      className="roster-sort-select"
                      value={rosterSort}
                      onChange={handleRosterSortChange}
                    >
                      <option value="number">Jersey Number</option>
                      <option value="battingAverage">Batting Average: High to Low</option>
                      <option value="hits">Hits: High to Low</option>
                      <option value="homeruns">Home Runs: High to Low</option>
                      <option value="rbis">RBIs: High to Low</option>
                    </select>
                  </div>

                  <div
                    className="team-roster-grid"
                    role="list"
                    aria-label="Team roster"
                  >
                    {sortedPlayers.map((player) => (
                      <RosterCard
                        key={player._id}
                        player={player}
                        isCurrentPlayer={
                          normalizeId(player._id) === normalizeId(user.playerId)
                        }
                      />
                    ))}
                  </div>

                  <div className="mobile-roster-carousel">
                    <div className="mobile-roster-card-window" role="list" aria-live="polite">
                      <RosterCard
                        player={
                          sortedPlayers[rosterPlayerIndex % sortedPlayers.length]
                        }
                        isCurrentPlayer={
                          normalizeId(
                            sortedPlayers[rosterPlayerIndex % sortedPlayers.length]?._id
                          ) === normalizeId(user.playerId)
                        }
                      />
                    </div>

                    <div className="roster-carousel-controls">
                      <button
                        type="button"
                        className="roster-carousel-arrow"
                        onClick={() =>
                          setRosterPlayerIndex((currentIndex) =>
                            (currentIndex - 1 + sortedPlayers.length) %
                            sortedPlayers.length
                          )
                        }
                        disabled={sortedPlayers.length <= 1}
                        aria-label="View previous player"
                      >
                        ←
                      </button>

                      <span className="roster-carousel-counter">
                        {(rosterPlayerIndex % sortedPlayers.length) + 1} of{" "}
                        {sortedPlayers.length}
                      </span>

                      <button
                        type="button"
                        className="roster-carousel-arrow"
                        onClick={() =>
                          setRosterPlayerIndex((currentIndex) =>
                            (currentIndex + 1) % sortedPlayers.length
                          )
                        }
                        disabled={sortedPlayers.length <= 1}
                        aria-label="View next player"
                      >
                        →
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

function RosterCard({ player, isCurrentPlayer }) {
  const positions = formatPositions(player?.position);

  return (
    <article
      className={
        isCurrentPlayer
          ? "roster-player-card current-roster-player-card"
          : "roster-player-card"
      }
      role="listitem"
    >
      <div className="roster-card-banner">
        <span className="roster-card-jersey">
          {formatJerseyNumber(player?.number)}
        </span>

        {isCurrentPlayer && (
          <span className="roster-you-badge">You</span>
        )}
      </div>

      <div className="roster-card-body">
        <div className="roster-player-avatar" aria-hidden="true">
          {getInitials(player?.name)}
        </div>

        <h3>{player?.name || "Unnamed Player"}</h3>

        <div className="roster-position-list" aria-label="Player positions">
          {positions.length > 0 ? (
            positions.map((position) => (
              <span
                key={`${player?._id}-${position}`}
                className="roster-position-badge"
              >
                {position}
              </span>
            ))
          ) : (
            <span className="roster-position-badge roster-position-unassigned">
              Position TBD
            </span>
          )}
        </div>

        <div className="roster-card-stats">
          <div>
            <strong>{formatBattingAverage(player?.battingAverage)}</strong>
            <span>AVG</span>
          </div>

          <div>
            <strong>{player?.hits ?? 0}</strong>
            <span>H</span>
          </div>

          <div>
            <strong>{player?.homeruns ?? 0}</strong>
            <span>HR</span>
          </div>

          <div>
            <strong>{player?.rbis ?? 0}</strong>
            <span>RBI</span>
          </div>
        </div>
      </div>
    </article>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="player-stat-card">
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}

function normalizeId(value) {
  if (!value) return "";

  if (typeof value === "string") return value;

  if (typeof value === "object") {
    return value._id || value.id || "";
  }

  return String(value);
}

function formatGameDate(gameDate) {
  if (!gameDate) return "Game Date TBD";

  const date = new Date(`${gameDate}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return gameDate;
  }

  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function formatBattingAverage(value) {
  if (value === null || value === undefined || value === "") {
    return ".000";
  }

  const number = Number(value);

  if (Number.isNaN(number)) {
    return value;
  }

  if (number < 1) {
    return number.toFixed(3).replace(/^0/, "");
  }

  return String(number);
}

function formatPositions(positions) {
  if (!positions) return [];

  if (Array.isArray(positions)) {
    return positions.filter(Boolean);
  }

  return [positions];
}


function hasDisplayValue(value) {
  return value !== null && value !== undefined && value !== "";
}

function formatJerseyNumber(value) {
  return hasDisplayValue(value) ? `#${value}` : "—";
}

function sortRosterPlayers(a, b, sortBy) {
  if (sortBy !== "number") {
    const statDifference = getNumericValue(b?.[sortBy]) - getNumericValue(a?.[sortBy]);

    if (statDifference !== 0) {
      return statDifference;
    }
  }

  // Jersey number and player name act as consistent tie-breakers for stats.
  return sortPlayersByJerseyThenName(a, b);
}

function sortPlayersByJerseyThenName(a, b) {
  const aHasNumber =
    hasDisplayValue(a?.number) && !Number.isNaN(Number(a.number));
  const bHasNumber =
    hasDisplayValue(b?.number) && !Number.isNaN(Number(b.number));

  if (aHasNumber && bHasNumber && Number(a.number) !== Number(b.number)) {
    return Number(a.number) - Number(b.number);
  }

  if (aHasNumber !== bHasNumber) {
    return aHasNumber ? -1 : 1;
  }

  return (a?.name || "").localeCompare(b?.name || "", undefined, {
    sensitivity: "base",
  });
}

function getNumericValue(value) {
  const number = Number(value);

  return Number.isFinite(number) ? number : 0;
}

function getInitials(name) {
  if (!name) return "P";

  return name
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default TeamDashboard;