import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Homepage.css";

function Homepage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [imageLoaded, setImageLoaded] = useState(false);

  useEffect(() => {
    // Fetch user info via JWT cookie
    const fetchUser = async () => {
      try {
        const res = await fetch("http://localhost:5001/api/profile", {
          method: "GET",
          credentials: "include",
        });

        if (res.ok) {
          const data = await res.json();
          setUser(data);
        }
      } catch (err) {
        console.error("Not logged in");
      }
    };

    fetchUser();
  }, []);

  const handleLogout = async () => {
    try {
      await fetch("http://localhost:5001/api/logout", {
        method: "POST",
        credentials: "include",
      });
      setUser(null);
      navigate("/");
    } catch (err) {
      console.error("Logout failed", err);
    }
  };

  return (
    <div className="homepage">
      {/* Header */}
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
      {/* Main Content */}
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
