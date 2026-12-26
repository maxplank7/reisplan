import { BedDoubleIcon, CalendarCheckIcon, CheckIcon, ListTodoIcon, PlaneIcon, ShipIcon, Undo2Icon } from "lucide-react"

import { Acties } from "@/components/acties"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { datum, hoofdletter, luchthavens, uur, type Stap, type Vlucht } from "@/lib/reis"
import { cn } from "@/lib/utils"

export const icoonVan = {
  vlucht: PlaneIcon,
  verblijf: BedDoubleIcon,
  rit: ShipIcon,
  afspraak: CalendarCheckIcon,
  taak: ListTodoIcon,
}

function VluchtLijn({ vlucht: v }: { vlucht: Vlucht }) {
  const punt = (code: Vlucht["uit"], iso: string, rechts?: boolean) => (
    <div className={cn(rechts && "text-right")}>
      <div className="text-3xl leading-none font-bold">{code}</div>
      <div className="mt-1 text-lg font-semibold">{uur(iso)}</div>
      <div className="text-muted-foreground">{luchthavens[code].stad}</div>
    </div>
  )
  return (
    <div className="grid grid-cols-[auto_1fr_auto] gap-4">
      {punt(v.uit, v.van)}
      <div className="flex h-8 items-center gap-2" aria-hidden>
        <span className="h-0.5 flex-1 bg-primary" />
        <PlaneIcon className="size-5 rotate-45" />
        <span className="h-0.5 flex-1 bg-primary" />
      </div>
      {punt(v.aan, v.tot, true)}
    </div>
  )
}

function Inhoud({ stap }: { stap: Stap }) {
  switch (stap.soort) {
    case "vlucht":
      return (
        <>
          <VluchtLijn vlucht={stap} />
          {datum(stap.van) !== datum(stap.tot) && <p>Aankomst op {datum(stap.tot)}.</p>}
        </>
      )
    case "verblijf":
      return (
        <>
          <address className="not-italic select-all">{stap.hotel.adres}</address>
          {stap.hotel.adresLokaal && (
            <address lang="th" className="not-italic select-all">{stap.hotel.adresLokaal}</address>
          )}
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
            <dt className="text-muted-foreground">Inchecken</dt>
            <dd>{datum(stap.van)}, {stap.hotel.incheck} uur</dd>
            <dt className="text-muted-foreground">Uitchecken</dt>
            <dd>{datum(stap.tot)}, voor {stap.hotel.uitcheck} uur</dd>
          </dl>
        </>
      )
    case "afspraak":
      return (
        <div>
          <p className="font-semibold">{stap.plek}</p>
          <address className="not-italic select-all">{stap.adres}</address>
        </div>
      )
    case "taak":
      return <p className="font-semibold">Klaar {stap.klaar}</p>
    case "rit":
      return null
  }
}

type Props = { stap: Stap; nu: boolean; voorbij: boolean; klaar: boolean; wisselKlaar: () => void }

export function StapKaart({ stap, nu, voorbij, klaar, wisselKlaar }: Props) {
  const Icoon = icoonVan[stap.soort]
  const titel =
    stap.soort === "vlucht" ? `Vlucht naar ${luchthavens[stap.aan].stad}` : stap.soort === "verblijf" ? stap.hotel.naam : stap.naam
  const wanneer = stap.soort === "taak" ? `Te doen vanaf ${datum(stap.van)}` : hoofdletter(datum(stap.van)) + (stap.soort === "afspraak" ? ` om ${uur(stap.van)} uur` : "")
  return (
    <Card
      id={stap.id}
      className={cn("scroll-mt-16 text-base [--card-spacing:--spacing(5)]", nu && "ring-4 ring-accent", stap.soort === "taak" && "bg-[#fff3c4]", (voorbij || klaar) && "opacity-60")}
    >
      <CardHeader>
        <CardDescription className="flex items-center gap-2 text-base">
          <Icoon className="size-5 shrink-0" />
          {stap.soort === "verblijf" ? "Hier slapen we" : wanneer}
        </CardDescription>
        <CardTitle className="text-xl font-bold text-balance">
          <h3 className={cn(klaar && "line-through")}>{titel}</h3>
        </CardTitle>
        {(nu || stap.soort === "verblijf") && (
          <CardAction className="flex flex-wrap justify-end gap-1">
            {nu && <Badge className="h-6 bg-accent text-sm text-accent-foreground">Eerst</Badge>}
            {stap.soort === "verblijf" && (
              <Badge variant="secondary" className="h-6 text-sm">{stap.nachten} nachten</Badge>
            )}
          </CardAction>
        )}
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <Inhoud stap={stap} />
        {stap.let && <p>{stap.let}</p>}
        <Acties acties={stap.acties}>
          {stap.soort === "taak" && (
            <Button variant="outline" size="touch" className="h-auto flex-auto" aria-pressed={klaar} onClick={wisselKlaar}>
              {klaar ? <Undo2Icon /> : <CheckIcon />} {klaar ? "Toch niet klaar" : "Klaar"}
            </Button>
          )}
        </Acties>
      </CardContent>
    </Card>
  )
}
