import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useApolloClient } from "@apollo/client";
import { GET_ME } from "../utils/queries";
import { LOGOUT } from "../utils/mutations";
import "./Homepage.css";

function Homepage() {
  const navigate = useNavigate();
  const client = useApolloClient();

  const [imageLoaded, setImageLoaded] = useState(false);

  const { data, loading, error } = useQuery(GET_ME, {
    fetchPolicy: "network-only",
    context: { credentials: "include" },
  });

  const [logoutMutation] = useMutation(LOGOUT, {
    context: { credentials: "include" },
  });

  const user = data?.me;

  useEffect(() => {
    if (error?.message.includes("Unauthorized")) {
      console.warn("User not logged in");
    }
  }, [error]);

  const getProfilePath = () => {
    if (!user) return "/login";

    if (user.role === "coach") {
      return "/profile";
    }

    if (user.role === "player") {
      return "/team-dashboard";
    }

    return "/";
  };

  const handleLogout = async () => {
    try {
      await logoutMutation();

      // Clears cached GET_ME data so the app does not think the user is still logged in
      await client.clearStore();

      navigate("/");
    } catch (err) {
      console.error("Logout failed", err);
    }
  };

  if (loading) {
    return <div className="homepage">Loading...</div>;
  }

  return (
    <div className="homepage">
      <header className="homepage-header">
        <h1 className="homepage-title">DIAMOND SPORTS MANAGER</h1>

        <nav className="homepage-nav">
          <div className="nav-left">
            <Link to="/" className="homepage-link">
              Home
            </Link>
          </div>

          <div className="nav-right">
            {user ? (
              <>
                <Link to={getProfilePath()} className="homepage-link">
                  Profile
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="homepage-link logout-button"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link to="/login" className="homepage-link">
                Login
              </Link>
            )}
          </div>
        </nav>
      </header>

      <main className="homepage-main">
        <div className="site-info">
          <p>
            <strong>Coaching</strong> just got <strong>easier</strong>. With
            this <strong>Manager</strong>, you can <strong>build rosters</strong>,{" "}
            <strong>track progress</strong>, and <strong>keep your team</strong>{" "}
            and parents in the loop — <strong>all in one place</strong>.
          </p>
        </div>

        <div className="image-box">
          {!imageLoaded && (
            <div className="image-loading-placeholder">
              <p>Loading image...</p>
            </div>
          )}

          <img
            src="/hompageImg.jpg"
            alt="Lineup Manager Preview"
            style={{ display: imageLoaded ? "block" : "none" }}
            onLoad={() => setImageLoaded(true)}
          />
        </div>
      </main>
    </div>
  );
}

export default Homepage;

