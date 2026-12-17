import { memo, useEffect } from "react"
import { useTaskQuery } from "../helpers"

const Sync = memo(function Sync({ dispatch, setLoading }) {
  const { status, load, progress1, progress2 } = useTaskQuery(dispatch)

  //initial load
  useEffect(() => {
    load("all")
  }, [])

  //updates loading status for App to be used in Board
  useEffect(() => {
    progress1 >= 100 && setLoading("idle")
  }, [progress1])

  return (
    <div>
      {progress1 < 100 ?
        <p className="load" style={{ "--progress1": `${progress1}%`, "--progress2": `${progress2}%` }}>
          {status}
        </p>
      : null}
    </div>
  )
})

export default Sync
