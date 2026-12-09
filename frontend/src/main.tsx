import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { AuthProvider } from "./lib/auth";
import { DraftProvider } from "./lib/draft";
import { PrefsProvider } from "./lib/prefs";
import { DonorProvider } from "./lib/donor";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <PrefsProvider>
        <AuthProvider>
          <DonorProvider>
            <DraftProvider>
              <App />
            </DraftProvider>
          </DonorProvider>
        </AuthProvider>
      </PrefsProvider>
    </BrowserRouter>
  </StrictMode>,
);
