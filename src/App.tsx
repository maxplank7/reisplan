import { useEffect, useState } from "react"
import { ClockIcon, HouseIcon, ListTodoIcon, PhoneCallIcon } from "lucide-react"

import { useKlaar } from "@/hooks/use-klaar"
import { Acties } from "@/components/acties"
import { icoonVan, StapKaart } from "@/components/stap-kaart"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Item, ItemContent, ItemGroup, ItemMedia } from "@/components/ui/item"
import { Toaster } from "@/components/ui/sonner"
import { datum, delen, hoofdletter, huidigeStap, isVoorbij, korteDatum, luchthavens, stappen, teDoen, uur, type Stap, type Taak } from "@/lib/reis"

/** Met ?nu=2027-01-05T10:00+07:00 in de link bekijk je de pagina op een ander moment. */
function useNu() {
  const [proef] = useState(() => new URLSearchParams(location.search).get("nu"))
  const [nu, zetNu] = useState(() => (proef ? new Date(proef) : new Date()))
  useEffect(() => {
    if (proef) return
    const klok = setInterval(() => zetNu(new Date()), 60_000)
    return () => clearInterval(klok)
  }, [proef])
  return nu
}

function kop(stap: Stap, nu: Date): [string, string, string?] {
  const dag = hoofdletter(datum(stap.van))
  switch (stap.soort) {
    case "vlucht":
      return [`${dag} om ${uur(stap.van)} uur`, `Vlucht naar ${luchthavens[stap.aan].stad}`, `Vertrek in ${luchthavens[stap.uit].stad}`]
    case "verblijf":
      return [new Date(stap.van) <= nu ? "Hier slapen we nu" : dag, stap.hotel.naam, stap.hotel.adres]
    case "afspraak":
      return [`${dag} om ${uur(stap.van)} uur`, stap.naam, stap.plek]
    case "rit":
    case "taak":
      return [dag, stap.naam]
  }
}

function Eerst({ stap, nu, taken }: { stap?: Stap; nu: Date; taken: Taak[] }) {
  const [boven, titel, onder] = stap ? kop(stap, nu) : ["28 december tot 16 januari", "We zijn weer thuis", "Wat een reis!"]
  return (
    <Card id="eerst" className="relative -mt-7 bg-accent text-base [--card-spacing:--spacing(5)]">
      <CardHeader>
        <CardDescription className="text-base text-accent-foreground">{boven}</CardDescription>
        <CardTitle className="text-3xl leading-tight font-bold text-balance sm:text-4xl">
          <h1>{titel}</h1>
        </CardTitle>
        {onder && <p>{onder}</p>}
      </CardHeader>
      {stap && (
        <CardContent className="flex flex-col gap-5">
          <Acties acties={stap.acties} />
          {taken.length > 0 && (
            <div className="flex flex-col gap-1 border-t-2 border-primary pt-4">
              <h2 className="font-bold">Nu te doen</h2>
              {taken.map((t) => (
                <Item key={t.id} asChild size="sm" className="min-h-11 flex-nowrap px-0 text-base">
                  <a href={`#${t.id}`}>
                    <ItemMedia variant="icon"><ListTodoIcon className="size-5" /></ItemMedia>
                    <ItemContent className="block underline underline-offset-4">{t.naam}</ItemContent>
                  </a>
                </Item>
              ))}
            </div>
          )}
        </CardContent>
      )}
    </Card>
  )
}

function regel(stap: Stap) {
  switch (stap.soort) {
    case "vlucht":
      return <><b>{uur(stap.van)}</b> vlucht naar {luchthavens[stap.aan].stad}</>
    case "verblijf":
      return <>Slapen: {stap.hotel.naam}</>
    case "afspraak":
      return <><b>{uur(stap.van)}</b> {stap.naam}</>
    case "taak":
      return <>Te doen: {stap.naam}</>
    case "rit":
      return stap.naam
  }
}

