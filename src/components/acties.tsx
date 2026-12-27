import { CopyIcon, ExternalLinkIcon, MapPinIcon, PhoneIcon, RouteIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import type { Actie } from "@/lib/reis"

const iconen = {
  kaart: MapPinIcon,
  route: RouteIcon,
  bel: PhoneIcon,
  kopieer: CopyIcon,
  link: ExternalLinkIcon,
}

async function kopieer(tekst: string) {
  try {
    await navigator.clipboard.writeText(tekst)
    toast.success("Adres gekopieerd", { description: tekst })
  } catch {
    toast.error("Kopiëren lukt niet", { description: `Neem het zelf over: ${tekst}` })
  }
}

/** De eerste knop is de hoofdknop, behalve met `rustig`. */
export function Acties({ acties, rustig }: { acties: Actie[]; rustig?: boolean }) {
  if (!acties.length) return null
  return (
    <div className="flex flex-wrap gap-2">
      {acties.map(({ label, soort, waarde }, i) => {
        const Icoon = iconen[soort]
        const stijl = {
          variant: i === 0 && !rustig ? "default" : "outline",
          size: "touch",
          className: "h-auto flex-auto shrink",
        } as const
        return soort === "kopieer" ? (
          <Button key={label} {...stijl} onClick={() => kopieer(waarde)}>
            <Icoon /> {label}
          </Button>
        ) : (
          <Button key={label} {...stijl} asChild>
            <a href={waarde} {...(soort !== "bel" && { target: "_blank", rel: "noopener noreferrer" })}>
              <Icoon /> {label}
            </a>
          </Button>
        )
      })}
    </div>
  )
}
