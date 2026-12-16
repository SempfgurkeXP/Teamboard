//Simuliert backend server - wird nur von useTaskQuery aufgerufen

//--------------------------------------------- CONFIG ---------------------------------------------

const fail = 5 //Jede X Anfrage an die API wird im Schnitt failen; -1 to disable
const wait = 800 //Wait time in ms after each request (simulates ping)

const editableKeys = ["title", "description", "status", "priority", "assignee"]
const priorities = ["low", "medium", "high"]
const statuses = ["todo", "doing", "done"]

//--------------------------------------------- INITIALIZATION ---------------------------------------------

const controllers = new Map()

export function pushAPI(action, ...params) {
  const randomFail = Math.floor(Math.random() * fail) + 1

  const key = `${action}:${JSON.stringify(params)}`
  controllers.get(key)?.abort()
  const controller = new AbortController()
  controllers.set(key, controller)
  const { signal } = controller

  return new Promise((resolve, reject) => {
    const timer = setTimeout(pushTasks, wait)

    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(timer)
        reject(new DOMException("Veralteter Request", "AbortError"))
      },
      { once: true },
    )

    //save
    function pushTasks() {
      if (randomFail == 1) {
        reject(new Error("◬ Scheduled API error (push)"))
        return false
      }

      // --------------------------------------------- PUSH / COMMANDS ---------------------------------------------

      switch (action) {
        case "reset": {
          if (params.length != 2) {
            reject(new Error(`◬ Invalid amount of parameters: ${params.length}`))
            return false
          }
          const [newTaskList, resetID] = params
          const newID = localStorage.getItem("newID")
          Object.keys(localStorage).forEach((key) => {
            localStorage.removeItem(key)
          })
          newTaskList.forEach((task) => {
            localStorage.setItem(`task_${task.id}`, JSON.stringify(task))
          })
          resetID ? localStorage.setItem("newID", newTaskList.length + 1) : localStorage.setItem("newID", newID)
          resolve(true)
          break
        }

        // --------------------------------------------- PUSH / TASK ACTIONS ---------------------------------------------

        //create //new
        case "create": {
          if (params.length != 5 && params.length != 6) {
            reject(new Error(`◬ Invalid amount of parameters: ${params.length}`))
            return false
          }
          const [type, title, desc, assignee, priority, status = "todo"] = params
          if (!type || !title || !assignee) {
            reject(new Error("◬ Type, Title or Assignee missing!"))
            break
          }
          if (!priorities.includes(priority)) {
            reject(new Error(`◬ "${priority}" is no valid priority!`))
            break
          }
          if (!statuses.includes(status)) {
            reject(new Error(`◬ "${status}" is no valid status!`))
            break
          }
          const id = JSON.parse(localStorage.getItem("newID"))
          if (!id) {
            reject(new Error("◬ Server forgot the ID!"))
            let idArray = []
            Object.keys(localStorage).forEach((key) => {
              idArray = [key.slice(5), ...idArray]
            })
            localStorage.setItem("newID", Math.max(...idArray) + 1)
            break
          }
          const timeStamp = new Date().toISOString()
          const newTask = {
            id: id,
            title: title,
            description: desc,
            status: status,
            priority: priority,
            assignee: assignee,
            type: type,
            createdAt: timeStamp,
            modifiedAt: timeStamp,
          }
          localStorage.setItem(`task_${id}`, JSON.stringify(newTask))
          localStorage.setItem("newID", JSON.stringify(id + 1))
          resolve([id, timeStamp])
          break
        }

        //edit task
        case "edit": {
          if (params.length != 3) {
            reject(new Error(`◬ Invalid amount of parameters: ${params.length}`))
            return false
          }
          const [editKey, newValue, task] = params
          if (!task.id) {
            reject(new Error("◬ Task has no id"))
            break
          }
          if (!editableKeys.includes(editKey)) {
            reject(new Error(`◬ "${editKey}" is not editable!`))
            break
          }
          const timeStamp = new Date().toISOString()
          const targetTask = JSON.parse(localStorage.getItem(`task_${task.id}`))
          const newTask = { ...targetTask, [editKey]: newValue, type: "edited", modifiedAt: timeStamp }
          if (!localStorage.getItem(`task_${task.id}`)) {
            reject(new Error(`◬ Task ${task.id} does not exist on server`))
            break
          }
          if (!newTask.title) {
            reject(new Error(`◬ Task must have a title`))
            break
          }
          if (!newTask.assignee) {
            reject(new Error("◬ Task must have an assignee"))
            break
          }
          if (!statuses.includes(newTask.status)) {
            reject(new Error(`◬ "${newTask.status}" is no valid status!`))
            break
          }
          if (!priorities.includes(newTask.priority)) {
            reject(new Error(`◬ "${newTask.priority}" is no valid priority!`))
            break
          }
          localStorage.setItem(`task_${task.id}`, JSON.stringify(newTask))
          resolve(timeStamp)
          break
        }

        //delete
        case "delete": {
          if (params.length != 1) {
            reject(new Error(`◬ Invalid amount of parameters: ${params.length}`))
            return false
          }
          const id = params
          if (!localStorage.getItem(`task_${id}`)) {
            reject(new Error(`◬ Task ${id} does not exist on server`))
            return false
          }
          localStorage.removeItem(`task_${id}`)
          resolve(true)
          break
        }
        default:
          console.error(`◬ "${action}" is no valid action! (pushTasks, backend)`)
          reject(new Error(`◬ "${action}" is no valid action!`))
      }
    }
  })
}

