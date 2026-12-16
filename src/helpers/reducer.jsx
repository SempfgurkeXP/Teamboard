//Handles local (client-side) task changes

import { check, sort } from "../helpers"

function reducer(state, action) {
  if (!check("isArray", state)) {
    console.error(`◬ ${state} is not an array! (reducer)`)
    return state
  }

  //initializeTaskList
  switch (action.type) {
    case "initializeTaskList":
      return sort(action.data, "modifiedAt")

    //createTask //new //add
    case "createTask": {
      const { id, title, desc = "", status = "todo", priority, assignee, type = "default", timeStamp } = action.data
      const newTask = {
        id: id,
        title: title,
        description: desc,
        status: status,
        priority: priority,
        assignee: assignee,
        type: type,
        synced: true,
        createdAt: timeStamp,
        modifiedAt: timeStamp,
      }
      return [...state, newTask]
    }

    //editTask
    case "editTask": {
      const targetTask = state.find((task) => task.id == action.data.id)
      if (!targetTask) {
        return state
      }
      const {
        id,
        newValue = id,
        editKey = "id",
        type = "edited",
        synced,
        modifiedAt = targetTask.modifiedAt,
      } = action.data
      const newList = state.filter((entry) => entry.id != id)
      const newTask = {
        ...targetTask,
        [editKey]: newValue,
        type: type,
        synced: synced,
        modifiedAt: modifiedAt,
      }
      return [...newList, newTask]
    }

    //deleteTask
    case "deleteTask": {
      const { id } = action.data
      const newList = state.filter((task) => task.id != id)
      return newList
    }
    default:
      console.error(`◬ Unkown action: "${action.type}" (reducer)`)
      return state
  }
}

export default reducer
