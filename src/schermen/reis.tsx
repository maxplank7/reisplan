import { useEffect, useRef } from "react"

import { StappenLijst } from "@/components/stappen"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { dagen, dagIndex, korteDatum } from "@/lib/reis"
import { cn } from "@/lib/utils"

export function Reis({ nu, open }: { nu: Date; open?: string }) {
  const vandaag = dagIndex(nu)
  const doel = open ?? dagen[vandaag].datum
  const lijst = useRef<HTMLDivElement>(null)
  useEffect(() => {
    lijst.current?.querySelector(`[data-dag="${doel}"]`)?.scrollIntoView({ block: open ? "start" : "center" })
  }, [doel, open])
  return (
    <>
      <header>
        <h1 className="text-4xl font-bold tracking-tight">Reis</h1>
        <p className="text-muted-foreground">Alle uren zijn plaatselijke tijd.</p>
      </header>
      <Accordion ref={lijst} type="single" collapsible defaultValue={open}>
        {dagen.map((d, i) => (
          <AccordionItem key={d.datum} value={d.datum} data-dag={d.datum} className="scroll-mt-4">
            <AccordionTrigger
              className={cn("min-h-14 items-center py-2 text-base font-normal", i < vandaag && "text-muted-foreground")}
              aria-current={i === vandaag ? "date" : undefined}
            >
              <span className="grid grid-cols-[5rem_1fr] items-center">
                <span className={cn(i === vandaag && "font-bold text-(--nadruk)")}>{korteDatum(d.datum)}</span>
                <span>
                  <span className={cn("block", !d.vrij && "font-semibold")}>{d.titel}</span>
                  {d.vrij && <span className="block text-sm text-muted-foreground">{d.plaats}</span>}
                </span>
              </span>
            </AccordionTrigger>
            <AccordionContent className="text-base">
              <div className="rounded-xl bg-secondary px-4">
                <StappenLijst stappen={d.stappen} nu={nu} open={d.stappen.length === 1 ? d.stappen[0].id : undefined} />
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </>
  )
}
