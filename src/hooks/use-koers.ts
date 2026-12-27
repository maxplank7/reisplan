import { useEffect, useState } from "react"

type Koers = { date: string; rates: { THB: number; MYR: number; SGD: number } }
const SLEUTEL = "koers"
const BRON = "https://api.frankfurter.dev/v1/latest?base=EUR&symbols=THB,MYR,SGD"
/** Voor wie nog nooit met internet opende. */
const RESERVE: Koers = { date: "2026-12-24", rates: { THB: 36.267, MYR: 4.4481, SGD: 1.3894 } }

const geldig = (k: Koers | null): k is Koers =>
  /^\d{4}-\d\d-\d\d$/.test(k?.date ?? "") && [k?.rates?.THB, k?.rates?.MYR, k?.rates?.SGD].every((r) => typeof r === "number" && r > 0)

function lees() {
  try {
    const bewaard = JSON.parse(localStorage.getItem(SLEUTEL) ?? "null")
    return geldig(bewaard) ? bewaard : RESERVE
  } catch {
    return RESERVE
  }
}

/** Dagkoers voor 1 euro. Zonder internet blijft de laatst bewaarde koers staan. */
export function useKoers() {
  const [koers, zetKoers] = useState(lees)
  useEffect(() => {
    async function haal() {
      try {
        const nieuw = await (await fetch(BRON)).json()
        if (!geldig(nieuw)) return
        zetKoers(nieuw)
        localStorage.setItem(SLEUTEL, JSON.stringify(nieuw))
      } catch {
        // Geen internet of geen opslag: de vorige koers blijft gelden.
      }
    }
    haal()
    window.addEventListener("online", haal)
    return () => window.removeEventListener("online", haal)
  }, [])
  return koers
}
