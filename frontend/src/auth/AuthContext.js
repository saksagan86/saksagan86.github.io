import { createContext, useContext } from "react";

// De context deelt de ingelogde gebruiker met alle componenten.
export const AuthContext = createContext(null);

export function useAuth() {
  return useContext(AuthContext);
}
