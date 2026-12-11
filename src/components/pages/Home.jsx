import { Link } from "react-router-dom";
import "./Home.css";

export default function Home() {
  return (
    <section className="library-home">
      <h1>Welcome to Hibr Library</h1>
      <p>Explore fiction, religious texts, and academic resources for study and lifelong learning.</p>
      <div className="home-container">
        <p className="slogan">Plant the seed of learning, and watch your success grow.</p>
      </div>

      <h2>Browse the collections</h2>
      <nav className="bookimage" aria-label="Browse collections">
        <Link to="/religious" className="button1">Religious books</Link>
        <Link to="/academic" className="button2">Academic books</Link>
        <Link to="/books" className="button3">Fiction books</Link>
      </nav>

      <section className="upcoming-images">
        <h2>Coming soon</h2>
        <h3>Movie galleries</h3>
        <img src="/gallery.jpg" alt="" loading="lazy" />
        <img src="/gallry2.jpg" alt="" loading="lazy" />
        <img src="/gallery%203.jpg" alt="" loading="lazy" />

        <h3>Short videos</h3>
        <img src="/vidio1.jpg" alt="" loading="lazy" />
        <img src="/vidios3.jpg" alt="" loading="lazy" />

        <h3>Music</h3>
        <img src="/audio1.jpg" alt="" loading="lazy" />
        <img src="/audio2.jpg" alt="" loading="lazy" />
        <img src="/audio3.jpg" alt="" loading="lazy" />
      </section>
    </section>
  );
}
