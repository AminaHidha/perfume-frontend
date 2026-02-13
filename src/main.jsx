import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { BrowserRouter } from "react-router-dom";
import SearchProvider from "./components/SearchContext";
import { GoogleOAuthProvider } from "@react-oauth/google";

const GOOGLE_CLIENT_ID = "YOUR_GOOGLE_CLIENT_ID_HERE";

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <StrictMode>
      <GoogleOAuthProvider clientId={"84644872166-4c0llvq9a0m9vo450chiminqj71nkecn.apps.googleusercontent.com"}>
        <SearchProvider>
          <App />
        </SearchProvider>
      </GoogleOAuthProvider>
    </StrictMode>
  </BrowserRouter>
);
