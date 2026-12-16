function format(action, data) {
  switch (action) {
    //Capitalizes the first letter of a string
    case "capitalize":
      return String(data).charAt(0).toUpperCase() + String(data).slice(1)

    //Format ISO time to readable: yyyy-mm-ddThh:mm:ss:nnnZ -> dd.mm.yyyy hh:mm
    case "timeStamp":
      const [year, month, day, hour, minute] = [
        data.slice(0, 4),
        data.slice(5, 7),
        data.slice(8, 10),
        data.slice(11, 13),
        data.slice(14, 16),
      ]
      return `${day}.${month}.${year} ${hour}:${minute}`
    default:
      console.error(`◬ Unkown format: "${action}"`)
      return null
  }
}

export default format
