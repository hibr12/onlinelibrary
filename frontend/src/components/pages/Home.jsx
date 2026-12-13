import { Link } from "react-router-dom";
import { FiArrowRight, FiBookOpen, FiCompass, FiFeather, FiLayers } from "react-icons/fi";
import { useCatalog } from "../../useCatalog";
import BookTile from "../books/BookTile";
import "./Home.css";

const collections = [
  { title: "Fiction", description: "Novels, classics, and Ethiopian literature.", to: "/books", icon: FiFeather },
  { title: "Academic", description: "Resources for study and lifelong learning.", to: "/academic", icon: FiLayers },
  { title: "Religious", description: "Sacred texts and spiritual reading.", to: "/religious", icon: FiBookOpen },
];

const featuredIds = [
  "fiction-dertogada",
  "fiction-crime-and-punishment",
  "academic-general-physics",
  "religious-holy-bible",
];

export default function Home() {
  const catalog = useCatalog();
  const featured = featuredIds.map(id => catalog.find(book => book.id === id)).filter(Boolean);
  return (
    <>
      <section className="library-hero" aria-labelledby="hero-title">
        <div className="hero-content">
          <h1 id="hero-title">Find your next<br />great read.</h1>
          <p>Explore Ethiopian fiction, world classics, academic resources, and sacred texts in one digital library.</p>
          <Link className="button button-light" to="/search"><FiCompass aria-hidden="true" /> Browse the catalog <FiArrowRight aria-hidden="true" /></Link>
        </div>
      </section>

      <section className="home-section" aria-labelledby="collections-title">
        <h2 id="collections-title">Browse collections</h2>
        <div className="collection-grid">
          {collections.map(({ title, description, to, icon }) => {
            const Icon = icon;
            return (
              <Link className="collection-card" key={to} to={to}>
                <span className="collection-icon"><Icon aria-hidden="true" /></span>
                <div><h3>{title}</h3><p>{description}</p></div>
                <FiArrowRight className="collection-arrow" aria-hidden="true" />
              </Link>
            );
          })}
        </div>
      </section>

      <section className="home-section" aria-labelledby="featured-title">
        <div className="section-heading">
          <h2 id="featured-title">Featured books</h2>
          <Link className="text-action" to="/search">View all books <FiArrowRight aria-hidden="true" /></Link>
        </div>
        <div className="books-container">
          {featured.map((book) => <BookTile book={book} key={book.id} />)}
        </div>
      </section>
    </>
  );
}
