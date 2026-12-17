function check(toCheck, ...params) {
  let result = true

  //isArray; boolean; 1 parameter
  switch (toCheck) {
    case "isArray": {
      if (!Array.isArray(params[0])) {
        result = false
      }
      break
    }

    //isIdentical; boolean; 2 parameters
    case "isIdentical": {
      if (params[0].length == params[1].length) {
        for (let i = 0; i < params[0].length; i++) {
          if (params[0][i] != params[1][i]) {
            i = Infinity //stop loop
            result = false
          }
        }
      } else {
        result = false
      }
      break
    }

    //isNumber; boolean; 1 parameter
    case "isNumber": {
      result = !isNaN(params[0])
      break
    }

    default:
      console.error(`◬ Unkown check: "${toCheck}"`)
      return null
  }
  return result
}

export default check