function Regel({ href, dag, icoon: Icoon, children }: { href: string; dag: string; icoon: typeof HouseIcon; children: React.ReactNode }) {
  return (
    <div role="listitem">
      <Item asChild size="sm" className="min-h-11 flex-nowrap text-base">
        <a href={href}>
          <ItemMedia variant="icon"><Icoon className="size-5" /></ItemMedia>
          <span className="w-18 shrink-0 text-muted-foreground">{dag}</span>
          <ItemContent className="block leading-snug">{children}</ItemContent>
        </a>
      </Item>
    </div>
  )
}

const Tel = ({ nr }: { nr: string }) => <a href={`tel:${nr}`} className="font-bold">{nr}</a>

export default function App() {
  const nu = useNu()
  const { klaar, wissel } = useKlaar()
  const eerst = huidigeStap(nu)
  const laatste = stappen[stappen.length - 1]
  return (
    <>
      <div
        role="img"
        aria-label="Vier kinderen in een longtailboot"
        className="h-[clamp(116px,18vw,210px)] bg-cover bg-[50%_12%] print:hidden"
        style={{ backgroundImage: `url(${import.meta.env.BASE_URL}beelden/strook.jpg)` }}
      />
      <div className="mx-auto max-w-6xl px-4">
        <Eerst stap={eerst} nu={nu} taken={teDoen(nu).filter((t) => !klaar[t.id])} />
      </div>
      <nav aria-label="Plaatsen" className="sticky top-0 z-10 mt-4 overflow-x-auto bg-primary [scrollbar-width:none] print:hidden">
        <div className="mx-auto flex w-max min-w-full max-w-6xl px-2">
          {delen.map((d) => (
            <Button key={d.id} asChild size="touch" className="px-3">
              <a href={`#${d.id}`}>{d.titel}</a>
            </Button>
          ))}
        </div>
      </nav>
      <div className="mx-auto grid max-w-6xl items-start gap-7 px-4 pt-6 pb-12 lg:grid-cols-[360px_minmax(0,1fr)]">
        <aside className="flex flex-col gap-4">
          <Card className="text-base">
            <CardHeader>
              <CardTitle className="text-xl font-bold"><h2>Alles op een rij</h2></CardTitle>
            </CardHeader>
            <CardContent className="px-1">
              <ItemGroup className="gap-0 has-data-[size=sm]:gap-0">
                {stappen.map((s) => (
                  <Regel key={s.id} href={`#${s.id}`} dag={korteDatum(s.van)} icoon={icoonVan[s.soort]}>{klaar[s.id] ? <s>{regel(s)}</s> : regel(s)}</Regel>
                ))}
                <Regel href={`#${laatste.id}`} dag={korteDatum(laatste.tot)} icoon={HouseIcon}><b>{uur(laatste.tot)}</b> thuis in Brussel</Regel>
              </ItemGroup>
            </CardContent>
          </Card>
          <Alert className="text-base">
            <ClockIcon />
            <AlertTitle>Alle uren zijn plaatselijke tijd</AlertTitle>
            <AlertDescription className="text-base text-foreground">
              Thailand is 6 uur later dan België, Maleisië en Singapore 7 uur.
            </AlertDescription>
          </Alert>
          <Alert className="text-base">
            <PhoneCallIcon />
            <AlertTitle>Noodnummers</AlertTitle>
            <AlertDescription className="text-base text-foreground">
              <p>Thailand: ambulance <Tel nr="1669" />, toeristenpolitie <Tel nr="1155" /></p>
              <p>Maleisië: <Tel nr="999" /></p>
              <p>Singapore: ambulance <Tel nr="995" />, politie <Tel nr="999" /></p>
            </AlertDescription>
          </Alert>
        </aside>
        <main className="flex flex-col gap-8">
          {delen.map((d) => (
            <section key={d.id} id={d.id} className="flex flex-col gap-3">
              <h2 className="text-3xl font-bold text-primary-foreground sm:text-4xl">{d.titel}</h2>
              {d.stappen.map((s) => (
                <StapKaart key={s.id} stap={s} nu={s === eerst} voorbij={isVoorbij(s, nu)} klaar={!!klaar[s.id]} wisselKlaar={() => wissel(s.id)} />
              ))}
            </section>
          ))}
        </main>
      </div>
      <Toaster position="bottom-center" />
    </>
  )
}
