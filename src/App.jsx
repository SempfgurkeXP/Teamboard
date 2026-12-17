import { useCallback, useContext, useEffect, useMemo, useReducer, useState } from "react"
import { InputContext } from "./context"
import { Board, CreateTask, Search, Sync } from "./components"
import { reducer, sort, useTaskQuery } from "./helpers"

console.log("\x1b[1;3m%s\x1b[0m", `Teamboard Version: ${__APP_VERSION__}`)

function App() {
  const [error, setError] = useState("")
  const [filters, setFilters] = useState({ title: "", assignee: "" })
  const [loading, setLoading] = useState("initialLoad")
  const [keyInput, setKeyInput] = useState("")
  const [resetKeySync, setResetKeySync] = useState(1)
  const [taskList, dispatch] = useReducer(reducer, [])
  const overrideDefaultInput = useContext(InputContext)
  const { save, command } = useTaskQuery(dispatch)
  let searchTitle

  //ReRender - Gefilterte tasks
  const tasks = useMemo(() => {
    const { assignee, ...softFilters } = filters
    return taskList.filter((task) => {
      //Hard filters (need to be identical)
      const matchesAssignee = assignee ? task.assignee.toLowerCase() == assignee : true

      //Soft filters (only need to include) - All filters that are not hard filters
      const matchesSoftFilters =
        softFilters ?
          Object.entries(softFilters).every(([key, value]) => task[key].toLowerCase().includes(value.toLowerCase()))
        : true
      return matchesSoftFilters && matchesAssignee
    })
  }, [taskList, filters])

  //Für Dropdown search, uniqueAssignees
  const uniqueAssignees = useMemo(() => {
    const { assignee, ...otherFilters } = filters
    return sort(
      taskList.filter((task) =>
        Object.entries(otherFilters).every(([key, value]) => task[key].toLowerCase().includes(value.toLowerCase())),
      ),
      "assignee",
      "noDuplicates",
    )
  }, [taskList, filters])

  //Window title - Zeigt Menge an unfertigen Tasks an
  useEffect(() => {
    const unfinishedTasks = taskList.filter((task) => ["todo", "doing"].includes(task.status)).length
    document.title = !unfinishedTasks ? "Teamboard" : `(${unfinishedTasks}) Teamboard`
  }, [taskList])

  // --------------------------------------------- COMMANDS ---------------------------------------------

  const newTask = useCallback(
    async (title, desc, assignee, priority) => {
      let result

      function clear(command, message = "") {
        command && console.log("\x1b[1;31m%s\x1b[0m", `Executed ${title} ${message}`)
        result = "success"
        setError("")
      }

      //command: log - Log whatever was entered into assingee field
      if (title == "log" && !desc && assignee) {
        try {
          result = "success"
          console.log(eval(assignee))
        } catch {
          console.log("\x1b[1;31m%s\x1b[0m", `◬ "${assignee}" existiert nicht!`)
        }

        //command: reload - Forces Sync to trigger again to reload the TaskBoard from server
      } else if (title == "reload" && !desc && !assignee) {
        setResetKeySync((prev) => prev + 1)
        clear(true)

        //command: reset - Reset to the default 8 tasks
      } else if (title == "reset" && !desc && !assignee) {
        ;(await command("reset", setError)) && clear(true)

        //command: spam - 500 tasks with random values and ~4000 random symbols in each description
      } else if (title == "spam" && !desc && !assignee) {
        ;(await command("spam", setError)) && clear(true)

        //command: fill - similar to spam but fills total amount of tasks to desired amount
      } else if (title == "fill" && !desc && assignee) {
        ;(await command("fill", setError, assignee, taskList)) && clear(true)

        //command: clear - Delete all tasks that were created by "spam" and not edited
      } else if (title == "clear" && !desc && !assignee) {
        const clearedTasks = await command("clear", setError, taskList)
        clearedTasks && clear(true, `(cleared ${clearedTasks} tasks)`)

        // --------------------------------------------- TASK STATES ---------------------------------------------

        //create //new
      } else if (!title) {
        setError("ERROR: Empty title")
        result = false
      } else if (!assignee) {
        setError("Must assign a person")
        result = false
      } else {
        result = await save("create", title, desc, assignee, priority, clear, setError)
      }
      return result
    },
    [taskList],
  )

  //edit task
  const editTask = useCallback(async (editKey, newValue, task) => {
    if (!newValue && ["title", "assignee"].includes(editKey)) {
      console.warn(`◬ Edit Task: ${editKey} must not be empty!`)
      return false
    }
    if (!task.id) {
      console.error(`◬ Task ${task.id} could not be found!`)
      return false
    }
    if (task[editKey] == newValue) {
      console.warn(`◬ Edit Task: ${editKey} did not change!`)
      return true
    }
    return await save("edit", editKey, newValue, task)
  }, [])

  //delete task
  const deleteTask = useCallback((id) => {
    if (!id) {
      console.error(`◬ Task ${id} could not be found!`)
      return null
    }
    save("delete", id)
  }, [])

  //Smarte Filter - Sollte nur bei "const [filters, setFilters]" oben eine Anpassung brauchen um neue Filter zu supporten
  const searchTask = useCallback((type, search, noLog) => {
    setFilters((prev) => {
      if (prev[type] == undefined) {
        console.error(`◬ "${type}" is no valid filter (searchTask)`)
        return prev
      }
      return { ...prev, [type]: search.toLowerCase() }
    })
    if (type == "title") {
      searchTitle = search
    }
    !noLog && console.log("\x1b[30m%s\x1b[0m", `   search ${type}: ${search}`)
  }, [])

  //keyInput
  useEffect(() => {
    function triggerDown(e) {
      !overrideDefaultInput.current && setKeyInput(e.key.toUpperCase())
    }
    function triggerUp() {
      setKeyInput()
    }
    window.addEventListener("keydown", triggerDown)
    window.addEventListener("keyup", triggerUp)
    return () => {
      window.removeEventListener("keydown", triggerDown)
      window.addEventListener("keyup", triggerUp)
    }
  }, [])

  return (
    <div>
      <CreateTask newTask={newTask} error={error} keyInput={keyInput} />
      <Search searchTask={searchTask} search={searchTitle} uniqueAssignees={uniqueAssignees} keyInput={keyInput} />
      <Sync dispatch={dispatch} setLoading={setLoading} key={resetKeySync} />
      <Board tasks={tasks} deleteTask={deleteTask} editTask={editTask} loading={loading} />
    </div>
  )
}

export default App
