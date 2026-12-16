function gen(type, modifier) {
  switch (type) {
    //timeStamp - Gibt aktuellen Timestamp aus: yyyy-mm-ddThh:mm:ss:nnnZ
    case "timeStamp": {
      return new Date().toISOString()
    }

    //garbage - Gibt einen langen random String aus, Modifier (Zahl) bestimmt ungefähr, wie viele Zeichen * 10
    case "garbage": {
      let garbage = ""
      for (let i = 0; i < modifier; i++) {
        garbage += Math.random().toString(36).slice(2)
      }
      return garbage
    }

    //error
    default:
      console.error("\x1b[31m%s\x1b[0m", `◬ gen(${type}) does not exist`)
  }
}

export default gen
