import { memo, useContext, useEffect } from "react"
import { InputContext } from "../context"
import { SearchAssignee } from "../components"

const Search = memo(function Search({ searchTask, search, uniqueAssignees, keyInput }) {
  const overrideDefaultInput = useContext(InputContext)

  useEffect(() => {
    keyInput == "ESCAPE" && search && searchTask("title", "")
  }, [keyInput])

  return (
    <div className="table-toprow flex">
      <h1>Search:</h1>
      <form>
        <textarea
          id="search"
          name="search"
          placeholder="Search Task Titles"
          value={search}
          onBlur={() => (overrideDefaultInput.current = false)}
          onChange={(e) => searchTask("title", e.target.value)}
          onFocus={() => (overrideDefaultInput.current = true)}
        />
      </form>
      <SearchAssignee searchTask={searchTask} uniqueAssignees={uniqueAssignees} keyInput={keyInput} />
    </div>
  )
})

export default Search
