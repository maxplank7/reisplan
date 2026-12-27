import { useState } from "react"
import { CalendarDaysIcon, ListTodoIcon, SunIcon, WalletIcon } from "lucide-react"

import { Toaster } from "@/components/ui/sonner"
import { useKlaar } from "@/hooks/use-klaar"
import { useNu } from "@/hooks/use-nu"
import { schermen, useScherm } from "@/hooks/use-scherm"
import { hoofdletter, isBegonnen, isVoorbij, taken } from "@/lib/reis"
import { cn } from "@/lib/utils"
import { Handig } from "@/schermen/handig"
import { Regelen } from "@/schermen/regelen"
import { Reis } from "@/schermen/reis"
import { Vandaag } from "@/schermen/vandaag"

const iconen = { vandaag: SunIcon, reis: CalendarDaysIcon, regelen: ListTodoIcon, handig: WalletIcon }

export default function App() {
  const nu = useNu()
  const { klaar, wissel } = useKlaar()
  const { scherm, ga } = useScherm()
  const [openDag, zetOpenDag] = useState<string>()
  const nuTeDoen = taken.filter((t) => !klaar[t.id] && isBegonnen(t, nu) && !isVoorbij(t, nu))
  return (
    <>
      <main className="mx-auto flex max-w-lg flex-col gap-5 px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[calc(6rem+env(safe-area-inset-bottom))]">
        {scherm === "vandaag" && (
          <Vandaag
            nu={nu}
            taken={nuTeDoen}
            naarRegelen={() => ga("regelen")}
            naarDag={(d) => {
              zetOpenDag(d)
              ga("reis")
            }}
          />
        )}
        {scherm === "reis" && <Reis nu={nu} open={openDag} />}
        {scherm === "regelen" && <Regelen nu={nu} klaar={klaar} wissel={wissel} />}
        {scherm === "handig" && <Handig nu={nu} />}
      </main>
      <nav aria-label="Schermen" className="fixed inset-x-0 bottom-0 z-10 border-t bg-background pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto grid max-w-lg grid-cols-4">
          {schermen.map((s) => {
            const Icoon = iconen[s]
            const actief = s === scherm
            return (
              <button
                key={s}
                type="button"
                aria-current={actief ? "page" : undefined}
                onClick={() => {
                  zetOpenDag(undefined)
                  ga(s)
                }}
                className={cn(
                  "flex min-h-16 flex-col items-center justify-center gap-1 text-sm text-muted-foreground",
                  actief && "font-bold text-(--nadruk)"
                )}
              >
                <Icoon aria-hidden className="size-6" />
                {hoofdletter(s)}
              </button>
            )
          })}
        </div>
      </nav>
      <Toaster position="top-center" />
    </>
  )
}
