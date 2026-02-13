import React, { createContext, useState } from "react";

// ✅ Named export: Context (used in Navbar, Products, Category pages)
export const Context = createContext({
  search: "",
  setSearch: () => {},
});

// ✅ Default export: Provider
export default function SearchProvider({ children }) {
  const [search, setSearch] = useState("");

  return (
    <Context.Provider value={{ search, setSearch }}>
      {children}
    </Context.Provider>
  );
}
