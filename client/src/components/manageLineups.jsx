import React, { useState, useEffect } from "react";
import { useQuery, useMutation } from "@apollo/client";
import { GET_TEAM_PLAYERS } from "../utils/queries";
import {
  SAVE_LINEUP,
  UPDATE_LINEUP,
  DELETE_LINEUP,
} from "../utils/mutations";
import "./manageLineups.css";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";

function ManageLineups({ teamId, selectedLineup, setSelectedLineup }) {
  const { data, loading, error } = useQuery(GET_TEAM_PLAYERS, {
    variables: { teamId },
    fetchPolicy: "network-only",
    context: { credentials: "include" },
  });

  const players = data?.teamPlayers || [];
  const FIELD_POSITIONS = ["P", "C", "1B", "2B", "3B", "SS", "LF", "CF", "RF"];

  const NON_FIELD_ROLES = ["DH", "PH", "PR", "UTIL"];

  const isFieldPosition = (position) => FIELD_POSITIONS.includes(position);

  const emptyLineup = Array(9).fill(null).map((_, index) => ({
    battingOrder: index + 1,
    playerId: "",
    name: "",
    battingRole: "",
    fieldPosition: "",
  }));
  const [battingLineup, setBattingLineup] = useState(emptyLineup);
  const [positionAssignments, setPositionAssignments] = useState({});
  const [gameDate, setGameDate] = useState("");
  const [draggedFrom, setDraggedFrom] = useState(null);
  const [selectedPosition, setSelectedPosition] = useState(null);
  const [positionCandidates, setPositionCandidates] = useState([]);
  const [selectedLineupId, setSelectedLineupId] = useState(selectedLineup?._id || "");
  const [usesDH, setUsesDH] = useState(false);

  useEffect(() => {
    if (selectedLineup && players.length > 0) {
      const hydratedLineup = selectedLineup.battingLineup.map((slot) => {
        const matchingPlayer = players.find((p) => p.name === slot.name);
        return {
          battingOrder: slot.battingOrder,
          playerId: matchingPlayer?._id || slot.playerId || "",
          name: slot.name,
          battingRole: slot.battingRole || "",
          fieldPosition: slot.fieldPosition || "",
        };
      });

      const rebuiltPositions = selectedLineup.positionAssignments
        ? { ...selectedLineup.positionAssignments }
        : {};

      hydratedLineup.forEach((slot) => {
        const assignedPosition = slot.fieldPosition?.trim();

        if (assignedPosition && slot.playerId) {
          rebuiltPositions[assignedPosition] = slot.playerId;
        }
      });

      setBattingLineup(hydratedLineup);
      setPositionAssignments(rebuiltPositions);
      setGameDate(selectedLineup.gameDate || "");
      setSelectedLineupId(selectedLineup._id);
      setUsesDH(selectedLineup.usesDH || false);
      setSelectedLineup(null);
    }
  }, [selectedLineup, players, setSelectedLineup]);

  const [saveLineup] = useMutation(SAVE_LINEUP, {
    context: { credentials: "include" },
  });
  const [updateLineup] = useMutation(UPDATE_LINEUP, {
    context: { credentials: "include" },
  });
  const [deleteLineup] = useMutation(DELETE_LINEUP, {
    context: { credentials: "include" },
  });
  const clearPlayerFromField = (playerId, assignments) => {
  const updated = { ...assignments };

    Object.keys(updated).forEach((pos) => {
      if (updated[pos] === playerId) {
        delete updated[pos];
      }
    });

    return updated;
  };

  const getCurrentDHPlayerId = () => {
    const dhSlot = battingLineup.find((slot) => slot.battingRole === "DH");
    return dhSlot?.playerId || "";
  };

  const resetLineupForm = () => {
    setBattingLineup(
      Array.from({ length: 9 }, (_, index) => ({
        battingOrder: index + 1,
        playerId: "",
        name: "",
        battingRole: "",
        fieldPosition: "",
      }))
    );

    setPositionAssignments({});
    setGameDate("");
    setUsesDH(false);
    setSelectedLineupId("");
    setSelectedPosition(null);
    setPositionCandidates([]);
  };

  // Handlers
  const handlePositionClick = (pos) => {
    const dhPlayerId = getCurrentDHPlayerId();

    const matchingPlayers = players.filter(
      (p) => p.position?.includes(pos) && p._id !== dhPlayerId
    );

    setSelectedPosition(pos);
    setPositionCandidates(matchingPlayers);
  };

  const handleToggleDH = (index) => {
    setBattingLineup((prevLineup) => {
      const updatedLineup = [...prevLineup];
      const slot = updatedLineup[index];

      if (!slot.playerId) {
        alert("Select a player before marking them as DH.");
        return prevLineup;
      }

      const isCurrentlyDH = slot.battingRole === "DH";

      // If unchecking DH
      if (isCurrentlyDH) {
        updatedLineup[index] = {
          ...slot,
          battingRole: slot.fieldPosition || "",
        };

        const stillHasDH = updatedLineup.some(
          (s, i) => i !== index && s.battingRole === "DH"
        );

        setUsesDH(stillHasDH);

        return updatedLineup;
      }

      // Clear any existing DH
      const existingDHIndex = updatedLineup.findIndex(
        (s) => s.battingRole === "DH"
      );

      if (existingDHIndex !== -1) {
        updatedLineup[existingDHIndex] = {
          ...updatedLineup[existingDHIndex],
          battingRole: updatedLineup[existingDHIndex].fieldPosition || "",
        };
      }

      // Set this player as DH
      updatedLineup[index] = {
        ...slot,
        battingRole: "DH",
        fieldPosition: "",
      };

      setPositionAssignments((prevAssignments) =>
        clearPlayerFromField(slot.playerId, prevAssignments)
      );

      setUsesDH(true);

      return updatedLineup;
    });
  };

  const buildLineupInput = () => {
    const cleanedBattingLineup = battingLineup.map((slot, index) => ({
      battingOrder: index + 1,
      playerId: slot.playerId || "",
      name: slot.name || "",
      battingRole: slot.battingRole || "",
      fieldPosition: slot.fieldPosition || "",
    }));

    return {
      team: teamId,
      gameDate,
      usesDH,
      battingLineup: cleanedBattingLineup,
      positionAssignments,
    };
  };

  const handleSaveLineup = async () => {
    try {
      const lineupInput = buildLineupInput();

      const { data } = await saveLineup({
        variables: {
          input: lineupInput,
        },
      });

      const savedLineup = data.saveLineup;

      // The new lineup now exists, so switch into editing mode.
      setSelectedLineupId(savedLineup._id);

      console.log("✅ Lineup saved:", savedLineup);
      alert("Lineup saved successfully!");
    } catch (err) {
      console.error("❌ Error saving lineup:", err);
      alert("Failed to save lineup.");
    }
  };

  const handleUpdateLineup = async () => {
    try {
      if (!selectedLineupId) {
        alert("No lineup selected to update.");
        return;
      }

      const lineupInput = buildLineupInput();

      console.log("Lineup input being updated:", lineupInput);

      const { data } = await updateLineup({
        variables: {
          id: selectedLineupId,
          input: lineupInput,
        },
      });

      console.log("✅ Lineup updated:", data.updateLineup);
      alert("Lineup updated successfully!");
    } catch (err) {
      console.error("❌ Error updating lineup:", err);
      alert("Failed to update lineup.");
    }
  };

  const handleDeleteLineup = async () => {
    try {
      if (!selectedLineupId) {
        alert("No lineup selected to delete.");
        return;
      }

      const { data } = await deleteLineup({
        variables: {
          id: selectedLineupId,
        },
      });

      if (data.deleteLineup) {
        resetLineupForm();

        console.log("✅ Lineup deleted:", data.deleteLineup);
        alert("Lineup deleted successfully!");
      }
    } catch (err) {
      console.error("❌ Error deleting lineup:", err);
      alert("Failed to delete lineup.");
    }
  };

  const handleDrop = (e, toPos) => {
    e.preventDefault();

    if (!draggedFrom || draggedFrom === toPos) {
      setDraggedFrom(null);
      return;
    }

    setPositionAssignments((prevAssignments) => {
      const updatedAssignments = { ...prevAssignments };

      const draggedPlayerId = updatedAssignments[draggedFrom];
      const targetPlayerId = updatedAssignments[toPos];

      const dhPlayerId = getCurrentDHPlayerId();

      if (draggedPlayerId === dhPlayerId || targetPlayerId === dhPlayerId) {
        alert("The DH cannot be assigned to a field position.");
        return prevAssignments;
      }

      updatedAssignments[toPos] = draggedPlayerId;

      if (targetPlayerId) {
        updatedAssignments[draggedFrom] = targetPlayerId;
      } else {
        delete updatedAssignments[draggedFrom];
      }

      setBattingLineup((prevLineup) =>
        prevLineup.map((slot) => {
          if (slot.playerId === draggedPlayerId) {
            return { ...slot, fieldPosition: toPos, battingRole: toPos };
          }

          if (slot.playerId === targetPlayerId) {
            return { ...slot, fieldPosition: draggedFrom, battingRole: draggedFrom };
          }

          return slot;
        })
    );

    return updatedAssignments;
    });

    setDraggedFrom(null);
  };

  const getPositionStyle = (pos) => {
    const offsetX = 8; // Half of 100px width
    const offsetY = 3; // Half of 32px height

    const map = {
      P: { top: `calc(53% - ${offsetY}px)`, left: `calc(44% - ${offsetX}px)` },
      C: { top: `calc(78% - ${offsetY}px)`, left: `calc(44% - ${offsetX}px)` },
      LF: { top: `calc(22% - ${offsetY}px)`, left: `calc(12% - ${offsetX}px)` },
      CF: { top: `calc(8% - ${offsetY}px)`, left: `calc(44% - ${offsetX}px)` },
      RF: { top: `calc(22% - ${offsetY}px)`, left: `calc(72% - ${offsetX}px)` },
      "3B": { top: `calc(47% - ${offsetY}px)`, left: `calc(20% - ${offsetX}px)` },
      SS: { top: `calc(32% - ${offsetY}px)`, left: `calc(34% - ${offsetX}px)` },
      "2B": { top: `calc(32% - ${offsetY}px)`, left: `calc(56% - ${offsetX}px)` },
      "1B": { top: `calc(47% - ${offsetY}px)`, left: `calc(68% - ${offsetX}px)` },
    };

    return map[pos] || { top: `calc(50% - ${offsetY}px)`, left: `calc(50% - ${offsetX}px)` };
  };

  const usedPlayerIds = new Set([
    ...battingLineup.map((slot) => slot.playerId).filter(Boolean),
    ...Object.values(positionAssignments).filter(Boolean),
  ]);

  const benchPlayers = players.filter(
    (player) => !usedPlayerIds.has(player._id)
  );


  if (loading) return <p>Loading players...</p>;
  if (error) return <p>Error loading players: {error.message}</p>;

  return (
    <div className="lineup-container p-4">
      {/* Game Date Input */}
      <section className="lineup-section">
        <h3 className="section-title">Game Info</h3>
        <div className="form-row">
          <label htmlFor="gameDate" style={{ fontWeight: "600" }}>
            Game Date:
          </label>
          <input
            type="date"
            id="gameDate"
            name="gameDate"
            className="input"
            value={gameDate}
            onChange={(e) => setGameDate(e.target.value)}
          />
        </div>
        {/* <div className="form-row">
          <label>
            <input
              type="checkbox"
              checked={usesDH}
              onChange={(e) => setUsesDH(e.target.checked)}
            />
            Use Designated Hitter
          </label>
        </div> */}
      </section>

      {/* Field Diagram */}
      <section className="field-diagram my-6">
        <div className="relative w-full aspect-square max-w-[600px] mx-auto">
          {["P", "C", "LF", "CF", "RF", "3B", "SS", "2B", "1B"].map((pos) => (
            <div
              key={pos}
              className={`position-box${draggedFrom === pos ? " dragging" : ""}`}
              style={getPositionStyle(pos)}
              draggable
              onClick={() => handlePositionClick(pos)}
              onDragStart={(e) => {
                setDraggedFrom(pos);
                e.dataTransfer.setData("text/plain", pos);

                const ghost = document.getElementById("drag-ghost");
                if (ghost) {
                  ghost.textContent = positionAssignments[pos] || pos;
                  // Use offset 0,0 to align directly with mouse click
                  e.dataTransfer.setDragImage(ghost, 0, 0);
                }

                e.currentTarget.classList.add("dragging");
              }}
              onDragEnd={(e) => {
                setDraggedFrom(null);
                e.currentTarget.classList.remove("dragging");
              }}
              onDrop={(e) => handleDrop(e, pos)}
              onDragOver={(e) => e.preventDefault()}
            >
                <span
                  className="position-box-inner"
                  style={{
                    transform: `translate(-50%, -50%) scale(${Math.min(1, 100 / (((players.find((p) => p._id === positionAssignments[pos])?.name || pos).length || 2) * 9))})`,
                  }}
                >
                  {players.find((p) => p._id === positionAssignments[pos])?.name || pos}
                </span>

            </div>
          ))}
          {/* Drag Ghost Element */}
          <div
            id="drag-ghost"
            style={{
              position: "fixed",
              top: "0px",
              left: "-9999px",
              zIndex: 9999,
              pointerEvents: "none",
              backgroundColor: "#4caf50",
              color: "white",
              fontWeight: "bold",
              fontSize: "0.85rem",
              padding: "4px 8px",
              borderRadius: "0.375rem",
              boxShadow: "0 2px 6px rgba(0, 0, 0, 0.2)",
              whiteSpace: "nowrap",
            }}
          >
            G
          </div>

        </div>
      </section>

      {/* Batting Lineup */}
      {selectedLineupId && (
        <p className="text-sm mb-2" style={{ color: "#1f2937", textAlign: "center" }}>
          Editing lineup for <strong>{gameDate}</strong>
        </p>
      )}

      <section className="lineup-section">
        <h3 className="section-title">Batting Lineup</h3>

        <DragDropContext
          onDragEnd={(result) => {
            const { source, destination } = result;
            if (!destination) return;
            const updated = Array.from(battingLineup);
            const [moved] = updated.splice(source.index, 1);
            updated.splice(destination.index, 0, moved);
            setBattingLineup(updated);
          }}
        >
          <Droppable droppableId="battingLineup">
            {(provided) => (
              <div
                className="batting-lineup-list"
                {...provided.droppableProps}
                ref={provided.innerRef}
              >
                {battingLineup.map((slot, index) => (
                  <Draggable
                    key={`player-${index}`}
                    draggableId={`player-${index}`}
                    index={index}
                  >
                    {(provided) => (
                      <div
                        className="batting-lineup-item"
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem",
                          marginBottom: "0.5rem",
                          background: "#f9f9ff",
                          border: "1px solid #ccc",
                          borderRadius: "6px",
                          padding: "0.5rem",
                          ...provided.draggableProps.style,
                        }}
                      >
                        <span style={{ width: "24px", textAlign: "center" }}>
                          {index + 1}
                        </span>

                        <select
                          className="input"
                          value={slot.playerId}
                          onChange={(e) => {
                            const playerId = e.target.value;
                            const selectedPlayer = players.find((p) => p._id === playerId);

                            setBattingLineup((prevLineup) => {
                              const updatedLineup = [...prevLineup];
                              const oldSlot = updatedLineup[index];

                              // CLEAR PLAYER
                              if (!selectedPlayer) {
                                setPositionAssignments((prevAssignments) =>
                                  clearPlayerFromField(oldSlot.playerId, prevAssignments)
                                );

                                updatedLineup[index] = {
                                  battingOrder: index + 1,
                                  playerId: "",
                                  name: "",
                                  battingRole: "",
                                  fieldPosition: "",
                                };

                                return updatedLineup;
                              }

                              const primaryPosition =
                                oldSlot.battingRole === "DH"
                                  ? "DH"
                                  : selectedPlayer.position?.[0] || "";

                              // UPDATE LINEUP SLOT
                              updatedLineup[index] = {
                                battingOrder: index + 1,
                                playerId: selectedPlayer._id,
                                name: selectedPlayer.name,
                                battingRole: primaryPosition,
                                fieldPosition: isFieldPosition(primaryPosition) ? primaryPosition : "",
                              };

                              setPositionAssignments((prevAssignments) => {
                                let updatedAssignments = { ...prevAssignments };

                                const oldPlayerIsPitcher =
                                  oldSlot.fieldPosition === "P" &&
                                  prevAssignments.P === oldSlot.playerId;

                                const replacingPitcherWithDH =
                                  usesDH &&
                                  oldPlayerIsPitcher &&
                                  primaryPosition === "DH";

                                if (!replacingPitcherWithDH) {
                                  updatedAssignments = clearPlayerFromField(
                                    oldSlot.playerId,
                                    updatedAssignments
                                  );
                                }

                                updatedAssignments = clearPlayerFromField(
                                  selectedPlayer._id,
                                  updatedAssignments
                                );

                                if (primaryPosition && isFieldPosition(primaryPosition)) {
                                  const playerAlreadyAtPosition = updatedAssignments[primaryPosition];

                                  if (playerAlreadyAtPosition && playerAlreadyAtPosition !== selectedPlayer._id) {
                                    alert(`${primaryPosition} is already assigned. Choose another position or clear that player first.`);

                                    updatedLineup[index] = {
                                      battingOrder: index + 1,
                                      playerId: "",
                                      name: "",
                                      battingRole: "",
                                      fieldPosition: "",
                                    };

                                    return prevAssignments;
                                  }

                                  updatedAssignments[primaryPosition] = selectedPlayer._id;
                                }

                                return updatedAssignments;
                              });

                              return updatedLineup;
                            });
                          }}
                        >
                          <option value="">Select Player</option>
                          {players.map((player) => {
                            const alreadyUsed = battingLineup.some(
                              (b, i) =>
                                b.playerId === player._id && i !== index
                            );
                            return (
                              <option
                                key={player._id}
                                value={player._id}
                                disabled={alreadyUsed}
                              >
                                #{player.number} {player.name}
                              </option>
                            );
                          })}
                        </select>

                        <input
                          className="input"
                          readOnly
                          value={slot.battingRole || slot.fieldPosition}
                          placeholder="POS"
                          style={{ flex: 1 }}
                        />

                        <label style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                          <input
                            type="checkbox"
                            checked={slot.battingRole === "DH"}
                            disabled={!slot.playerId}
                            onChange={() => handleToggleDH(index)}
                          />
                          DH
                        </label>
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      </section>



      {/* Button Group */}
      <div className="button-group mt-4">
        {selectedLineupId ? (
          <>
            <button
              type="button"
              className="update-button"
              onClick={handleUpdateLineup}
            >
              Update Lineup
            </button>

            <button
              type="button"
              className="cancel-button"
              onClick={handleDeleteLineup}
            >
              Delete Lineup
            </button>
          </>
        ) : (
          <button
            type="button"
            className="add-button"
            onClick={handleSaveLineup}
          >
            Save Lineup
          </button>
        )}
      </div>

      {/* Bench / Subs */}
      <section className="lineup-section mt-6">
        <h3 className="section-title">Bench Players</h3>

        <div className="player-list">
          {benchPlayers.length > 0 ? (
            benchPlayers.map((player) => (
              <div key={player._id} className="player-box">
                <strong>
                  {player.number && `#${player.number} `}
                  {player.name}
                </strong>
                <span> — {player.position?.join(", ") || "No position listed"}</span>
              </div>
            ))
          ) : (
            <p style={{ textAlign: "center", color: "#374151" }}>
              No bench players available.
            </p>
          )}
        </div>
      </section>

      {selectedPosition && (
        <div className="modal-overlay" onClick={() => setSelectedPosition(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginBottom: "0.75rem" }}>
              Select a player for <strong>{selectedPosition}</strong>
            </h3>
            {positionCandidates.map((player) => (
              <div
                key={player._id}
                className="player-option"
                onClick={() => {
                  setBattingLineup((prevLineup) => {
                    const updatedLineup = [...prevLineup];

                    const existingIndex = updatedLineup.findIndex(
                      (slot) => slot.fieldPosition === selectedPosition
                    );

                    const alreadyInLineupIndex = updatedLineup.findIndex(
                      (slot) => slot.playerId === player._id
                    );

                    const emptyIndex = updatedLineup.findIndex((slot) => !slot.playerId);

                    const newSlot = {
                      battingOrder: alreadyInLineupIndex !== -1
                        ? updatedLineup[alreadyInLineupIndex].battingOrder
                        : existingIndex !== -1
                          ? updatedLineup[existingIndex].battingOrder
                          : emptyIndex !== -1
                            ? updatedLineup[emptyIndex].battingOrder
                            : null,
                      playerId: player._id,
                      name: player.name,
                      battingRole: selectedPosition,
                      fieldPosition: selectedPosition,
                    };

                    // If player is already in lineup, move them to this field position
                    if (alreadyInLineupIndex !== -1) {
                      updatedLineup[alreadyInLineupIndex] = newSlot;

                      if (
                        existingIndex !== -1 &&
                        existingIndex !== alreadyInLineupIndex
                      ) {
                        updatedLineup[existingIndex] = {
                          battingOrder: existingIndex + 1,
                          playerId: "",
                          name: "",
                          battingRole: "",
                          fieldPosition: "",
                        };
                      }

                      setPositionAssignments((prevAssignments) => {
                        let updatedAssignments = clearPlayerFromField(player._id, prevAssignments);
                        updatedAssignments[selectedPosition] = player._id;
                        return updatedAssignments;
                      });

                      return updatedLineup;
                    }

                    // If this field position already has someone, replace them
                    if (existingIndex !== -1) {
                      updatedLineup[existingIndex] = newSlot;

                      setPositionAssignments((prevAssignments) => {
                        let updatedAssignments = clearPlayerFromField(player._id, prevAssignments);
                        updatedAssignments[selectedPosition] = player._id;
                        return updatedAssignments;
                      });

                      return updatedLineup;
                    }

                    // If lineup has room, add player
                    if (emptyIndex !== -1) {
                      updatedLineup[emptyIndex] = newSlot;

                      setPositionAssignments((prevAssignments) => {
                        let updatedAssignments = clearPlayerFromField(player._id, prevAssignments);
                        updatedAssignments[selectedPosition] = player._id;
                        return updatedAssignments;
                      });

                      return updatedLineup;
                    }

                    // If lineup is full but DH is being used, allow pitcher to be field-only
                    if (usesDH) {
                      setPositionAssignments((prevAssignments) => {
                        let updatedAssignments = clearPlayerFromField(player._id, prevAssignments);
                        updatedAssignments[selectedPosition] = player._id;
                        return updatedAssignments;
                      });

                      return prevLineup;
                    }

                    // Otherwise, block the add
                    alert("The batting lineup is full. Clear a lineup spot before adding another player.");

                    return prevLineup;
                  });

                  setSelectedPosition(null);
                }}
              >
                #{player.number} {player.name}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default ManageLineups;

