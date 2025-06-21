import { useState } from "react";
import { useNavigate } from "react-router-dom";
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

  const updateFormData = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const endpoint = action === "Login" ? "/api/login" : "/api/signup";
    const payload =
      action === "Signup"
        ? { ...formData, role }
        : { username: formData.username, password: formData.password };

    try {
      const res = await fetch(`http://localhost:5001${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        credentials: "include",
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong.");
        return;
      }

      // Store JWT and user data if login
      if (action === "Login") {
        localStorage.setItem("user", JSON.stringify(data.user)); // ⬅️ Store user

        if (data.user.role === "coach") {
          navigate("/profile");
        } else {
          navigate("/team-dashboard");
        }
      } else {
        alert("Signup successful! You can now log in.");
        setAction("Login");
      }
    } catch (err) {
      console.error(err);
      setError("Server error");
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
            />
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={updateFormData}
              required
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
                      {/* Dynamic team list will go here */}
                    </select>

                    <label htmlFor="playerName">Select Your Name</label>
                    <select
                      name="playerName"
                      value={formData.playerName}
                      onChange={updateFormData}
                      required
                    >
                      <option value="">Select your name</option>
                      {/* Dynamic player list will go here */}
                    </select>
                  </>
                )}
              </>
            )}

            {error && <p className="error-message">{error}</p>}

            <button type="submit" className="auth-button">
              {action}
            </button>
          </form>

          <div className="auth-toggle">
            {action === "Login" ? (
              <p>
                Don’t have an account?{" "}
                <button onClick={() => setAction("Signup")}>Sign Up</button>
              </p>
            ) : (
              <p>
                Already have an account?{" "}
                <button onClick={() => setAction("Login")}>Log In</button>
              </p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default LoginSignup;




