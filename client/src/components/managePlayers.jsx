import { useEffect, useState } from "react";
import "./ManagePlayers.css";

function ManagePlayers({ teamId }) {
  const [players, setPlayers] = useState([]);
  const [editingIndex, setEditingIndex] = useState(null);
  const [sortBy, setSortBy] = useState("number");
  const [formData, setFormData] = useState({
    name: "",
    number: "",
    position: "",
    battingAverage: "",
    homeruns: "",
    hits: "",
    rbis: "",
  });

  useEffect(() => {
    const fetchPlayers = async () => {
      try {
        const res = await fetch(`http://localhost:5001/api/team/${teamId}/players`, {
          credentials: "include",
        });
        if (!res.ok) throw new Error("Failed to fetch players");
        const data = await res.json();
        setPlayers(data.players);
      } catch (err) {
        console.error("Error loading players:", err);
      }
    };

    if (teamId) {
      fetchPlayers();
    }
  }, [teamId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddOrUpdate = async () => {
    if (!formData.name.trim()) return;

    try {
      if (editingIndex !== null) {
        const playerToUpdate = players[editingIndex];
        const res = await fetch(`http://localhost:5001/api/player/${playerToUpdate._id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(formData),
        });

        if (!res.ok) throw new Error("Failed to update player");

        const updatedPlayer = await res.json();
        const updatedPlayers = [...players];
        updatedPlayers[editingIndex] = updatedPlayer;
        setPlayers(updatedPlayers);
        setEditingIndex(null);
      } else {
        const res = await fetch(`http://localhost:5001/api/user/${teamId}/player`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(formData),
        });

        if (!res.ok) throw new Error("Failed to add player");

        const data = await res.json();
        setPlayers((prev) => [...prev, data.player]);
      }

      setFormData({
        name: "",
        number: "",
        position: "",
        battingAverage: "",
        homeruns: "",
        hits: "",
        rbis: "",
      });
    } catch (err) {
      console.error("Error saving player:", err);
    }
  };

  const handleEdit = (index) => {
    setFormData(players[index]);
    setEditingIndex(index);
  };

  const handleDelete = async (index) => {
    const playerToDelete = players[index];
    if (!window.confirm(`Are you sure you want to delete ${playerToDelete.name}?`)) return;

    try {
      const res = await fetch(`http://localhost:5001/api/player/${playerToDelete._id}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to delete player");

      const updated = players.filter((_, i) => i !== index);
      setPlayers(updated);

      if (editingIndex === index) {
        setFormData({
          name: "",
          number: "",
          position: "",
          battingAverage: "",
          homeruns: "",
          hits: "",
          rbis: "",
        });
        setEditingIndex(null);
      }
    } catch (err) {
      console.error("Error deleting player:", err);
    }
  };

  return (
    <div className="manage-players-component">
      <div className="button-group">
        {editingIndex !== null && (
          <button className="update-button" onClick={handleAddOrUpdate}>
            Update Player
          </button>
        )}
        <button className="add-button" onClick={handleAddOrUpdate}>
          + Add Player
        </button>
      </div>

      <div className="player-form">
        <h3>Player Info</h3>
        <div className="form-row">
          <input type="text" name="name" placeholder="Player Name *" value={formData.name ?? ""} onChange={handleChange} required />
          <input type="number" name="number" placeholder="Number" value={formData.number ?? ""} onChange={handleChange} />
          <input type="text" name="position" placeholder="Position" value={formData.position ?? ""} onChange={handleChange} />
          <input type="text" name="battingAverage" placeholder="Batting Average" value={formData.battingAverage ?? ""} onChange={handleChange} />
        </div>
        <div className="form-row">
          <input type="number" name="homeruns" placeholder="Homeruns" value={formData.homeruns ?? ""} onChange={handleChange} />
          <input type="number" name="hits" placeholder="Hits" value={formData.hits ?? ""} onChange={handleChange} />
          <input type="number" name="rbis" placeholder="RBIs" value={formData.rbis ?? ""} onChange={handleChange} />
        </div>
      </div>

      <div className="sort-toggle">
        <label>Sort by: </label>
        <button className="sort-button" onClick={() => setSortBy(sortBy === "number" ? "name" : "number")}>
          {sortBy === "number" ? "Jersey Number" : "Name"}
        </button>
      </div>

      <div className="player-list">
        {[...players]
          .sort((a, b) => {
            if (sortBy === "number") {
              const hasNumberA = a.number?.trim() !== "";
              const hasNumberB = b.number?.trim() !== "";

              if (hasNumberA && hasNumberB) return Number(a.number) - Number(b.number);
              if (hasNumberA) return -1;
              if (hasNumberB) return 1;
              return a.name.localeCompare(b.name);
            } else {
              return a.name.localeCompare(b.name);
            }
          })
          .map((player, index) => (
            <div key={player._id} className="player-card" onClick={() => handleEdit(index)}>
              <p>
                <strong>
                  {player.number && `#${player.number} `}{player.name}
                </strong>{" "}
                — {player.position}
              </p>
              <small>
                AVG: {player.battingAverage} | HR: {player.homeruns} | H: {player.hits} | RBI: {player.rbis}
              </small>
              <button className="delete-button" onClick={(e) => {
                e.stopPropagation();
                handleDelete(index);
              }}>🗑️</button>
            </div>
          ))}
      </div>
    </div>
  );
}

export default ManagePlayers;

