import { useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { CatalogContext } from "./useCatalog";
import { libraryApi } from "./libraryApi";

export default function CatalogProvider({ children }) {
  const { key } = useLocation();
  const [books, setBooks] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    libraryApi("books").then(({ books }) => {
      if (active) setBooks(books);
    }).catch(() => {
      if (active) setError(true);
    });
    return () => { active = false; };
  }, [key]);

  if (error) return (
    <p role="alert">The catalog could not load. <button onClick={() => window.location.reload()}>Retry</button></p>
  );
  if (!books) return <p role="status">Loading books…</p>;
  return <CatalogContext.Provider value={books}>{children}</CatalogContext.Provider>;
}
