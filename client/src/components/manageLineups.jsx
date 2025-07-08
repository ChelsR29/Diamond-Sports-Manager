import React, { useState, useEffect } from "react";
import { useQuery } from "@apollo/client";
import { GET_TEAM_PLAYERS } from "../utils/queries";
import "./manageLineups.css";

function ManageLineups({ teamId }) {
  const { data, loading, error } = useQuery(GET_TEAM_PLAYERS, {
    variables: { teamId },
    fetchPolicy: "network-only",
    context: { credentials: "include" },
  });

  const players = data?.teamPlayers || [];

  const [battingLineup, setBattingLineup] = useState(
    Array(9).fill({ playerId: "", name: "", position: "" })
  );

  useEffect(() => {
    console.log("Fetched players:", players);
  }, [players]);

  const handleLineupChange = (index, playerId) => {
    const selectedPlayer = players.find((p) => p._id === playerId);
    if (!selectedPlayer) return;

    const updatedLineup = [...battingLineup];
    updatedLineup[index] = {
      playerId: selectedPlayer._id,
      name: selectedPlayer.name,
      position: selectedPlayer.position?.join(", ") || "",
    };
    setBattingLineup(updatedLineup);
  };

  if (loading) return <p>Loading players...</p>;
  if (error) return <p>Error loading players: {error.message}</p>;

  return (
    <div className="lineup-container p-4">
      {/* Field Diagram */}
      <section className="field-diagram my-6">
        <p className="text-center font-bold mb-2">Field Positions</p>
        <div className="relative w-full aspect-square max-w-[600px] mx-auto border bg-green-100">
          <div className="position-box" style={{ top: "45%", left: "50%" }}>P</div>
          <div className="position-box" style={{ top: "60%", left: "50%" }}>C</div>
          <div className="position-box" style={{ top: "20%", left: "10%" }}>LF</div>
          <div className="position-box" style={{ top: "10%", left: "50%" }}>CF</div>
          <div className="position-box" style={{ top: "20%", left: "90%" }}>RF</div>
          <div className="position-box" style={{ top: "70%", left: "25%" }}>3B</div>
          <div className="position-box" style={{ top: "75%", left: "40%" }}>SS</div>
          <div className="position-box" style={{ top: "75%", left: "60%" }}>2B</div>
          <div className="position-box" style={{ top: "70%", left: "75%" }}>1B</div>
        </div>
      </section>

      {/* Batting Lineup */}
      <section className="lineup-section">
        <h3 className="section-title">Batting Lineup</h3>
        <div className="grid grid-cols-3 gap-2">
          {battingLineup.map((slot, index) => (
            <React.Fragment key={index}>
              <input className="input" readOnly value={index + 1} />
              <select
                className="input"
                value={slot.playerId}
                onChange={(e) => handleLineupChange(index, e.target.value)}
              >
                <option value="">Select Player</option>
                {players.map((player) => (
                  <option key={player._id} value={player._id}>
                    #{player.number} {player.name}
                  </option>
                ))}
              </select>
              <input
                className="input"
                readOnly
                value={slot.position}
                placeholder="POS"
              />
            </React.Fragment>
          ))}
        </div>
      </section>

      {/* Bench / Subs */}
      <section className="lineup-section mt-6">
        <h3 className="section-title">Bench / Subs</h3>
        <div className="grid grid-cols-3 gap-2">
          {[...Array(5)].map((_, i) => (
            <React.Fragment key={i}>
              <input placeholder={`Bench ${i + 1}`} className="input" readOnly />
              <input placeholder="Player Name" className="input" />
              <input placeholder="POS" className="input" />
            </React.Fragment>
          ))}
        </div>
      </section>
    </div>
  );
}

export default ManageLineups;


