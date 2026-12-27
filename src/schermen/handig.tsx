import { useState } from "react"
import { PhoneIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useKoers } from "@/hooks/use-koers"
import { datum, inZone, landOp, uur } from "@/lib/reis"

const getal = (tekst: string) => {
  const n = Number(tekst.replace(/\s/g, "").replace(",", "."))
  return tekst.trim() && Number.isFinite(n) && n >= 0 ? n : undefined
}
const schrijf = (n: number) => n.toFixed(2).replace(/\.00$/, "").replace(".", ",")

function Valuta({ munt, naam }: { munt: "THB" | "MYR" | "SGD"; naam: string }) {
  const koers = useKoers()
  const perEuro = koers.rates[munt]
  const [invoer, zetInvoer] = useState({ veld: "lokaal", tekst: munt === "THB" ? "100" : "10" })
  const bedrag = getal(invoer.tekst)
  const waarde = (veld: "lokaal" | "euro") => {
    if (veld === invoer.veld) return invoer.tekst
    if (bedrag === undefined) return ""
    return schrijf(veld === "euro" ? bedrag / perEuro : bedrag * perEuro)
  }
  const fout = invoer.tekst.trim() !== "" && bedrag === undefined
  return (
    <section className="flex flex-col gap-3 rounded-2xl bg-secondary p-5">
      <h2 className="text-lg font-semibold">Omrekenen</h2>
      {([["lokaal", naam], ["euro", "euro"]] as const).map(([veld, label]) => (
        <div key={veld} className="grid grid-cols-[1fr_auto] items-center gap-3">
          <Input
            id={veld}
            inputMode="decimal"
            autoComplete="off"
            className="h-14 bg-white text-2xl font-semibold md:text-2xl"
            value={waarde(veld)}
            onChange={(e) => zetInvoer({ veld, tekst: e.target.value })}
            onFocus={(e) => e.target.select()}
            aria-invalid={fout && veld === invoer.veld}
            aria-describedby="koers"
          />
          <Label htmlFor={veld} className="w-24 text-base leading-tight">{label}</Label>
        </div>
      ))}
      <p id="koers" className="text-sm" aria-live="polite">
        {fout ? "Typ een getal, zoals 250 of 12,50." : `1 euro = ${schrijf(perEuro)} ${naam}. Koers van ${datum(koers.date)}.`}
      </p>
    </section>
  )
}

function belgischUur(nu: Date) {
  return new Intl.DateTimeFormat("nl-BE", { timeZone: "Europe/Brussels", hour: "numeric", minute: "2-digit", hourCycle: "h23" })
    .format(nu)
    .replace(":", ".")
    .replace(/^0(?=\d)/, "")
}

export function Handig({ nu }: { nu: Date }) {
  const land = landOp(nu)
  return (
    <>
      <h1 className="text-4xl font-bold tracking-tight">Handig</h1>
      <Valuta key={land.munt} munt={land.munt} naam={land.muntnaam} />
      <section>
        <h2 className="text-lg font-semibold">Hoe laat is het?</h2>
        <dl className="grid grid-cols-2 gap-4">
          {[["België", belgischUur(nu)], [land.naam, uur(inZone(nu.getTime(), land.zone))]].map(([plek, tijd]) => (
            <div key={plek}>
              <dt className="text-muted-foreground">{plek}</dt>
              <dd className="text-3xl font-bold">{tijd}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold">Noodnummers {land.naam}</h2>
        {land.nood.map(({ naam, nr }) => (
          <Button key={naam} asChild variant="outline" size="touch" className="h-auto justify-start">
            <a href={`tel:${nr}`}>
              <PhoneIcon /> <span className="flex-1">{naam}</span> <span className="text-xl font-bold">{nr}</span>
            </a>
          </Button>
        ))}
      </section>
    </>
  )
}
