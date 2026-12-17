import { useEffect, useState } from "react"
import { ThemeContext } from "../context"

const themes = {
  dark: {
    "--bg-1": "#000000",
    "--bg-2": "#111111",
    "--bg-3": "#222222",
    "--bg-4": "#333333",
    "--hl-1": "#2d3877",
    "--txt-1": "#ffffff",
    "--txt-2": "#eeeeee",
    "--yellow": "#c7b04b",
  },
  light: {
    "--bg-1": "#cccccc",
    "--bg-2": "#dddddd",
    "--bg-3": "#eeeeee",
    "--bg-4": "#ffffff",
    "--hl-1": "#d4defa",
    "--txt-1": "#111111",
    "--txt-2": "#000000",
    "--yellow": "#e7b900",
  },
}

function ThemeProvider({ children }) {
  let initialTheme = localStorage.getItem("theme")
  if (!initialTheme) {
    initialTheme = "dark"
  }

  const [theme, setTheme] = useState(initialTheme)

  function toggleTheme() {
    theme == "dark" ? setTheme("light") : setTheme("dark")
  }

  useEffect(() => {
    console.log("Updated theme: " + theme)
    localStorage.setItem("theme", theme)
    Object.entries(themes[theme]).forEach(([property, value]) => {
      document.documentElement.style.setProperty(property, value)
    })
  }, [theme])

  return <ThemeContext value={{ theme, toggleTheme }}>{children}</ThemeContext>
}

export default ThemeProvider
