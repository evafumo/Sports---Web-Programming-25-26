
function pad(n, s = String(n)) {
  return s.length < 2 ? `0${s}` : s
}

function dateToString(date) {
    return (
      date.getFullYear() +
      '-' +
      pad(date.getMonth() + 1) +
      '-' +
      pad(date.getDate())
    )
  }
  
  
  window.dateToString = dateToString;