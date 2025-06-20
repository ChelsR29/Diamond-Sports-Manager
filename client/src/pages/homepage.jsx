import { useEffect, useState } from "react";
import "./Homepage.css";



function Homepage() {

  const [imageLoaded, setImageLoaded] = useState(false);

  useEffect(() => {
    fetch("http://localhost:5001/api/home")
      .then((res) => res.json())
      .then((data) => setHomeData(data));
  }, []);

  return (
    <div className="homepage">
      {/* Header */}
      <header className="homepage-header">
        <h1 className="homepage-title">DIAMOND SPORTS MANAGER</h1>
        <nav className="homepage-nav">
          <a href="/home" className="homepage-link">
            Home
          </a>
          <a href="/login" className="homepage-link">
            Login
          </a>
        </nav>
      </header>

      {/* Main Content */}
      <main className="homepage-main">
        {/* Site Info Box */}
        
        <div className="site-info">   
          <p>
  <strong>Coaching</strong> just got <strong>easier</strong>. With this <strong>Manager</strong>, you can <strong>build rosters</strong>, <strong>track progress</strong>, and <strong>keep your team</strong> (and parents!) in the loop — <strong>all in one place</strong>.
</p>

        </div>

        {/* Placeholder Image Box */}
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
