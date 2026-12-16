//Defines context to be used by Providers

import { createContext } from "react"

export const InputContext = createContext(null) //Key Input - Maybe später umbauen auf non-global
export const TasksContext = createContext([]) //Gesamte taskList (ungefiltert)
export const TasksDispatchContext = createContext(null)
export const ThemeContext = createContext("dark")
