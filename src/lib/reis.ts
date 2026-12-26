// Alle gegevens van de reis. Uren zijn plaatselijk, met de tijdzone erbij.

export type LuchthavenCode = "BRU" | "SIN" | "HKT" | "KBV" | "KUL" | "PEN" | "LGK"

/** `maps` is de zoeknaam zoals Google Maps ze kent; `minuten` is de rijtijd van en naar het verblijf (Google Maps, 26/12/2026). */
export const luchthavens: Record<
  LuchthavenCode,
  { stad: string; maps: string; minuten?: number }
> = {
  BRU: { stad: "Brussel", maps: "Brussels Airport Zaventem" },
  SIN: { stad: "Singapore", maps: "Singapore Changi Airport", minuten: 20 },
  HKT: { stad: "Phuket", maps: "Phuket International Airport" },
  KBV: { stad: "Krabi", maps: "Krabi International Airport", minuten: 26 },
  KUL: { stad: "Kuala Lumpur", maps: "Kuala Lumpur International Airport" },
  PEN: { stad: "Penang", maps: "Penang International Airport", minuten: 26 },
  LGK: { stad: "Langkawi", maps: "Langkawi International Airport", minuten: 8 },
}

export type Hotel = {
  naam: string
  maps: string
  adres: string
  adresLokaal?: string
  tel: string
  incheck: string
  uitcheck: string
  let?: string
  airbnb?: string
}

const vergelijk = "Airbnb. Vergelijk het adres met je bevestiging in de Airbnb-app."

const hotels = {
  kohYaoYai: {
    naam: "Koh Yao Yai Village",
    maps: "Koh Yao Yai Village Beach Resort",
    adres: "78 Yai, Tambon Ko Yao Yai, Ko Yao District, Phang Nga 82160, Thailand",
    tel: "+66 93 574 1154",
    incheck: "vanaf 14.00",
    uitcheck: "12.00",
  },
  villa: {
    naam: "Back To Nature Aonang Boutique Villa",
    maps: "Back To Nature Aonang Boutique Villa",
    adres: "409/21 Moo 2, Soi 1, Ao Nang, Mueang Krabi, Krabi 81180, Thailand",
    adresLokaal: "409/21 หมู่ 2 ซอย 1 อ่าวนาง เมือง Krabi 81180, Thailand",
    tel: "+66 62 942 6242",
    incheck: "tussen 14.00 en 23.00",
    uitcheck: "11.00",
    let: vergelijk,
    airbnb: "https://www.airbnb.be/rooms/629175496492349062",
  },
  aayu: {
    naam: "Aayu Stewart",
    maps: "Aayu Stewart George Town Penang",
    adres: "31 Stewart Lane, 10200 George Town, Penang, Maleisië",
    tel: "+60 12-422 2683",
    incheck: "vanaf 15.00",
    uitcheck: "11.00",
    let: vergelijk,
    airbnb: "https://www.airbnb.be/rooms/940250774706486414",
  },
  templeTree: {
    naam: "Temple Tree Resort",
    maps: "Temple Tree Resort Langkawi",
    adres: "Lot 1053, Jalan Pantai Chenang, Pantai Cenang, 07000 Langkawi, Kedah, Maleisië",
    tel: "+60 17-599 5935",
    incheck: "vanaf 14.00",
    uitcheck: "12.00",
  },
  oasia: {
    naam: "Oasia Hotel Downtown",
    maps: "Oasia Hotel Downtown Singapore",
    adres: "100 Peck Seah Street, Singapore 079333",
    tel: "+65 6812 6900",
    incheck: "vanaf 15.00",
    uitcheck: "12.00",
    let: "Metro: Tanjong Pagar (EW15). Kamers met tussendeur zijn aangevraagd.",
  },
} satisfies Record<string, Hotel>

export type Actie = {
  label: string
  soort: "kaart" | "route" | "bel" | "kopieer" | "link"
  /** Een link, of bij "kopieer" de tekst die gekopieerd wordt. */
  waarde: string
}

