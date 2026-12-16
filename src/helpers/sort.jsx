import { check } from "../helpers"

function sort(array, value, ...modifier) {
  if (!check("isArray", array)) {
    console.error(`◬ sort.jsx: ${array} is not an array!`)
    return array
  }

  //Initial sorting
  let sortedArray = array.toSorted((a, b) => a[value].localeCompare(b[value]))

  //Remove duplicates if desired
  if (modifier == "noDuplicates") {
    let uniqueArray = []
    sortedArray.map((entry) => {
      if (!uniqueArray.includes(entry[value])) {
        uniqueArray = [...uniqueArray, entry[value]]
      }
    })
    sortedArray = uniqueArray
  }
  return sortedArray
}

export default sort
