import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import App from "./App.jsx"
import "./index.css"

import { InputProvider, ThemeProvider } from "./context"

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <InputProvider>
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </InputProvider>
  </StrictMode>,
)
