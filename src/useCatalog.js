import { createContext, useContext } from "react";

export const CatalogContext = createContext([]);
export function useCatalog() {
  return useContext(CatalogContext);
}
