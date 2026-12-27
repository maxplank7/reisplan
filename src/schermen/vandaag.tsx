import { ChevronRightIcon, CircleAlertIcon } from "lucide-react"

import { GroteStap, StappenLijst } from "@/components/stappen"
import { dagen, dagIndex, datum, hoofdletter, huidigeStap, inZone, isVoorbij, type Taak } from "@/lib/reis"

type Props = { nu: Date; taken: Taak[]; naarRegelen: () => void; naarDag: (datum: string) => void }

function Doorgang({ label, tekst, onClick }: { label: string; tekst: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex min-h-14 w-full items-center gap-3 border-t py-2 text-left">
      <span className="flex-1">
        <span className="block text-sm text-muted-foreground">{label}</span>
        {tekst}
      </span>
      <ChevronRightIcon aria-hidden className="size-5 shrink-0 text-muted-foreground" />
    </button>
  )
}

export function Vandaag({ nu, taken, naarRegelen, naarDag }: Props) {
  const index = dagIndex(nu)
  const dag = dagen[index]
  const stap = huidigeStap(dag, nu)
  const nogNietVertrokken = inZone(nu.getTime(), dag.zone).slice(0, 10) < dag.datum
  const volgende = dagen[index + 1]
  const eerste = volgende?.stappen[0]
  // Op een vrije dag: het volgende dat gebeurt, tenzij dat morgen al is.
  const straks = dag.vrij && volgende?.vrij ? dagen.slice(index + 2).find((d) => !d.vrij) : undefined

  if (!stap)
    return (
      <>
        <Illustratie />
        <h1 className="text-4xl font-bold">We zijn weer thuis</h1>
        <p className="text-lg">Wat een reis!</p>
      </>
    )
  return (
    <>
      {dag.vrij && <Illustratie />}
      <header>
        <p className="text-muted-foreground">
          {nogNietVertrokken && "We vertrekken "}
          {nogNietVertrokken ? datum(dag.datum) : hoofdletter(datum(dag.datum))}
          {dag.vrij && `, ${dag.plaats}`}
        </p>
        <h1 className="text-4xl leading-tight font-bold tracking-tight text-balance">{dag.titel}</h1>
      </header>

      {taken.length > 0 && (
        <button
          type="button"
          onClick={naarRegelen}
          className="flex min-h-12 w-full items-center gap-2 rounded-xl border border-(--nadruk) px-4 py-2 text-left font-semibold text-(--nadruk)"
        >
          <CircleAlertIcon aria-hidden className="size-5 shrink-0" />
          <span className="flex-1">{taken.length === 1 ? taken[0].naam : `${taken.length} dingen te regelen`}</span>
          <ChevronRightIcon aria-hidden className="size-5 shrink-0" />
        </button>
      )}

      <StappenLijst stappen={dag.stappen.filter((s) => isVoorbij(s, nu))} nu={nu} />
      <GroteStap key={stap.id} stap={stap} nu={nu} />
      <StappenLijst stappen={dag.stappen.slice(dag.stappen.indexOf(stap) + 1)} nu={nu} />

      <div>
        {volgende && (
          <Doorgang
            label={nogNietVertrokken ? "De dag erna" : "Morgen"}
            tekst={volgende.vrij ? `Vrije dag, ${volgende.plaats}` : [eerste.uur, eerste.titel].filter(Boolean).join(" ")}
            onClick={() => naarDag(volgende.datum)}
          />
        )}
        {straks && <Doorgang label={hoofdletter(datum(straks.datum))} tekst={straks.titel} onClick={() => naarDag(straks.datum)} />}
      </div>
    </>
  )
}

const Illustratie = () => (
  <img
    src={`${import.meta.env.BASE_URL}beelden/strook.jpg`}
    alt="Vier kinderen in een longtailboot"
    width={1200}
    height={496}
    className="h-36 w-full rounded-2xl object-cover object-[50%_12%]"
  />
)
