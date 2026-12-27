import { BedDoubleIcon, CalendarCheckIcon, CarIcon, DoorOpenIcon, HouseIcon, PlaneIcon, ShipIcon } from "lucide-react"

import { Acties } from "@/components/acties"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { isVoorbij, wanneer, type Stap } from "@/lib/reis"
import { cn } from "@/lib/utils"

const iconen = {
  vertrek: CarIcon,
  vlucht: PlaneIcon,
  rit: ShipIcon,
  afspraak: CalendarCheckIcon,
  uitchecken: DoorOpenIcon,
  hotel: BedDoubleIcon,
  thuis: HouseIcon,
}

const Regels = ({ tekst }: { tekst: string[] }) => tekst.map((t) => <p key={t}>{t}</p>)

function Alles({ stap }: { stap: Stap }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1 select-text">
        <Regels tekst={[...stap.kort, ...stap.meer.tekst]} />
      </div>
      <Acties acties={[...stap.acties, ...stap.meer.acties]} rustig />
    </div>
  )
}

/** De stap van nu, groot, met één hoofdknop. De rest zit achter "Meer". */
export function GroteStap({ stap, nu }: { stap: Stap; nu: Date }) {
  const { tekst, acties } = stap.meer
  return (
    <section aria-label="Nu" className="flex flex-col gap-4 rounded-2xl bg-secondary p-5">
      <div>
        {stap.soort === "hotel" && <p>Hier slapen we</p>}
        <h2 className={cn("text-lg font-semibold text-balance", stap.soort === "hotel" && "text-2xl leading-tight")}>{stap.titel}</h2>
        {stap.uur && <p className="text-6xl leading-tight font-bold tracking-tight">{stap.uur}</p>}
        {stap.uur && <p className="text-lg font-semibold text-(--nadruk)">{wanneer(stap, nu)}</p>}
        {stap.kort.length > 0 && (
          <div className="mt-2">
            <Regels tekst={stap.kort} />
          </div>
        )}
      </div>
      <Acties acties={stap.acties} />
      {(tekst.length > 0 || acties.length > 0) && (
        <Accordion type="single" collapsible className="-my-2">
          <AccordionItem value="meer">
            <AccordionTrigger className="min-h-11 items-center py-2 text-base">Meer</AccordionTrigger>
            <AccordionContent className="flex flex-col gap-3 pb-2 text-base">
              <div className="flex flex-col gap-1 select-text">
                <Regels tekst={tekst} />
              </div>
              <Acties acties={acties} rustig />
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      )}
    </section>
  )
}

/** Eén regel per stap; tik voor de details. */
export function StappenLijst({ stappen, nu, open }: { stappen: Stap[]; nu: Date; open?: string }) {
  if (!stappen.length) return null
  return (
    <Accordion type="single" collapsible defaultValue={open}>
      {stappen.map((s) => {
        const Icoon = iconen[s.soort]
        return (
          <AccordionItem key={s.id} value={s.id}>
            <AccordionTrigger className={cn("min-h-12 items-center py-2 text-base font-normal", isVoorbij(s, nu) && "text-muted-foreground")}>
              <span className="grid grid-cols-[3.25rem_1fr] items-center">
                {s.uur ? <span className="font-semibold">{s.uur}</span> : <Icoon aria-hidden className="size-5" />}
                <span className={cn(isVoorbij(s, nu) && "line-through")}>{s.titel}</span>
              </span>
            </AccordionTrigger>
            <AccordionContent className="text-base">
              <Alles stap={s} />
            </AccordionContent>
          </AccordionItem>
        )
      })}
    </Accordion>
  )
}
