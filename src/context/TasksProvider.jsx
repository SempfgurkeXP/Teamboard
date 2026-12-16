import { useCallback, useReducer } from "react"
import { TasksContext, TasksDispatchContext } from "../context"
import { reducer, useTaskQuery } from "../helpers"

function TasksProvider({ children }) {
  const [taskList, dispatch] = useReducer(reducer, [])
  const { save, load, command } = useTaskQuery(dispatch)

  const actions = useCallback({ dispatch, save, load, command }, [])

  return (
    <TasksContext value={taskList}>
      <TasksDispatchContext value={actions}>{children}</TasksDispatchContext>
    </TasksContext>
  )
}

export default TasksProvider
