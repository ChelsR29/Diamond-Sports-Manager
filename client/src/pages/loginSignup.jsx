import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@apollo/client";
import { LOGIN, SIGNUP } from "../utils/mutations";
import "./loginSignup.css";

function LoginSignup() {
  const navigate = useNavigate();

  const [action, setAction] = useState("Login");
  const [role, setRole] = useState("coach");

  const [formData, setFormData] = useState({
    username: "",
    password: "",
    signupCode: "",
  });

  const [error, setError] = useState("");

  const [loginMutation, { loading: loginLoading }] = useMutation(LOGIN, {
    context: { credentials: "include" },
  });

  const [signupMutation, { loading: signupLoading }] = useMutation(SIGNUP, {
    context: { credentials: "include" },
  });

  const isLoading = loginLoading || signupLoading;

  const updateFormData = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleActionToggle = (newAction) => {
    setAction(newAction);
    setError("");

    // Reset form when switching between Login and Signup
    setFormData({
      username: "",
      password: "",
      signupCode: "",
    });

    setRole("coach");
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

        console.log("Login mutation result:", data);

        if (!data?.login) {
          setError("Invalid login. Please check your credentials.");
          return;
        }

        // Send coaches and players to different dashboards
        navigate(data.login.role === "coach" ? "/profile" : "/team-dashboard");
        return;
      }

      // Signup logic
      const signupVariables = {
        username: formData.username,
        password: formData.password,
        role,
      };

      // Only players need a signup code
      if (role === "player") {
        signupVariables.signupCode = formData.signupCode.trim().toUpperCase();
      }

      const { data } = await signupMutation({
        variables: signupVariables,
      });

      console.log("Signup mutation result:", data);

      if (data?.signup) {
        alert("Signup successful! You can now log in.");
        handleActionToggle("Login");
      }
    } catch (err) {
      console.error(err);
      setError(err.message || "Something went wrong.");
    }
  };

  return (
    <div className="login-signup-page">
      <header className="login-header">
        <h1 className="login-title">DIAMOND SPORTS MANAGER</h1>

        <div className="login-nav">
          <a href="/" className="homepage-link">
            Home
          </a>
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
              autoComplete={
                action === "Login" ? "current-password" : "new-password"
              }
            />

            {action === "Signup" && (
              <>
                <div className="role-select">
                  <label htmlFor="role">I am a:</label>

                  <select
                    id="role"
                    name="role"
                    value={role}
                    onChange={(e) => {
                      setRole(e.target.value);
                      setError("");

                      // Clear player-only field when switching roles
                      setFormData((prev) => ({
                        ...prev,
                        signupCode: "",
                      }));
                    }}
                  >
                    <option value="coach">Coach</option>
                    <option value="player">Player</option>
                  </select>
                </div>

                {role === "player" && (
                  <>
                    <label htmlFor="signupCode">Player Signup Code</label>

                    <input
                      type="text"
                      id="signupCode"
                      name="signupCode"
                      placeholder="Enter the code from your coach"
                      value={formData.signupCode}
                      onChange={updateFormData}
                      required
                    />

                    <p className="signup-help-text">
                      Your coach must add you to the roster first and give you
                      your signup code.
                    </p>
                  </>
                )}
              </>
            )}

            {error && <p className="error-message">{error}</p>}

            <button type="submit" className="auth-button" disabled={isLoading}>
              {isLoading ? "Please wait..." : action}
            </button>
          </form>

          <div className="auth-toggle">
            {action === "Login" ? (
              <p>
                Don’t have an account?{" "}
                <button type="button" onClick={() => handleActionToggle("Signup")}>
                  Sign Up
                </button>
              </p>
            ) : (
              <p>
                Already have an account?{" "}
                <button type="button" onClick={() => handleActionToggle("Login")}>
                  Log In
                </button>
              </p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default LoginSignup;



