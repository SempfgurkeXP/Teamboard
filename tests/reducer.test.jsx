import { expect, test } from "vitest"
import { defaultTaskList, reducer } from "../src/helpers"

const [taskPreset1, taskPreset2] = defaultTaskList()

//--------------------------------------------- TESTS ---------------------------------------------

test("Initialize the taskList, sort by modifiedAt", () => {
  expect(
    reducer([], {
      type: "initializeTaskList",
      data: [
        taskPreset1,
        taskPreset2,
        { id: 4, modifiedAt: "1075-03-08T08:54:29.545Z" },
        { id: 5, modifiedAt: "2026-10-21T19:42:13.999Z" },
        { id: 6, modifiedAt: "2026-08-21T21:21:21.975Z" },
      ],
    }),
  ).toStrictEqual([
    { id: 4, modifiedAt: "1075-03-08T08:54:29.545Z" },
    taskPreset1,
    taskPreset2,
    { id: 6, modifiedAt: "2026-08-21T21:21:21.975Z" },
    { id: 5, modifiedAt: "2026-10-21T19:42:13.999Z" },
  ])
})

test("Create a new task and add it to the taskList", () => {
  expect(
    reducer([taskPreset2], {
      type: "createTask",
      data: {
        id: 1,
        title: "Unterverteilung",
        desc: "Unterverteilung in Serverschrank bei Dingsapotheke neu machen",
        priority: "low",
        assignee: "Peter Lustig",
        timeStamp: "1995-05-15T15:55:05.550Z",
      },
    }),
  ).toStrictEqual([taskPreset2, taskPreset1])
})

test("Edits a task from the taskList", () => {
  expect(
    reducer([taskPreset1, taskPreset2], {
      type: "editTask",
      data: { id: 1, newValue: "doing", editKey: "status", synced: "syncing" },
    }),
  ).toStrictEqual([
    taskPreset2,
    {
      id: 1,
      title: "Unterverteilung",
      description: "Unterverteilung in Serverschrank bei Dingsapotheke neu machen",
      status: "doing",
      priority: "low",
      assignee: "Peter Lustig",
      type: "edited",
      synced: "syncing",
      createdAt: "1995-05-15T15:55:05.550Z",
      modifiedAt: "1995-05-15T15:55:05.550Z",
    },
  ])
})

test("Deletes a task from the taskList", () => {
  expect(reducer([taskPreset1, taskPreset2], { type: "deleteTask", data: { id: 1 } })).toStrictEqual([taskPreset2])
})