type Basis = { id: string; van: string; tot: string; let?: string; acties: Actie[] }
export type Vlucht = Basis & { soort: "vlucht"; uit: LuchthavenCode; aan: LuchthavenCode }
export type Verblijf = Basis & { soort: "verblijf"; hotel: Hotel; nachten: number }
export type Rit = Basis & { soort: "rit"; naam: string }
export type Afspraak = Basis & { soort: "afspraak"; naam: string; plek: string; adres: string }
/** `van` = vanaf dan kan het, `tot` = dan moet het klaar zijn. De id bewaart ook het vinkje: niet wijzigen. */
export type Taak = Basis & { soort: "taak"; naam: string; klaar: string }
export type Stap = Vlucht | Verblijf | Rit | Afspraak | Taak

const kaart = (label: string, plek: string): Actie => ({
  label,
  soort: "kaart",
  waarde: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(plek)}`,
})
const route = (label: string, naar: string, vanaf?: string): Actie => ({
  label,
  soort: "route",
  waarde: `https://www.google.com/maps/dir/?api=1${vanaf ? `&origin=${encodeURIComponent(vanaf)}` : ""}&destination=${encodeURIComponent(naar)}&travelmode=driving`,
})
const bel = (label: string, tel: string): Actie => ({
  label,
  soort: "bel",
  waarde: `tel:${tel.replace(/[^+\d]/g, "")}`,
})
const minuten = (n: number) => `(±\u00a0${n}\u00a0min)`

function vlucht(van: string, tot: string, uit: LuchthavenCode, aan: LuchthavenCode, opties: { vanaf?: Hotel; let?: string } = {}): Vlucht {
  const { stad, maps, minuten: rijtijd } = luchthavens[uit]
  return {
    id: `vlucht-${uit}-${aan}`.toLowerCase(),
    soort: "vlucht",
    van,
    tot,
    uit,
    aan,
    let: opties.let,
    acties: [
      ...(opties.vanaf ? [route(`Route naar de luchthaven ${minuten(rijtijd!)}`, maps, opties.vanaf.maps)] : []),
      kaart(`Luchthaven ${stad} in Maps`, maps),
    ],
  }
}

/** Voor de aanduiding "nu" telt een verblijf van 12 uur op de eerste tot 12 uur op de laatste dag. */
function verblijf(hotel: Hotel, zone: string, van: string, tot: string, nachten: number, luchthaven?: LuchthavenCode): Verblijf {
  const lh = luchthaven && luchthavens[luchthaven]
  return {
    id: `verblijf-${van}`,
    soort: "verblijf",
    van: `${van}T12:00${zone}`,
    tot: `${tot}T12:00${zone}`,
    hotel,
    nachten,
    let: hotel.let,
    acties: [
      kaart("Open in Maps", hotel.maps),
      ...(lh ? [route(`Route vanaf de luchthaven ${minuten(lh.minuten!)}`, hotel.maps, lh.maps)] : []),
      bel(`Bel ${hotel.tel}`, hotel.tel),
      { label: "Kopieer adres", soort: "kopieer", waarde: hotel.adresLokaal ?? hotel.adres },
      ...(hotel.airbnb ? [{ label: "Airbnb", soort: "link", waarde: hotel.airbnb } as const] : []),
    ],
  }
}

