import { memo, useContext, useEffect, useState } from "react"
import { InputContext } from "../context"
import { Column } from "../components"
import { check } from "../helpers"

const Board = memo(function Board({ tasks, deleteTask, editTask, loading }) {
  const [showDetails, setShowDetails] = useState(false)
  const [tasksTodo, setTasksTodo] = useState(tasks.filter((task) => task.status == "todo"))
  const [tasksDoing, setTasksDoing] = useState(tasks.filter((task) => task.status == "doing"))
  const [tasksDone, setTasksDone] = useState(tasks.filter((task) => task.status == "done"))
  const overrideDefaultInput = useContext(InputContext)

  //Anzeige "Amount" unter dem Titel jeder Spalte
  let amountTodo = 0
  let amountDoing = 0
  let amountDone = 0
  for (const task of tasks) {
    task.status === "todo" && amountTodo++
    task.status === "doing" && amountDoing++
    task.status === "done" && amountDone++
  }

  //Rendert nur Spalten neu, in denen etwas verändert wurde
  useEffect(() => {
    const newTasksTodo = tasks.filter((task) => task.status == "todo")
    const newTasksDoing = tasks.filter((task) => task.status == "doing")
    const newTasksDone = tasks.filter((task) => task.status == "done")
    !check("isIdentical", tasksTodo, newTasksTodo) && setTasksTodo(newTasksTodo)
    !check("isIdentical", tasksDoing, newTasksDoing) && setTasksDoing(newTasksDoing)
    !check("isIdentical", tasksDone, newTasksDone) && setTasksDone(newTasksDone)
  }, [tasks])

  return (
    <div className="table-toprow">
      <div>
        <h1>
          <u>Offen</u>
        </h1>
        {loading == "initialLoad" ?
          <p>Loading...</p>
        : <p>Amount: {amountTodo} </p>}
        <Column
          tasks={tasksTodo}
          deleteTask={deleteTask}
          editTask={editTask}
          showDetails={showDetails}
          setShowDetails={setShowDetails}
          overrideDefaultInput={overrideDefaultInput}
        />
      </div>
      <div>
        <h1>
          <u>In&nbsp;Arbeit</u> {/*&nbsp; ist ein linebreak-immunes Leerzeichen*/}
        </h1>
        {loading == "initialLoad" ?
          <p>Loading...</p>
        : <p>Amount: {amountDoing} </p>}
        <Column
          tasks={tasksDoing}
          deleteTask={deleteTask}
          editTask={editTask}
          showDetails={showDetails}
          setShowDetails={setShowDetails}
          overrideDefaultInput={overrideDefaultInput}
        />
      </div>
      <div>
        <h1>
          <u>Erledigt</u>
        </h1>
        {loading == "initialLoad" ?
          <p>Loading...</p>
        : <p>Amount: {amountDone + " / " + (amountTodo + amountDoing + amountDone)} </p>}
        <Column
          tasks={tasksDone}
          deleteTask={deleteTask}
          editTask={editTask}
          showDetails={showDetails}
          setShowDetails={setShowDetails}
          overrideDefaultInput={overrideDefaultInput}
        />
      </div>
    </div>
  )
})

export default Board
