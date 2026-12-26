import { useState } from "react"

type Klaar = Record<string, boolean>
const SLEUTEL = "klaar"

function lees(): Klaar {
  try {
    return JSON.parse(localStorage.getItem(SLEUTEL) ?? "{}") ?? {}
  } catch {
    return {}
  }
}

/** Afgevinkte taken blijven bewaard op dit toestel. */
export function useKlaar() {
  const [klaar, zetKlaar] = useState(lees)
  function wissel(id: string) {
    const nieuw = { ...lees(), [id]: !klaar[id] }
    zetKlaar(nieuw)
    try {
      localStorage.setItem(SLEUTEL, JSON.stringify(nieuw))
    } catch {
      // Zonder opslag blijft het vinkje tot de pagina sluit.
    }
  }
  return { klaar, wissel }
}