export const delen: { id: string; titel: string; stappen: Stap[] }[] = [
  {
    id: "heen",
    titel: "Heenreis",
    stappen: [
      {
        id: "tdac",
        soort: "taak",
        naam: "Aankomstkaart Thailand invullen",
        van: "2026-12-27T00:00+01:00",
        tot: "2026-12-29T10:05+07:00",
        klaar: "voor de landing in Phuket op dinsdag 29 december",
        let: "Gratis, voor elke reiziger, ook de kinderen. Hou de paspoorten, vlucht SQ 728 en het adres van het hotel klaar.",
        acties: [{ label: "Naar de aankomstkaart", soort: "link", waarde: "https://tdac.immigration.go.th" }],
      },
      {
        id: "pas",
        soort: "taak",
        naam: "Boarding passes Singapore-Phuket ophalen",
        van: "2026-12-27T00:00+01:00",
        tot: "2026-12-29T09:00+08:00",
        klaar: "voor vlucht SQ 728 op dinsdag 29 december",
        let: "In de app van Singapore Airlines, of aan de balie in Zaventem.",
        acties: [{ label: "Singapore Airlines", soort: "link", waarde: "https://www.singaporeair.com" }],
      },
      vlucht("2026-12-28T11:20+01:00", "2026-12-29T06:55+08:00", "BRU", "SIN", { let: "Vlucht SQ 303." }),
      vlucht("2026-12-29T09:00+08:00", "2026-12-29T10:05+07:00", "SIN", "HKT", {
        let: "Vlucht SQ 728, vertrek in terminal 2. Overstap van 2 uur 5.",
      }),
    ],
  },
  {
    id: "koh-yao-yai",
    titel: "Koh Yao Yai",
    stappen: [
      {
        id: "rit-koh-yao-yai",
        soort: "rit",
        naam: "Van Phuket naar Koh Yao Yai",
        van: "2026-12-29T10:05+07:00",
        tot: "2026-12-29T15:00+07:00",
        let: "Met de auto naar de steiger, dan met de boot naar het eiland. Volgens boekingssites vertrekt de boot aan Ao Po Grand Marina: vraag steiger en uur na bij het hotel.",
        acties: [
          route(`Route naar de steiger ${minuten(28)}`, "Ao Po Grand Marina Phuket", luchthavens.HKT.maps),
          bel("Bel het hotel", hotels.kohYaoYai.tel),
        ],
      },
      verblijf(hotels.kohYaoYai, "+07:00", "2026-12-29", "2027-01-03", 5),
      {
        id: "batik",
        soort: "afspraak",
        naam: "Batikworkshop",
        van: "2026-12-31T14:00+07:00",
        tot: "2026-12-31T16:00+07:00",
        plek: "Batik de Kohyao",
        adres: "26/5 Ko Yao Yai, Ko Yao District, Phang Nga, Thailand",
        let: "Afgesproken voor 8 personen.",
        acties: [
          kaart("Open in Maps", "Batik de Kohyao"),
          route(`Route vanaf het hotel ${minuten(17)}`, "Batik de Kohyao", hotels.kohYaoYai.maps),
          bel("Bel +66 90 709 7369", "+66 90 709 7369"),
        ],
      },
    ],
  },
  {
    id: "krabi",
    titel: "Krabi",
    stappen: [
      {
        id: "rit-krabi",
        soort: "rit",
        naam: "Van Koh Yao Yai naar Ao Nang",
        van: "2027-01-03T00:00+07:00",
        tot: "2027-01-03T15:00+07:00",
        let: "Ongeveer 1,5 uur volgens onze planning. Vraag bij het hotel na waar en wanneer de boot naar Krabi vertrekt en waar hij aankomt.",
        acties: [
          route("Route naar de villa, van waar je bent", hotels.villa.maps),
          bel("Bel het hotel", hotels.kohYaoYai.tel),
        ],
      },
      verblijf(hotels.villa, "+07:00", "2027-01-03", "2027-01-07", 4),
      {
        id: "mdac",
        soort: "taak",
        naam: "Aankomstkaart Maleisië invullen",
        van: "2027-01-05T00:00+07:00",
        tot: "2027-01-07T14:20+08:00",
        klaar: "voor de landing in Kuala Lumpur op donderdag 7 januari",
        let: "Gratis, voor elke reiziger, met gezondheidsverklaring. Het systeem verandert vanaf 1 januari: kijk op de site of je het NIISe-portaal of de app MyNIISe nodig hebt.",
        acties: [{ label: "Immigratiedienst Maleisië", soort: "link", waarde: "https://www.imi.gov.my" }],
      },
    ],
  },
  {
    id: "penang",
    titel: "Penang",
    stappen: [
      vlucht("2027-01-07T11:50+07:00", "2027-01-07T14:20+08:00", "KBV", "KUL", { vanaf: hotels.villa }),
      vlucht("2027-01-07T16:30+08:00", "2027-01-07T17:30+08:00", "KUL", "PEN", {
        let: "Overstap van 2 uur 10. Kuala Lumpur heeft twee terminals: kijk na of je moet wisselen.",
      }),
      verblijf(hotels.aayu, "+08:00", "2027-01-07", "2027-01-10", 3, "PEN"),
      {
        id: "swiss",
        soort: "taak",
        naam: "Swissôtel in Singapore annuleren",
        van: "2027-01-09T00:00+08:00",
        tot: "2027-01-11T15:00+08:00",
        klaar: "voor maandag 11 januari om 15 uur, daarna kost het een nacht",
        let: "We slapen in Oasia. Kijk eerst of je de bevestiging van Oasia hebt. Annuleren kan via de bevestigingsmail van Swissôtel.",
        acties: [],
      },
    ],
  },
  {
    id: "langkawi",
    titel: "Langkawi",
    stappen: [
      vlucht("2027-01-10T16:45+08:00", "2027-01-10T17:20+08:00", "PEN", "LGK", { vanaf: hotels.aayu }),
      verblijf(hotels.templeTree, "+08:00", "2027-01-10", "2027-01-13", 3, "LGK"),
      {
        id: "sgac",
        soort: "taak",
        naam: "Aankomstkaart Singapore invullen",
        van: "2027-01-11T00:00+08:00",
        tot: "2027-01-13T14:25+08:00",
        klaar: "voor de landing in Singapore op woensdag 13 januari",
        let: "Gratis, voor elke reiziger. Eén aanvraag kan voor een groep tot 10 personen.",
        acties: [{ label: "Naar de aankomstkaart", soort: "link", waarde: "https://eservices.ica.gov.sg/arrivalcard" }],
      },
    ],
  },
  {
    id: "singapore",
    titel: "Singapore",
    stappen: [
      vlucht("2027-01-13T12:40+08:00", "2027-01-13T14:25+08:00", "LGK", "SIN", { vanaf: hotels.templeTree }),
      verblijf(hotels.oasia, "+08:00", "2027-01-13", "2027-01-15", 2, "SIN"),
    ],
  },
  {
    id: "terug",
    titel: "Terugreis",
    stappen: [
      vlucht("2027-01-15T23:55+08:00", "2027-01-16T06:50+01:00", "SIN", "BRU", { vanaf: hotels.oasia }),
    ],
  },
]

