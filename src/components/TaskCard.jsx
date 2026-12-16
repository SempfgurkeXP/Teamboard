import { memo, useContext, useEffect, useRef, useState } from "react"
import { TasksDispatchContext } from "../context"
import { format } from "../helpers"

const TaskCard = memo(function TaskCard({
  task,
  deleteTask,
  editTask,
  showDetails,
  setShowDetails,
  overrideDefaultInput,
}) {
  const [detailAssignee, setDetailAssignee] = useState(false)
  const detailAssigneeValue = useRef(task.assignee)
  const [detailDesc, setDetailDesc] = useState(false)
  const detailDescValue = useRef(task.description)
  const editTitleValue = useRef(task.title)
  const { load } = useContext(TasksDispatchContext)
  const [showTitleEdit, setShowTitleEdit] = useState(false)
  const style = "entry " + task.priority
  const { synced, status } = task

  //Cancel detail window edits when window gets closed
  useEffect(() => {
    if (!showDetails) {
      setDetailDesc(false)
      setDetailAssignee(false)
    }
  }, [showDetails])

  return (
    <div
      className={style}
      onContextMenu={async (e) => {
        //Show detail window and log information about the task on right click
        if (!showDetails) {
          e.preventDefault()
          setShowDetails(task.id)
          const syncedLog = synced == true ? "(Local):  " : "(Local - Not synced) "
          console.log([`${syncedLog}ID: ${task.id} - type: ${task.type} - ${task.assignee}`, task])
          const data = await load("task", task.id)
          const info = data ? `ID: ${data.id} - type: ${data.type} - ${data.assignee}` : ""
          console.log([`(Server): ${info}`, data])
        }
      }}>
      {/*Buttons*/}
      {synced == true ?
        <div className="card">
          <p className="arrow click" onClick={() => synced && editTask("status", "doing", task)}>
            {status == "todo" && "→"}
          </p>
          <p className="arrow click" onClick={() => synced && editTask("status", "todo", task)}>
            {status == "doing" && "←"}
          </p>
          <p className="arrow click" onClick={() => synced && editTask("status", "done", task)}>
            {status == "doing" && "→"}
          </p>
          <p className="arrow click" onClick={() => synced && editTask("status", "doing", task)}>
            {status == "done" && "←"}
          </p>
          <p className="delete click" onClick={() => synced && deleteTask(task.id)}>
            ✕
          </p>
        </div>
      : <p>
          <b>{format("capitalize", synced)}...</b>
        </p>
      }
      {/*Title Edit*/}
      {showTitleEdit ?
        <form
          action={(formData) => {
            const newTitle = formData.get("editTitle")
            editTitleValue.current = newTitle
            if (synced) {
              editTask("title", newTitle, task).then((success) => {
                if (success) {
                  setShowTitleEdit(false)
                  overrideDefaultInput.current = false
                } else {
                  setShowTitleEdit(true)
                }
              })
            }
          }}
          onKeyDown={(e) => {
            e.stopPropagation()
            if (e.key == "Escape") {
              setShowTitleEdit(false)
              overrideDefaultInput.current = false
            }
          }}>
          <input
            autoComplete="off"
            autoFocus
            className="small"
            defaultValue={editTitleValue.current}
            id="editTitle"
            name="editTitle"
            onBlur={() => (overrideDefaultInput.current = false)}
            onFocus={() => (overrideDefaultInput.current = true)}
            placeholder="Enter new Title"></input>
        </form>
      : <div className="tooltip" onDoubleClick={() => synced && setShowTitleEdit(true)}>
          {synced ?
            <div className="tooltipcontainer">
              <span className="tooltiptext down">Double click to edit</span>
            </div>
          : null}
          <p>{task.title}</p>
        </div>
      }
      {/*========== Detailfenster Popup ==========*/}
      {showDetails == task.id ?
        <div className="popup">
          <div>
            {/*ID und Close Button*/}
            <div className="flex top">
              <b>
                <span className="tooltip click" onClick={() => setShowDetails(false)}>
                  <div className="tooltipcontainer">
                    <span className="tooltiptext instant down">Close</span>
                  </div>
                  ✕{" "}
                </span>
                <u>Showing Details for Task: {task.id}</u>
              </b>
            </div>
            {/*Title*/}
            <p>
              <b>ㅤTitle: </b>
              {task.title}
            </p>
            {/*Description*/}
            <div className="flex top">
              <span className="tooltip click" onClick={() => setDetailDesc(true)}>
                <div className="tooltipcontainer">
                  <span className="tooltiptext instant down">Edit Description</span>
                </div>
                ⇶{" "}
              </span>
              <span>
                <b>Description: </b>
                {detailDesc ?
                  <form
                    action={(formData) => {
                      const newDesc = formData.get("detailDesc")
                      detailDescValue.current = newDesc
                      if (synced) {
                        editTask("description", newDesc, task).then((success) => {
                          if (success) {
                            setDetailDesc(false)
                            overrideDefaultInput.current = false
                          } else {
                            setDetailDesc(true)
                          }
                        })
                      }
                    }}
                    onKeyDown={(e) => {
                      e.stopPropagation()
                      if (e.key == "Escape") {
                        setDetailDesc(false)
                        overrideDefaultInput.current = false
                      }
                    }}>
                    <input
                      autoComplete="off"
                      autoFocus
                      className="small"
                      defaultValue={detailDescValue.current}
                      id="detailDesc"
                      name="detailDesc"
                      onBlur={() => (overrideDefaultInput.current = false)}
                      onFocus={() => (overrideDefaultInput.current = true)}
                      placeholder="Enter new Description"></input>
                  </form>
                : task.description}
              </span>
            </div>
            {/*Status, Priority*/}
            <p>
              <b>ㅤStatus: </b>
              {format("capitalize", task.status)}
            </p>
            <p>
              <b>ㅤPriority: </b>
              {format("capitalize", task.priority)}
            </p>
            {/*Assignee*/}
            <div className="flex top">
              <span className="tooltip click" onClick={() => setDetailAssignee(true)}>
                <div className="tooltipcontainer">
                  <span className="tooltiptext instant down">Edit Assignee</span>
                </div>
                ⇶{" "}
              </span>
              <span>
                <b>Assignee: </b>
                {detailAssignee ?
                  <form
                    action={(formData) => {
                      const newAssignee = formData.get("detailAssignee")
                      detailAssigneeValue.current = newAssignee
                      if (synced) {
                        editTask("assignee", newAssignee, task).then((success) => {
                          if (success) {
                            setDetailAssignee(false)
                            overrideDefaultInput.current = false
                          } else {
                            setDetailAssignee(true)
                          }
                        })
                      }
                    }}
                    onKeyDown={(e) => {
                      e.stopPropagation()
                      if (e.key == "Escape") {
                        setDetailAssignee(false)
                        overrideDefaultInput.current = false
                      }
                    }}>
                    <input
                      autoComplete="off"
                      autoFocus
                      className="small"
                      defaultValue={detailAssigneeValue.current}
                      id="detailAssignee"
                      name="detailAssignee"
                      onBlur={() => (overrideDefaultInput.current = false)}
                      onFocus={() => (overrideDefaultInput.current = true)}
                      placeholder="Enter new Assignee"></input>
                  </form>
                : task.assignee}
              </span>
            </div>
            {/*Type, Synced, Created at, Modified at*/}
            <p>
              <b>ㅤType: </b>
              {format("capitalize", task.type)}
            </p>
            <p>
              <b>ㅤSynced: </b>
              {format("capitalize", synced)}
            </p>
            <p>
              <b>ㅤCreated at: </b>
              {format("timeStamp", task.createdAt)}
            </p>
            <p>
              <b>ㅤLast modified at: </b>
              {format("timeStamp", task.modifiedAt)}
            </p>
          </div>
        </div>
      : null}
    </div>
  )
})

export default TaskCard
