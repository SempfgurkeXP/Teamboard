import { expect, test } from "vitest"
import { defaultTaskList, sort } from "../src/helpers"

const [taskPreset1, taskPreset2, taskPreset3, taskPreset4] = defaultTaskList()

test("Sorts taskList by assignees, only outputs assignees and removes duplicates", () => {
  expect(
    sort([taskPreset1, taskPreset1, taskPreset2, taskPreset3, taskPreset4], "assignee", "noDuplicates"),
  ).toStrictEqual(["Gandalf", "Lisa", "Peter Lustig"])
})
