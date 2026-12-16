import { memo, useEffect, useState } from "react"

const SearchAssignee = memo(function SearchAssignee({ searchTask, uniqueAssignees, keyInput }) {
  const [selection, setSelection] = useState("")
  const [showDropdown, setShowDropdown] = useState(false)

  useEffect(() => {
    keyInput == "ESCAPE" && clearAssignee()
  }, [keyInput])

  function clearAssignee() {
    if (selection) {
      searchTask("assignee", "")
      setSelection("")
      setShowDropdown(false)
    }
  }

  function toggleDropdown() {
    setShowDropdown((prev) => !prev)
  }

  return (
    <div
      className="click"
      onContextMenu={(e) => {
        e.preventDefault()
        clearAssignee()
      }}>
      <div onClick={toggleDropdown} className="tooltip">
        <b>
          <div className="flex">
            <u>Search Assignee</u>
            {showDropdown ?
              <div> ▴</div>
            : <div> ▾</div>}
          </div>
          <div>{selection}</div>
        </b>
        <div className="tooltipcontainer">{selection && <span className="tooltiptext">Right click to clear</span>}</div>
      </div>
      {showDropdown && (
        <div className="dropdown click">
          {uniqueAssignees &&
            uniqueAssignees.map((assignee) => (
              <p
                onClick={() => {
                  searchTask("assignee", assignee)
                  setSelection(assignee)
                  toggleDropdown()
                }}
                key={assignee}>
                • {assignee}
              </p>
            ))}
        </div>
      )}
    </div>
  )
})

export default SearchAssignee
