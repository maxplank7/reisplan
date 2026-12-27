import { useEffect, useState } from "react"

/** Met ?nu=2027-01-05T10:00%2B07:00 in de link bekijk je het reisplan op een ander moment. */
export function useNu() {
  const [proef] = useState(() => new URLSearchParams(location.search).get("nu"))
  const [nu, zetNu] = useState(() => (proef ? new Date(proef) : new Date()))
  useEffect(() => {
    if (proef) return
    const bij = () => zetNu(new Date())
    const klok = setInterval(bij, 30_000)
    // Een gsm zet de klok stil op de achtergrond: meteen bijwerken als je terugkomt.
    document.addEventListener("visibilitychange", bij)
    return () => {
      clearInterval(klok)
      document.removeEventListener("visibilitychange", bij)
    }
  }, [proef])
  return nu
}
