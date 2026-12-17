//All task changes are handled here

import { useEffect, useRef, useState } from "react"
import { check, defaultTaskList, gen } from "../helpers"
import { fetchAPI, pushAPI } from "../../backend/server"

let retryAction

function useTaskQuery(dispatch) {
  const [progress1, setProgress1] = useState(0)
  const [progress2, setProgress2] = useState(3)
  const retry = useRef(0)
  const [status, setStatus] = useState(true)

  //Macht den Übergang im Ladebalken smooth
  useEffect(() => {
    setProgress2(progress1 + 3)
  }, [progress1])

  function working(progress, message) {
    setProgress1(progress)
    setStatus(message)
  }

  function queryComplete(message, success, unfinishedTasks) {
    setStatus(message)
    if (success) {
      console.log("\x1b[32m%s\x1b[0m", `Task list overriden, ${unfinishedTasks} unfinished tasks!`)
      retry.current == 0
      setProgress1(100)
      setStatus(false)
    } else {
      retry.current++
      retryAction == "load" && load("all")
    }
  }

  //--------------------------------------------- COMMANDS ---------------------------------------------

  async function command(action, setError, ...params) {
    const statuses = ["todo", "doing", "done"]
    const priorities = ["low", "medium", "high"]
    let result

    //reset
    switch (action) {
      case "reset": {
        setError("Resetting board...")
        try {
          const newTaskList = defaultTaskList()
          await pushAPI("reset", newTaskList, true)
          dispatch({ type: "initializeTaskList", data: newTaskList })
          result = true
        } catch (err) {
          if (err.name == "AbortError") {
            console.log("Aborting previous identical request")
          } else {
            setError("Failed to reset!")
            console.error(err)
          }
        }
        break
      }

      //spam - Pusht 500 tasks einzeln auf server, lädt anschließend das board neu
      case "spam": {
        setError("Executing Spam")
        try {
          for (let i = 0; i < 500; i++) {
            const title = i + "_" + gen("garbage", 1)
            const desc = gen("garbage", 400)
            const status = statuses[Math.floor(Math.random() * statuses.length)]
            const priority = priorities[Math.floor(Math.random() * priorities.length)]
            const assignee = `\uffff SPAM ${Math.floor(Math.random() * 10)}`
            pushAPI("create", "spam", title, desc, assignee, priority, status)
          }
          await load("all")
          result = true
        } catch (err) {
          if (err.name == "AbortError") {
            console.log("Aborting previous identical request")
          } else {
            setError("Failed to spam!")
            console.log(err)
          }
        }
        break
      }

      //fill - Generiert X tasks und pusht alle gemeinsam auf server, lädt anschließend das board neu
      case "fill": {
        const [amount, taskList] = params
        const amountTaskList = taskList.length
        if (!check("isNumber", amount)) {
          setError("No valid number!")
          break
        }
        if (amount > 1000) {
          setError("Not more than 1000 allowed!")
          break
        }
        if (amount <= amountTaskList) {
          setError("More tasks already exist!")
          break
        }
        setError(`Filling to ${amount} tasks`)
        try {
          const [fetchedID, timeStamp] = await Promise.all([fetchAPI("newID"), fetchAPI("timeStamp")])
          let newID = fetchedID
          let newTaskList = taskList
          for (let i = amountTaskList; i < amount; i++) {
            const newTask = {
              id: newID,
              title: i + "_" + gen("garbage", 1),
              description: gen("garbage", 400),
              status: statuses[Math.floor(Math.random() * statuses.length)],
              priority: priorities[Math.floor(Math.random() * priorities.length)],
              assignee: `\uffff FILL`,
              type: "fill",
              synced: true,
              createdAt: timeStamp,
              modifiedAt: timeStamp,
            }
            newID++
            newTaskList = [...newTaskList, newTask]
          }
          pushAPI("reset", newTaskList)
          await load("all")
          result = true
        } catch (err) {
          if (err.name == "AbortError") {
            console.log("Aborting previous identical request")
          } else {
            setError("Failed to fill!")
            console.log(err)
            result = false
          }
        }
        break
      }

      //clear - Reinigt eine Kopie der lokalen taskList und lädt sie auf den Server, lädt anschließend das board neu
      case "clear": {
        setError("Clearing spam-tasks")
        try {
          const [taskList] = params
          const clearedList = taskList.filter((task) => !["spam", "fill"].includes(task.type))
          pushAPI("reset", clearedList, false)
          await load("all")
          const clearedTasks = taskList.length - clearedList.length
          result = clearedTasks === 0 ? "0" : clearedTasks
        } catch (err) {
          if (err.name == "AbortError") {
            console.log("Aborting previous identical request")
          } else {
            setError("Failed to clear!")
            result = false
          }
        }
        break
      }
      default:
        console.error(`◬ "${action}" is no valid action! (commands, useTaskQuery)`)
    }
    return result
  }

  //--------------------------------------------- SAVE / PUSH ---------------------------------------------

  async function save(action, ...params) {
    let result

    //create //new
    switch (action) {
      case "create": {
        const [title, desc, assignee, priority, clear, setError] = params
        setError("Creating task...")
        try {
          const [id, timeStamp] = await pushAPI(action, "default", title, desc, assignee, priority)
          dispatch({
            //create //new
            type: "createTask",
            data: {
              id: id,
              title: title,
              desc: desc,
              priority: priority,
              assignee: assignee,
              timeStamp: timeStamp,
            },
          })
          console.log(`Task ${id} created, title: ${title}`)
          result = true
          clear()
        } catch (err) {
          if (err.name == "AbortError") {
            console.log("Aborting previous identical request")
          } else {
            setError("Failed to create task!")
            console.error(err)
            result = false
          }
        }
        return result
      }

      //edit
      case "edit": {
        const [editKey, newValue, task] = params
        dispatch({
          //initial edit
          type: "editTask",
          data: { id: task.id, newValue: newValue, editKey: editKey, synced: "syncing" },
        })
        try {
          const timeStamp = await pushAPI(action, ...params)
          dispatch({
            //confirm edit
            type: "editTask",
            data: { id: task.id, newValue: newValue, editKey: editKey, synced: true, modifiedAt: timeStamp },
          })
          console.log(`Edited ${editKey} of task ${task.id} from "${task[editKey]}" to "${newValue}"`)
          result = true
        } catch (err) {
          if (err.name == "AbortError") {
            console.log("Aborting previous identical request")
          } else {
            dispatch({
              //rollback edit
              type: "editTask",
              data: { id: task.id, newValue: task[editKey], editKey: editKey, type: task.type, synced: true },
            })
            console.error(err)
            result = false
          }
        }
        return result
      }

      //delete
      case "delete": {
        const [id] = params
        dispatch({ type: "editTask", data: { id: id, synced: "deleting" } })
        try {
          await pushAPI(action, ...params)
          dispatch({ type: "deleteTask", data: { id: id } })
          console.log("Deleted task: " + id)
        } catch (err) {
          if (err.name == "AbortError") {
            console.log("Aborting previous identical request")
          } else {
            dispatch({ type: "editTask", data: { id: id, synced: true } })
            console.error(err)
          }
        }
        break
      }
      default:
        console.error(`◬ "${action}" is no valid action! (save, useTaskQuery)`)
    }
  }

  //--------------------------------------------- LOAD / FETCH ---------------------------------------------

  async function load(action, ...params) {
    switch (action) {
      //all
      case "all": {
        working(3, "Initializing")
        retryAction = "load"
        retry.current > 0 ? working(30, `Trying again (${retry.current})`) : working(5, "Loading tasks from server")
        try {
          const data = await fetchAPI(action)
          working(90, "Received data from server")
          const taskCount = data.length
          const unfinishedTasks = data.filter((task) => task.status == "todo" || task.status == "doing").length
          queryComplete(`Loaded ${taskCount} tasks from server!`, "success", unfinishedTasks)
          dispatch({ type: "initializeTaskList", data: data })
        } catch (err) {
          if (err.name == "AbortError") {
            console.log("Aborting previous identical request")
          } else {
            console.error(err)
            queryComplete("Failed to load tasks!")
            dispatch({ type: "initializeTaskList", data: [] })
          }
        }
        break
      }

      //task
      case "task": {
        let result
        try {
          result = await fetchAPI(action, ...params)
        } catch (err) {
          if (err.name == "AbortError") {
            console.log("Aborting previous identical request")
          } else {
            result = err
          }
        }
        return result
      }
      default:
        console.error(`◬ "${action}" is no valid action! (load, useTaskQuery)`)
    }
  }
  return { status, save, load, progress1, progress2, command }
}

export default useTaskQuery
