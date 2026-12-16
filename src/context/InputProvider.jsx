import { useRef } from "react"
import { InputContext } from "../context"

function InputProvider({ children }) {
  const overrideDefaultInput = useRef(false)

  return <InputContext value={overrideDefaultInput}>{children}</InputContext>
}

export default InputProvider
