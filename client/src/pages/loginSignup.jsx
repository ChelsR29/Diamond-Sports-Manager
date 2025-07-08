import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useLazyQuery, useMutation } from "@apollo/client";
import {
  GET_TEAMS,
  GET_TEAM_PLAYERS,
} from "../utils/queries";
import { LOGIN, SIGNUP } from "../utils/mutations";
import "./LoginSignup.css";

function LoginSignup() {
  const navigate = useNavigate();
  const [action, setAction] = useState("Login");
  const [role, setRole] = useState("coach");
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    teamId: "",
    playerName: "",
  });
  const [error, setError] = useState("");

  const [teams, setTeams] = useState([]);
  const [players, setPlayers] = useState([]);

  const [fetchTeams] = useLazyQuery(GET_TEAMS, {
    fetchPolicy: "network-only",
    context: { credentials: "include" },
    onCompleted: (data) => setTeams(data.teams),
    onError: (err) => console.error("Fetch teams error:", err),
  });

  const [fetchPlayers] = useLazyQuery(GET_TEAM_PLAYERS, {
    fetchPolicy: "network-only",
    context: { credentials: "include" },
    onCompleted: (data) => setPlayers(data.teamPlayers),
    onError: (err) => console.error("Fetch players error:", err),
  });

  const [loginMutation] = useMutation(LOGIN, {
    context: { credentials: "include" },
  });

  const [signupMutation] = useMutation(SIGNUP, {
    context: { credentials: "include" },
  });

  useEffect(() => {
    if (action === "Signup" && role === "player") {
      fetchTeams();
    }
  }, [action, role]);

  useEffect(() => {
    if (formData.teamId) {
      fetchPlayers({ variables: { teamId: formData.teamId } });
    }
  }, [formData.teamId]);

  const updateFormData = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      if (action === "Login") {
        const { data } = await loginMutation({
          variables: {
            username: formData.username,
            password: formData.password,
          },
        });

        if (action === "Login") {
          const { data } = await loginMutation({
            variables: {
              username: formData.username,
              password: formData.password,
            },
          });

          console.log("Login mutation result:", data);

          if (!data?.login) {
            setError("Invalid login. Please check your credentials.");
            return;
          }

          navigate(data.login.role === "coach" ? "/profile" : "/team-dashboard");
        }

      } else {
        const { data } = await signupMutation({
          variables: {
            ...formData,
            role,
          },
        });

        if (data?.signup) {
          alert("Signup successful! You can now log in.");
          setAction("Login");
        }
      }
    } catch (err) {
      console.error(err);
      setError(err.message || "Something went wrong.");
    }
  };

  return (
    <div className="login-signup-page">
      <header className="login-header">
        <h1 className="login-title">LINEUP MANAGER</h1>
        <div className="login-nav">
          <a href="/" className="homepage-link">Home</a>
        </div>
      </header>

      <main className="login-main">
        <div className="login-container">
          <h2>{action}</h2>

          <form onSubmit={handleSubmit}>
            <input
              type="text"
              name="username"
              placeholder="Username"
              value={formData.username}
              onChange={updateFormData}
              required
              autoComplete="username"
            />
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={updateFormData}
              required
              autoComplete="current-password"
            />

            {action === "Signup" && (
              <>
                <div className="role-select">
                  <label htmlFor="role">I am a:</label>
                  <select
                    id="role"
                    name="role"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                  >
                    <option value="coach">Coach</option>
                    <option value="player">Player</option>
                  </select>
                </div>

                {role === "player" && (
                  <>
                    <label htmlFor="teamId">Select Team</label>
                    <select
                      name="teamId"
                      value={formData.teamId}
                      onChange={updateFormData}
                      required
                    >
                      <option value="">Select a team</option>
                      {teams.map((team) => (
                        <option key={team._id} value={team._id}>
                          {team.name}
                        </option>
                      ))}
                    </select>

                    <label htmlFor="playerName">Select Your Name</label>
                    <select
                      name="playerName"
                      value={formData.playerName}
                      onChange={updateFormData}
                      required
                    >
                      <option value="">Select your name</option>
                      {players.map((player) => (
                        <option key={player._id} value={player.name}>
                          {player.name}
                        </option>
                      ))}
                    </select>
                  </>
                )}
              </>
            )}

            {error && <p className="error-message">{error}</p>}

            <button type="submit" className="auth-button">{action}</button>
          </form>

          <div className="auth-toggle">
            {action === "Login" ? (
              <p>Don’t have an account? <button onClick={() => setAction("Signup")}>Sign Up</button></p>
            ) : (
              <p>Already have an account? <button onClick={() => setAction("Login")}>Log In</button></p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default LoginSignup;