export async function fetchAPI(action, ...params) {
  const randomFail = Math.floor(Math.random() * fail) + 1

  const key = `${action}:${JSON.stringify(params)}`
  controllers.get(key)?.abort()
  const controller = new AbortController()
  controllers.set(key, controller)
  const { signal } = controller

  return new Promise((resolve, reject) => {
    const timer = setTimeout(fetchTasks, wait)

    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(timer)
        reject(new DOMException("Veralteter Request", "AbortError"))
      },
      { once: true },
    )

    // --------------------------------------------- FETCH / LOAD ---------------------------------------------

    //load
    function fetchTasks() {
      if (randomFail == 1) {
        reject(new Error("◬ Scheduled API error (fetch)"))
        return false
      }

      //newID
      switch (action) {
        case "newID": {
          if (params.length != 0) {
            reject(new Error(`◬ Invalid amount of parameters: ${params.length}`))
            return false
          }
          resolve(localStorage.getItem("newID"))
          break
        }

        //timeStamp
        case "timeStamp": {
          if (params.length != 0) {
            reject(new Error(`◬ Invalid amount of parameters: ${params.length}`))
            return false
          }
          resolve(new Date().toISOString())
          break
        }

        //task - One individual task
        case "task": {
          if (params.length != 1) {
            reject(new Error(`◬ Invalid amount of parameters: ${params.length}`))
            return false
          }
          const [id] = params
          resolve(JSON.parse(localStorage.getItem(`task_${id}`)))
          break
        }

        //all - Full initial taskList
        case "all": {
          if (params.length != 0) {
            reject(new Error(`◬ Invalid amount of parameters: ${params.length}`))
            return false
          }

          //Calculate newID
          let idArray = []
          Object.keys(localStorage).forEach((key) => {
            idArray = [key.slice(5), ...idArray]
          })
          let newID = Math.max(...idArray) + 1
          if (newID == -Infinity) {
            newID = 1
          }
          localStorage.setItem("newID", newID)

          const data = Object.keys(localStorage)
            .filter((key) => key.includes("task_"))
            .map((key) => ({
              ...JSON.parse(localStorage.getItem(key)),
              synced: true,
            }))
          resolve(data)
          break
        }
        default:
          console.error(`◬ "${action}" is no valid action! (pushTasks, backend)`)
          reject(new Error(`◬ "${action}" is no valid action!`))
      }
    }
  })
}
