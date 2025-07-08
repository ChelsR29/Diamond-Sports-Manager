import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery, useMutation } from "@apollo/client";
import { GET_ME } from "../utils/queries";
import { LOGOUT } from "../utils/mutations";
import "./Homepage.css";

function Homepage() {
  const navigate = useNavigate();
  const [imageLoaded, setImageLoaded] = useState(false);

  const { data, loading, error } = useQuery(GET_ME, {
    fetchPolicy: "network-only",
    context: { credentials: "include" }, // include cookies
  });

  const [logoutMutation] = useMutation(LOGOUT, {
    context: { credentials: "include" },
  });

  useEffect(() => {
    if (error?.message.includes("Unauthorized")) {
      console.warn("User not logged in");
      // Optional: redirect to login
      // navigate("/login");
    }
  }, [error, navigate]);

  if (loading) return <div className="homepage">Loading...</div>;

  const user = data?.me;

  const handleLogout = async () => {
    try {
      await logoutMutation();
      navigate("/");
    } catch (err) {
      console.error("Logout failed", err);
    }
  };

  return (
    <div className="homepage">
      <header className="homepage-header">
        <h1 className="homepage-title">DIAMOND SPORTS MANAGER</h1>
        <nav className="homepage-nav">
          <div className="nav-left">
            <Link to="/" className="homepage-link">Home</Link>
          </div>
          <div className="nav-right">
            {user ? (
              <>
                <Link to="/profile" className="homepage-link">Profile</Link>
                <button onClick={handleLogout} className="homepage-link logout-button">Logout</button>
              </>
            ) : (
              <Link to="/login" className="homepage-link">Login</Link>
            )}
          </div>
        </nav>
      </header>

      <main className="homepage-main">
        <div className="site-info">
          <p>
            <strong>Coaching</strong> just got <strong>easier</strong>. With this <strong>Manager</strong>, you can <strong>build rosters</strong>, <strong>track progress</strong>, and <strong>keep your team</strong> (and parents!) in the loop — <strong>all in one place</strong>.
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

