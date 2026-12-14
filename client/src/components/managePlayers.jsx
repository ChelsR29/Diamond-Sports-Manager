import { useEffect, useState, useRef } from "react";
import Select from "react-select";
import { useQuery, useMutation } from "@apollo/client";
import {
  ADD_PLAYER,
  UPDATE_PLAYER,
  DELETE_PLAYER,
} from "../utils/mutations";
import { GET_PLAYERS } from "../utils/queries";
import "./ManagePlayers.css";

const fieldPositionOptions = [
  { value: "P", label: "P" },
  { value: "C", label: "C" },
  { value: "1B", label: "1B" },
  { value: "2B", label: "2B" },
  { value: "3B", label: "3B" },
  { value: "SS", label: "SS" },
  { value: "LF", label: "LF" },
  { value: "CF", label: "CF" },
  { value: "RF", label: "RF" },
];

const positionOptions = fieldPositionOptions;

function ManagePlayers({ teamId, onPlayersFetched }) {
  const [players, setPlayers] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [sortBy, setSortBy] = useState("number");

  const [formData, setFormData] = useState({
    name: "",
    number: "",
    position: [],
    battingAverage: "",
    homeruns: "",
    hits: "",
    rbis: "",
  });

  const formRef = useRef(null);

  const { data, loading, error } = useQuery(GET_PLAYERS, {
    variables: { teamId },
    skip: !teamId,
    fetchPolicy: "cache-and-network",
  });

  const [addPlayerMutation] = useMutation(ADD_PLAYER);
  const [updatePlayerMutation] = useMutation(UPDATE_PLAYER);
  const [deletePlayerMutation] = useMutation(DELETE_PLAYER);

  useEffect(() => {
    if (data && data.team?.players) {
      setPlayers(data.team.players);

      if (onPlayersFetched) {
        onPlayersFetched(data.team.players);
      }
    }
  }, [data, onPlayersFetched]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const clearForm = () => {
    setFormData({
      name: "",
      number: "",
      position: [],
      battingAverage: "",
      homeruns: "",
      hits: "",
      rbis: "",
    });

    setEditingId(null);
  };

  const buildPlayerInput = () => {
    // Explicitly build only the fields allowed by PlayerInput.
    // This prevents signupCode, isClaimed, user, __typename, etc.
    // from accidentally being sent to GraphQL during updates.
    return {
      name: formData.name,
      number: formData.number,
      position: Array.isArray(formData.position) ? formData.position : [],
      battingAverage: formData.battingAverage,
      homeruns: formData.homeruns ? parseInt(formData.homeruns) : 0,
      hits: formData.hits ? parseInt(formData.hits) : 0,
      rbis: formData.rbis ? parseInt(formData.rbis) : 0,
      team: teamId,
    };
  };

  const handleAddOrUpdate = async () => {
    if (!formData.name.trim()) return;

    const cleanedFormData = buildPlayerInput();

    try {
      if (editingId) {
        console.log("🛠 Sending update with:", cleanedFormData);

        const { data } = await updatePlayerMutation({
          variables: {
            id: editingId,
            input: cleanedFormData,
          },
        });

        const updatedPlayers = players.map((player) =>
          player._id === editingId ? data.updatePlayer : player
        );

        setPlayers(updatedPlayers);
        onPlayersFetched?.(updatedPlayers);
      } else {
        const { data } = await addPlayerMutation({
          variables: {
            teamId,
            input: cleanedFormData,
          },
        });

        const newPlayers = [...players, data.addPlayer];

        setPlayers(newPlayers);
        onPlayersFetched?.(newPlayers);
      }

      clearForm();
    } catch (err) {
      console.error("❌ Error saving player:", err);
    }
  };

  const handleEdit = (playerId) => {
    const player = players.find((p) => p._id === playerId);

    if (player) {
      // Only load editable fields into the form.
      // Do not spread the full player object because it now contains
      // signupCode, isClaimed, user, and GraphQL metadata.
      setFormData({
        name: player.name || "",
        number: player.number || "",
        position: Array.isArray(player.position) ? player.position : [],
        battingAverage: player.battingAverage || "",
        homeruns: player.homeruns ?? "",
        hits: player.hits ?? "",
        rbis: player.rbis ?? "",
      });

      setEditingId(playerId);

      setTimeout(() => {
        formRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 0);
    }
  };

  const handleDelete = async (playerId) => {
    const playerToDelete = players.find((p) => p._id === playerId);
    if (!playerToDelete) return;

    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${playerToDelete.name}?`
    );

    if (!confirmDelete) return;

    try {
      const { data } = await deletePlayerMutation({
        variables: {
          id: playerToDelete._id,
        },
      });

      if (data.deletePlayer) {
        const updatedPlayers = players.filter((p) => p._id !== playerId);

        setPlayers(updatedPlayers);
        onPlayersFetched?.(updatedPlayers);

        if (editingId === playerId) {
          clearForm();
        }
      } else {
        console.error("❌ Failed to delete player on backend.");
      }
    } catch (err) {
      console.error("❌ Error deleting player:", err);
    }
  };

  const handleCopySignupCode = async (e, signupCode) => {
    e.stopPropagation();

    if (!signupCode) return;

    try {
      await navigator.clipboard.writeText(signupCode);
      alert(`Copied signup code: ${signupCode}`);
    } catch (err) {
      console.error("❌ Failed to copy signup code:", err);
      alert(`Signup code: ${signupCode}`);
    }
  };

  const getPlayerPositionLabel = (positions = []) => {
    if (positions.length > 1) {
      return `UTIL (${positions.join(", ")})`;
    }

    return positions[0] || "No position listed";
  };

  if (loading) return <p>Loading players...</p>;
  if (error) return <p>Error loading players 😢</p>;

  return (
    <div className="manage-players-component" ref={formRef}>
      <div className="button-group">
        {editingId ? (
          <>
            <button className="update-button" onClick={handleAddOrUpdate}>
              Update Player
            </button>

            <button className="cancel-button" onClick={clearForm}>
              Cancel Edit
            </button>
          </>
        ) : (
          <button className="add-button" onClick={handleAddOrUpdate}>
            + Add Player
          </button>
        )}
      </div>

      <div className="player-form">
        <h3>Player Info</h3>

        <div className="form-row">
          <input
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Player Name *"
          />

          <input
            name="number"
            value={formData.number}
            onChange={handleChange}
            placeholder="Number"
          />

          <Select
            isMulti
            options={positionOptions}
            className="react-select-container"
            classNamePrefix="react-select"
            value={positionOptions.filter((opt) =>
              formData.position.includes(opt.value)
            )}
            onChange={(selected) =>
              setFormData((prev) => ({
                ...prev,
                position: selected ? selected.map((opt) => opt.value) : [],
              }))
            }
          />

          <input
            name="battingAverage"
            value={formData.battingAverage}
            onChange={handleChange}
            placeholder="Batting Average"
          />
        </div>

        <div className="form-row">
          <input
            name="homeruns"
            value={formData.homeruns}
            onChange={handleChange}
            placeholder="Homeruns"
          />

          <input
            name="hits"
            value={formData.hits}
            onChange={handleChange}
            placeholder="Hits"
          />

          <input
            name="rbis"
            value={formData.rbis}
            onChange={handleChange}
            placeholder="RBIs"
          />
        </div>
      </div>

      <div className="sort-toggle">
        <label>Sort by:</label>

        <button
          className="sort-button"
          onClick={() => setSortBy(sortBy === "number" ? "name" : "number")}
        >
          {sortBy === "number" ? "Jersey Number" : "Name"}
        </button>
      </div>

      <div className="player-list">
        {[...players]
          .sort((a, b) =>
            sortBy === "number"
              ? Number(a.number || 0) - Number(b.number || 0)
              : a.name.localeCompare(b.name)
          )
          .map((player) => (
            <div
              key={player._id}
              className="player-card"
              onClick={() => handleEdit(player._id)}
            >
              <p>
                <strong>
                  {player.number && `#${player.number} `}
                  {player.name}
                </strong>{" "}
                — {getPlayerPositionLabel(player.position)}
              </p>

              <small>
                AVG: {player.battingAverage || "-"} | HR:{" "}
                {player.homeruns ?? 0} | H: {player.hits ?? 0} | RBI:{" "}
                {player.rbis ?? 0}
              </small>

              <div className="player-signup-info">
                {player.isClaimed ? (
                  <span className="claimed-badge">Account claimed</span>
                ) : player.signupCode ? (
                  <>
                    <span>
                      Signup Code: <strong>{player.signupCode}</strong>
                    </span>

                    <button
                      type="button"
                      className="copy-code-button"
                      onClick={(e) =>
                        handleCopySignupCode(e, player.signupCode)
                      }
                    >
                      Copy
                    </button>
                  </>
                ) : (
                  <span className="no-code-text">
                    No signup code available
                  </span>
                )}
              </div>

              <button
                className="delete-button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(player._id);
                }}
              >
                🗑️
              </button>
            </div>
          ))}
      </div>
    </div>
  );
}

export default ManagePlayers;



