import { memo } from "react"
import { TaskCard } from "../components"

const Column = memo(function Column({
  tasks,
  deleteTask,
  editTask,
  showDetails,
  setShowDetails,
  loading,
  amount,
  overrideDefaultInput,
}) {
  return (
    <div>
      {loading == "initialLoad" ?
        <p>Loading...</p>
      : <p>Amount: {amount} </p>}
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