export const stappen = delen.flatMap((d) => d.stappen)

const DAG = 24 * 60 * 60 * 1000

export const isVoorbij = (stap: Stap, nu: Date) => new Date(stap.tot) < nu

export const teDoen = (nu: Date) =>
  stappen.filter((s): s is Taak => s.soort === "taak" && new Date(s.van) <= nu && !isVoorbij(s, nu))

/** Wat binnen 24 uur gebeurt, anders waar we slapen, anders het volgende. */
export function huidigeStap(nu: Date): Stap | undefined {
  const open = stappen.filter((s) => s.soort !== "taak" && !isVoorbij(s, nu))
  const begin = (s: Stap) => new Date(s.van).getTime()
  return (
    open
      .filter((s) => s.soort !== "verblijf" && begin(s) - nu.getTime() < DAG)
      .sort((a, b) => begin(a) - begin(b))[0] ??
    open.find((s) => s.soort === "verblijf" && begin(s) <= nu.getTime()) ??
    open[0]
  )
}

// Datums lezen we uit de tekst zelf, zodat ze niet verschuiven met de tijdzone van het toestel.
const MAANDEN = ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september", "oktober", "november", "december"]
const DAGEN = ["zondag", "maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag"]
const delenVan = (iso: string) => iso.slice(0, 10).split("-").map(Number) as [number, number, number]
const weekdag = (iso: string) => {
  const [j, m, d] = delenVan(iso)
  return DAGEN[new Date(Date.UTC(j, m - 1, d)).getUTCDay()]
}
export const datum = (iso: string) => {
  const [, m, d] = delenVan(iso)
  return `${weekdag(iso)} ${d} ${MAANDEN[m - 1]}`
}
export const korteDatum = (iso: string) => {
  const [, m, d] = delenVan(iso)
  return `${weekdag(iso).slice(0, 2)} ${d}/${m}`
}
export const uur = (iso: string) => iso.slice(11, 16).replace(":", ".").replace(/^0/, "")
export const hoofdletter = (s: string) => s[0].toUpperCase() + s.slice(1)
