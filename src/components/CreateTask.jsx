import { memo, useContext, useEffect, useRef, useState } from "react"
import { InputContext, ThemeContext } from "../context"
import { format } from "../helpers"

let prepareFocus = false

const CreateTask = memo(function CreateTask({ newTask, error, keyInput }) {
  const [tempTitle, setTempTitle] = useState("")
  const [tempDesc, setTempDesc] = useState("")
  const [tempAssignee, setTempAssignee] = useState("")
  const [priority, setPriority] = useState("medium")
  const overrideDefaultInput = useContext(InputContext)
  const { theme, toggleTheme } = useContext(ThemeContext)
  const inputRef = useRef(null)

  function select(priority) {
    setPriority(priority)
  }
  let style = "entry " + priority + " button click"

  useEffect(() => {
    if (!prepareFocus && keyInput == "N") {
      prepareFocus = true
    } else if (prepareFocus && keyInput != "N") {
      inputRef.current.focus()
      prepareFocus = false
    }
  }, [keyInput])

  async function input(e) {
    if (e.key == "Enter" && !e.shiftKey) {
      e.preventDefault()
      const form = e.currentTarget.form
      if ((await submit()) == "error") {
        form?.requestSubmit()
      }
    }
  }

  async function submit() {
    let result
    if (await newTask(tempTitle, tempDesc, tempAssignee, priority)) {
      setTempTitle("")
      setTempDesc("")
      setTempAssignee("")
      result = "success"
    } else {
      result = "error"
    }
    return result
  }

  return (
    <div className="table-toprow">
      <div>
        <div className="flex">
          <h1>Create new Task</h1>
          <p className="click" onClick={() => toggleTheme()}>
            <u>Theme: {format("capitalize", theme)}</u>
          </p>
        </div>
        <form action={() => submit()}>
          <textarea
            id="title"
            name="title"
            onChange={(e) => setTempTitle(e.target.value)}
            onBlur={() => (overrideDefaultInput.current = false)}
            onFocus={() => (overrideDefaultInput.current = true)}
            placeholder="Titel"
            ref={inputRef}
            value={tempTitle}
            onKeyDown={(e) => input(e)}
            required
          />
          <textarea
            id="desc"
            name="desc"
            onChange={(e) => setTempDesc(e.target.value)}
            onBlur={() => (overrideDefaultInput.current = false)}
            onFocus={() => (overrideDefaultInput.current = true)}
            placeholder="Beschreibung"
            value={tempDesc}
          />
          <textarea
            id="assignee"
            name="assignee"
            onChange={(e) => setTempAssignee(e.target.value)}
            onBlur={() => (overrideDefaultInput.current = false)}
            onFocus={() => (overrideDefaultInput.current = true)}
            placeholder="Person"
            value={tempAssignee}
            onKeyDown={(e) => input(e)}
            required
          />
          <div className="flex">
            <p>
              <u>Priorität:</u>
            </p>
            <p className="click" onClick={() => select("low")}>
              low
            </p>
            <p className="click" onClick={() => select("medium")}>
              medium
            </p>
            <p className="click" onClick={() => select("high")}>
              high
            </p>
          </div>
        </form>
        <div className="flex">
          <p className={style} onClick={() => submit()}>
            Create Task
          </p>
          <p className="error">
            <u>
              <b>{error}</b>
            </u>
          </p>
        </div>
      </div>
    </div>
  )
})

export default CreateTask
