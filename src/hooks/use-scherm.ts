import { useEffect, useLayoutEffect, useState } from "react"

export const schermen = ["vandaag", "reis", "regelen", "handig"] as const
export type Scherm = (typeof schermen)[number]

const uitLink = (): Scherm => schermen.find((s) => location.hash === `#${s}`) ?? "vandaag"

/** Het scherm staat in de link, zodat de terugknop werkt. Openen begint altijd bij Vandaag. */
export function useScherm() {
  const [scherm, zetScherm] = useState<Scherm>("vandaag")
  useEffect(() => {
    if (location.hash) history.replaceState(null, "", location.pathname + location.search)
    const bij = () => zetScherm(uitLink())
    window.addEventListener("popstate", bij)
    return () => window.removeEventListener("popstate", bij)
  }, [])
  // Accolades nodig: scrollTo geeft in nieuwe browsers een waarde terug.
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [scherm])
  function ga(naar: Scherm) {
    if (naar !== scherm) history.pushState(null, "", `#${naar}`)
    zetScherm(naar)
  }
  return { scherm, ga }
}
