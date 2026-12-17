import { memo } from "react"
import { TaskCard } from "../components"

const Column = memo(function Column({ tasks, deleteTask, editTask, showDetails, setShowDetails, overrideDefaultInput }) {
  return (
    <div>
      {tasks.map((task) => (
        <TaskCard
          task={task}
          key={task.id}
          deleteTask={deleteTask}
          editTask={editTask}
          showDetails={showDetails == task.id ? showDetails : false /*Nur die eine task neu rendern*/}
          setShowDetails={setShowDetails}
          overrideDefaultInput={overrideDefaultInput}
        />
      ))}
    </div>
  )
})

export default Column
