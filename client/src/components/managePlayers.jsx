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

  // Fetch players from query
  useEffect(() => {
  if (data && data.team?.players) {
    setPlayers(data.team.players);
    if (onPlayersFetched) {
      onPlayersFetched(data.team.players); // 👈 Pass to parent
    }
  }
}, [data]);


  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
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

  const handleAddOrUpdate = async () => {
    if (!formData.name.trim()) return;

    const { __typename, _id, ...rest } = formData;
    const cleanedFormData = {
      ...rest,
      position: Array.isArray(rest.position) ? rest.position : [],
      homeruns: rest.homeruns ? parseInt(rest.homeruns) : 0,
      hits: rest.hits ? parseInt(rest.hits) : 0,
      rbis: rest.rbis ? parseInt(rest.rbis) : 0,
      team: teamId,
    };



    try {
      if (editingId) {
        console.log("🛠 Sending update with:", cleanedFormData);
        const { data } = await updatePlayerMutation({
          variables: { id: editingId, input: cleanedFormData },
        });

        const updatedPlayers = players.map((p) =>
          p._id === editingId ? data.updatePlayer : p
        );
        
        setPlayers(updatedPlayers);
        onPlayersFetched?.(updatedPlayers);
      } else {
        const { data } = await addPlayerMutation({
          variables: { teamId, input: cleanedFormData },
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
      setFormData({
        ...player,
        position: Array.isArray(player.position) ? player.position : [],
      });
      setEditingId(playerId);
      setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth" }), 0);
    }
  };

  const handleDelete = async (playerId) => {
    const playerToDelete = players.find((p) => p._id === playerId);
    if (!playerToDelete) return;

    const confirmDelete = window.confirm(`Are you sure you want to delete ${playerToDelete.name}?`);
    if (!confirmDelete) return;

    try {
      const { data } = await deletePlayerMutation({
        variables: { id: playerToDelete._id },
      });

      if (data.deletePlayer) {
        const updatedPlayers = players.filter((p) => p._id !== playerId);
        setPlayers(updatedPlayers);
        onPlayersFetched?.(updatedPlayers);

        if (editingId === playerId) clearForm();
      } else {
        console.error("❌ Failed to delete player on backend.");
      }
    } catch (err) {
      console.error("❌ Error deleting player:", err);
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
          <input name="name" value={formData.name} onChange={handleChange} placeholder="Player Name *" />
          <input name="number" value={formData.number} onChange={handleChange} placeholder="Number" />
          <Select
            isMulti
            options={positionOptions}
            className="react-select-container"
            classNamePrefix="react-select"
            value={positionOptions.filter((opt) => formData.position.includes(opt.value))}
            onChange={(selected) =>
              setFormData((prev) => ({
                ...prev,
                position: selected.map((opt) => opt.value),
              }))
            }
          />
          <input name="battingAverage" value={formData.battingAverage} onChange={handleChange} placeholder="Batting Average" />
        </div>
        <div className="form-row">
          <input name="homeruns" value={formData.homeruns} onChange={handleChange} placeholder="Homeruns" />
          <input name="hits" value={formData.hits} onChange={handleChange} placeholder="Hits" />
          <input name="rbis" value={formData.rbis} onChange={handleChange} placeholder="RBIs" />
        </div>
      </div>

      <div className="sort-toggle">
        <label>Sort by:</label>
        <button className="sort-button" onClick={() => setSortBy(sortBy === "number" ? "name" : "number")}>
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
          .map((player, index) => (
            <div key={player._id} className="player-card" onClick={() => handleEdit(player._id)}>
              <p>
                <strong>
                  {player.number && `#${player.number} `}{player.name}
                </strong> — {getPlayerPositionLabel(player.position)}
              </p>
              <small>
                AVG: {player.battingAverage} | HR: {player.homeruns} | H: {player.hits} | RBI: {player.rbis}
              </small>
              <button
                className="delete-button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(player._id); // pass ID instead of index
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



