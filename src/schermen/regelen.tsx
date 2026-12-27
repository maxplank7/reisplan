import { Acties } from "@/components/acties"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Checkbox } from "@/components/ui/checkbox"
import { datum, isBegonnen, isVoorbij, taken, type Taak } from "@/lib/reis"
import { cn } from "@/lib/utils"

type Props = { nu: Date; klaar: Record<string, boolean>; wissel: (id: string) => void }

export function Regelen({ nu, klaar, wissel }: Props) {
  const open = taken.filter((t) => !klaar[t.id] && !isVoorbij(t, nu))
  const groepen: [string, Taak[]][] = [
    ["Nu", open.filter((t) => isBegonnen(t, nu))],
    ["Later", open.filter((t) => !isBegonnen(t, nu))],
    ["Klaar", taken.filter((t) => klaar[t.id])],
    ["Datum voorbij", taken.filter((t) => !klaar[t.id] && isVoorbij(t, nu))],
  ]
  return (
    <>
      <header>
        <h1 className="text-4xl font-bold tracking-tight">Regelen</h1>
        <p className="text-muted-foreground">Vinkjes gelden alleen op dit toestel.</p>
      </header>
      {groepen.map(([titel, lijst]) =>
        lijst.length ? (
          <section key={titel}>
            <h2 className="text-lg font-semibold">{titel}</h2>
            <Accordion type="single" collapsible>
              {lijst.map((t) => (
                <AccordionItem key={t.id} value={t.id} className="grid grid-cols-[auto_1fr] items-start">
                  <label className="flex size-14 -ml-3 cursor-pointer items-center justify-center">
                    <Checkbox
                      className="size-7 border-primary [&_svg]:size-5"
                      aria-label={`Klaar: ${t.naam}`}
                      checked={!!klaar[t.id]}
                      onCheckedChange={() => wissel(t.id)}
                    />
                  </label>
                  <div className="min-w-0">
                    <AccordionTrigger className="min-h-14 items-center py-2 text-base font-normal">
                      <span>
                        <span className={cn("block font-semibold", klaar[t.id] && "line-through")}>{t.naam}</span>
                        <span className="block text-sm text-muted-foreground">
                          {titel === "Later" ? `Kan vanaf ${datum(t.van)}` : `Klaar ${t.klaar}`}
                        </span>
                      </span>
                    </AccordionTrigger>
                    <AccordionContent className="flex flex-col gap-3 text-base">
                      {titel === "Later" && <p>Klaar {t.klaar}.</p>}
                      <p>{t.uitleg}</p>
                      <Acties acties={t.acties} />
                    </AccordionContent>
                  </div>
                </AccordionItem>
              ))}
            </Accordion>
          </section>
        ) : null
      )}
    </>
  )
}
