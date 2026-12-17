import { useCallback } from "react"
import { useTaskQuery } from "../helpers"

function TasksProvider({ children }) {
  const { save, load, command } = useTaskQuery(dispatch)

  const actions = useCallback({ save, load, command }, [])

  return <TasksDispatchContext value={actions}>{children}</TasksDispatchContext>
}

export default TasksProvider
