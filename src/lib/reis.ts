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
  extra?: string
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
    extra: vergelijk,
    airbnb: "https://www.airbnb.be/rooms/629175496492349062",
  },
  aayu: {
    naam: "Aayu Stewart",
    maps: "Aayu Stewart George Town Penang",
    adres: "31 Stewart Lane, 10200 George Town, Penang, Maleisië",
    tel: "+60 12-422 2683",
    incheck: "vanaf 15.00",
    uitcheck: "11.00",
    extra: vergelijk,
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
    extra: "Metro: Tanjong Pagar (EW15). Kamers met tussendeur zijn aangevraagd.",
  },
} satisfies Record<string, Hotel>

export type Actie = {
  label: string
  soort: "kaart" | "route" | "bel" | "kopieer" | "link"
  /** Een link, of bij "kopieer" de tekst die gekopieerd wordt. */
  waarde: string
}

export type Stap = {
  id: string
  soort: "vertrek" | "vlucht" | "rit" | "afspraak" | "uitchecken" | "hotel" | "thuis"
  van: string
  /** Tot dan is dit de huidige stap. */
  tot: string
  /** Uur dat groot getoond wordt; leeg als het uur niet telt of nog niet gekend is. */
  uur?: string
  titel: string
  kort: string[]
  /** Meteen zichtbaar; de rest zit achter "Meer". */
  acties: Actie[]
  meer: { tekst: string[]; acties: Actie[] }
}

/** `van` = vanaf dan kan het, `tot` = dan moet het klaar zijn. De id bewaart ook het vinkje: niet wijzigen. */
export type Taak = { id: string; naam: string; van: string; tot: string; klaar: string; uitleg: string; acties: Actie[] }

export type Dag = { datum: string; zone: string; titel: string; plaats: string; vrij: boolean; stappen: Stap[] }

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
const bel = (label: string, tel: string): Actie => ({ label, soort: "bel", waarde: `tel:${tel.replace(/[^+\d]/g, "")}` })
const link = (label: string, waarde: string): Actie => ({ label, soort: "link", waarde })
const minuten = (n: number) => `(±\u00a0${n}\u00a0min)`

// Datums en uren lezen we uit de tekst zelf, zodat ze niet verschuiven met de tijdzone van het toestel.
const MINUUT = 60_000
const DAG = 24 * 60 * MINUUT
const MAANDEN = ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september", "oktober", "november", "december"]
const DAGEN = ["zondag", "maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag"]
const weekdag = (iso: string) => DAGEN[new Date(`${iso.slice(0, 10)}T00:00Z`).getUTCDay()]
export const datum = (iso: string) => `${weekdag(iso)} ${+iso.slice(8, 10)} ${MAANDEN[+iso.slice(5, 7) - 1]}`
export const korteDatum = (iso: string) => `${weekdag(iso).slice(0, 2)} ${+iso.slice(8, 10)}/${+iso.slice(5, 7)}`
export const uur = (iso: string) => iso.slice(11, 16).replace(":", ".").replace(/^0/, "")
export const hoofdletter = (s: string) => s[0].toUpperCase() + s.slice(1)
const tijd = (iso: string) => new Date(iso).getTime()
/** Plaatselijke datum en tijd in een zone als "+07:00". */
export function inZone(ms: number, zone: string) {
  const [u, m] = zone.slice(1).split(":").map(Number)
  const verschil = (zone[0] === "-" ? -1 : 1) * (u * 60 + m) * MINUUT
  return new Date(ms + verschil).toISOString().slice(0, 16) + zone
}
const volgendeDatum = (d: string) => new Date(tijd(`${d}T00:00Z`) + DAG).toISOString().slice(0, 10)

function vlucht(van: string, tot: string, uit: LuchthavenCode, aan: LuchthavenCode, kort: string[] = []): Stap {
  const { stad, maps } = luchthavens[uit]
  const andereDag = van.slice(0, 10) !== tot.slice(0, 10)
  return {
    id: `vlucht-${uit}-${aan}`.toLowerCase(),
    soort: "vlucht",
    van,
    tot,
    uur: uur(van),
    titel: `Vlucht naar ${luchthavens[aan].stad}`,
    kort: [`${uit} naar ${aan}, landing ${andereDag ? `${datum(tot)} ` : ""}om ${uur(tot)}`, ...kort],
    acties: [],
    meer: { tekst: [], acties: [kaart(`Luchthaven ${stad} in Maps`, maps)] },
  }
}

/** Vertrekuur = vlucht min de marge op de luchthaven min de rijtijd, afgerond naar vroeger per 5 minuten. */
function vertrekNaar(vluchtVan: string, uit: LuchthavenCode, margeUren: number, titel: string, hotel: Hotel): Stap {
  const { stad, maps, minuten: rijtijd } = luchthavens[uit]
  const zone = vluchtVan.slice(16)
  const aankomst = tijd(vluchtVan) - margeUren * 60 * MINUUT
  const van = inZone(Math.floor((aankomst - rijtijd! * MINUUT) / (5 * MINUUT)) * 5 * MINUUT, zone)
  return {
    id: `vertrek-${uit}`.toLowerCase(),
    soort: "vertrek",
    van,
    tot: inZone(aankomst, zone),
    uur: uur(van),
    titel,
    kort: [],
    acties: [route("Route naar de luchthaven", maps, hotel.maps)],
    meer: {
      tekst: [`Ongeveer ${rijtijd} minuten rijden, zonder files. Dan zijn jullie ${margeUren} uur voor de vlucht op de luchthaven.`],
      acties: [kaart(`Luchthaven ${stad} in Maps`, maps)],
    },
  }
}

function hotelActies(hotel: Hotel): Pick<Stap, "acties"> {
  return {
    acties: [
      kaart("Open in Maps", hotel.maps),
      { label: "Kopieer adres", soort: "kopieer", waarde: hotel.adresLokaal ?? hotel.adres },
    ],
  }
}

function uitchecken(dag: string, zone: string, hotel: Hotel): Stap {
  const tot = `${dag}T${hotel.uitcheck.replace(".", ":")}${zone}`
  return {
    id: `uitchecken-${dag}`,
    soort: "uitchecken",
    van: tot,
    tot,
    uur: uur(tot),
    titel: "Ten laatste uitchecken",
    kort: [hotel.naam],
    acties: [],
    meer: { tekst: [], acties: [bel("Bel het hotel", hotel.tel), ...hotelActies(hotel).acties] },
  }
}

type Verblijf = { hotel: Hotel; plaats: string; zone: string; van: string; tot: string; luchthaven?: LuchthavenCode }
const verblijven: Verblijf[] = [
  { hotel: hotels.kohYaoYai, plaats: "Koh Yao Yai", zone: "+07:00", van: "2026-12-29", tot: "2027-01-03" },
  { hotel: hotels.villa, plaats: "Krabi", zone: "+07:00", van: "2027-01-03", tot: "2027-01-07" },
  { hotel: hotels.aayu, plaats: "Penang", zone: "+08:00", van: "2027-01-07", tot: "2027-01-10", luchthaven: "PEN" },
  { hotel: hotels.templeTree, plaats: "Langkawi", zone: "+08:00", van: "2027-01-10", tot: "2027-01-13", luchthaven: "LGK" },
  { hotel: hotels.oasia, plaats: "Singapore", zone: "+08:00", van: "2027-01-13", tot: "2027-01-15", luchthaven: "SIN" },
]

function hotelStap(v: Verblijf, dag: string): Stap {
  const { hotel, luchthaven } = v
  const lh = luchthaven && luchthavens[luchthaven]
  const aankomst = dag === v.van
  return {
    id: `hotel-${dag}`,
    soort: "hotel",
    van: `${dag}T00:00${v.zone}`,
    tot: `${volgendeDatum(dag)}T00:00${v.zone}`,
    titel: hotel.naam,
    kort: aankomst ? [`Inchecken ${hotel.incheck} uur`] : [],
    ...hotelActies(hotel),
    meer: {
      tekst: [
        hotel.adres,
        ...(hotel.adresLokaal ? [hotel.adresLokaal] : []),
        `Inchecken op ${datum(v.van)}, ${hotel.incheck} uur. Uitchecken op ${datum(v.tot)}, voor ${hotel.uitcheck} uur.`,
        ...(hotel.extra ? [hotel.extra] : []),
      ],
      acties: [
        bel(`Bel ${hotel.tel}`, hotel.tel),
        ...(lh ? [route(`Route vanaf de luchthaven ${minuten(lh.minuten!)}`, hotel.maps, lh.maps)] : []),
        ...(hotel.airbnb ? [link("Airbnb", hotel.airbnb)] : []),
      ],
    },
  }
}

/** Alles behalve de hotels, in volgorde. */
const losseStappen: Stap[] = [
  {
    id: "vertrek-bru",
    soort: "vertrek",
    van: "2026-12-28T07:15+01:00",
    tot: "2026-12-28T08:20+01:00",
    uur: "7.15",
    titel: "Vertrek naar Zaventem",
    kort: ["Om 8.20 uur op de luchthaven"],
    acties: [route("Route naar de luchthaven", luchthavens.BRU.maps)],
    meer: { tekst: ["Dan zijn jullie 3 uur voor de vlucht op de luchthaven."], acties: [kaart("Luchthaven Brussel in Maps", luchthavens.BRU.maps)] },
  },
  vlucht("2026-12-28T11:20+01:00", "2026-12-29T06:55+08:00", "BRU", "SIN", ["SQ 303"]),
  vlucht("2026-12-29T09:00+08:00", "2026-12-29T10:05+07:00", "SIN", "HKT", ["SQ 728, terminal 2", "Overstap van 2 uur 5"]),
  {
    id: "rit-koh-yao-yai",
    soort: "rit",
    van: "2026-12-29T10:05+07:00",
    tot: "2026-12-29T15:00+07:00",
    titel: "Transfer naar Koh Yao Yai",
    kort: ["Eerst de auto, dan de boot", "Uur en ophaalpunt nog navragen"],
    acties: [bel("Bel het hotel", hotels.kohYaoYai.tel)],
    meer: {
      tekst: ["Volgens boekingssites vertrekt de boot aan Ao Po Grand Marina. Vraag dat eerst na."],
      acties: [route(`Route naar de steiger ${minuten(28)}`, "Ao Po Grand Marina Phuket", luchthavens.HKT.maps)],
    },
  },
  {
    id: "batik",
    soort: "afspraak",
    van: "2026-12-31T14:00+07:00",
    tot: "2026-12-31T16:00+07:00",
    uur: "14.00",
    titel: "Batikworkshop",
    kort: ["Batik de Kohyao, voor 8 personen"],
    acties: [route(`Route vanaf het hotel ${minuten(17)}`, "Batik de Kohyao", hotels.kohYaoYai.maps)],
    meer: {
      tekst: ["26/5 Ko Yao Yai, Ko Yao District, Phang Nga, Thailand"],
      acties: [bel("Bel +66 90 709 7369", "+66 90 709 7369"), kaart("Open in Maps", "Batik de Kohyao")],
    },
  },
  {
    id: "rit-krabi",
    soort: "rit",
    van: "2027-01-03T00:00+07:00",
    tot: "2027-01-03T15:00+07:00",
    titel: "Transfer naar Ao Nang",
    kort: ["Ongeveer 1,5 uur", "Uur en ophaalpunt nog navragen"],
    acties: [bel("Bel het hotel", hotels.kohYaoYai.tel)],
    meer: { tekst: ["Uitchecken voor 12.00 uur."], acties: [route("Route naar de villa, van waar je bent", hotels.villa.maps)] },
  },
  vertrekNaar("2027-01-07T11:50+07:00", "KBV", 2, "Vertrek uit de villa", hotels.villa),
  vlucht("2027-01-07T11:50+07:00", "2027-01-07T14:20+08:00", "KBV", "KUL"),
  vlucht("2027-01-07T16:30+08:00", "2027-01-07T17:30+08:00", "KUL", "PEN", ["Overstap van 2 uur 10", "Kijk na of je van terminal moet wisselen"]),
  uitchecken("2027-01-10", "+08:00", hotels.aayu),
  vertrekNaar("2027-01-10T16:45+08:00", "PEN", 2, "Vertrek uit Penang", hotels.aayu),
  vlucht("2027-01-10T16:45+08:00", "2027-01-10T17:20+08:00", "PEN", "LGK"),
  vertrekNaar("2027-01-13T12:40+08:00", "LGK", 2, "Vertrek uit Langkawi", hotels.templeTree),
  vlucht("2027-01-13T12:40+08:00", "2027-01-13T14:25+08:00", "LGK", "SIN"),
  uitchecken("2027-01-15", "+08:00", hotels.oasia),
  vertrekNaar("2027-01-15T23:55+08:00", "SIN", 3, "Vertrek uit Singapore", hotels.oasia),
  vlucht("2027-01-15T23:55+08:00", "2027-01-16T06:50+01:00", "SIN", "BRU"),
  {
    id: "thuis",
    soort: "thuis",
    van: "2027-01-16T06:50+01:00",
    tot: "2027-01-16T06:50+01:00",
    uur: "6.50",
    titel: "Landing in Brussel",
    kort: [],
    acties: [],
    meer: { tekst: ["Welkom thuis!"], acties: [] },
  },
]

const titels: Record<string, string> = {
  "2026-12-28": "Naar Singapore",
  "2026-12-29": "Naar Koh Yao Yai",
  "2026-12-31": "Batikworkshop",
  "2027-01-03": "Naar Krabi",
  "2027-01-07": "Naar Penang",
  "2027-01-10": "Naar Langkawi",
  "2027-01-13": "Naar Singapore",
  "2027-01-15": "Naar huis",
  "2027-01-16": "Weer thuis",
}

export const dagen: Dag[] = Array.from({ length: 20 }, (_, i) => {
  const dag = inZone(tijd("2026-12-28T00:00Z") + i * DAG, "+00:00").slice(0, 10)
  const verblijf = verblijven.find((v) => v.van <= dag && dag < v.tot)
  const los = losseStappen.filter((s) => s.van.startsWith(dag))
  return {
    datum: dag,
    zone: los[0]?.van.slice(16) ?? verblijf!.zone,
    titel: titels[dag] ?? "Vrije dag",
    plaats: verblijf?.plaats ?? "",
    vrij: los.length === 0,
    stappen: [...los, ...(verblijf ? [hotelStap(verblijf, dag)] : [])],
  }
})

const vraagTransfer = "Vraag het uur, het ophaalpunt en een telefoonnummer aan wie de transfer boekte, of bel het hotel."
export const taken: Taak[] = [
  {
    id: "transfer-2912",
    naam: "Transfer van 29 december navragen",
    van: "2026-12-27T00:00+01:00",
    tot: "2026-12-29T10:05+07:00",
    klaar: "voor de landing in Phuket, dinsdag 29 december",
    uitleg: vraagTransfer,
    acties: [bel("Bel het hotel", hotels.kohYaoYai.tel)],
  },
  {
    id: "transfer-0301",
    naam: "Transfer van 3 januari navragen",
    van: "2026-12-30T00:00+07:00",
    tot: "2027-01-03T08:00+07:00",
    klaar: "voor zondag 3 januari",
    uitleg: vraagTransfer,
    acties: [bel("Bel het hotel", hotels.kohYaoYai.tel)],
  },
  {
    id: "tdac",
    naam: "Aankomstkaart Thailand invullen",
    van: "2026-12-27T00:00+01:00",
    tot: "2026-12-29T10:05+07:00",
    klaar: "voor de landing in Phuket op dinsdag 29 december",
    uitleg: "Gratis, voor elke reiziger, ook de kinderen. Hou de paspoorten, vlucht SQ 728 en het adres van het hotel klaar.",
    acties: [link("Naar de aankomstkaart", "https://tdac.immigration.go.th")],
  },
  {
    id: "pas",
    naam: "Boarding passes Singapore-Phuket ophalen",
    van: "2026-12-27T00:00+01:00",
    tot: "2026-12-29T09:00+08:00",
    klaar: "voor vlucht SQ 728 op dinsdag 29 december",
    uitleg: "In de app van Singapore Airlines, of aan de balie in Zaventem.",
    acties: [link("Singapore Airlines", "https://www.singaporeair.com")],
  },
  {
    id: "mdac",
    naam: "Aankomstkaart Maleisië invullen",
    van: "2027-01-05T00:00+07:00",
    tot: "2027-01-07T14:20+08:00",
    klaar: "voor de landing in Kuala Lumpur op donderdag 7 januari",
    uitleg: "Gratis, voor elke reiziger, met gezondheidsverklaring. Het systeem verandert vanaf 1 januari: kijk op de site of je het NIISe-portaal of de app MyNIISe nodig hebt.",
    acties: [link("Immigratiedienst Maleisië", "https://www.imi.gov.my")],
  },
  {
    id: "swiss",
    naam: "Swissôtel in Singapore annuleren",
    van: "2027-01-09T00:00+08:00",
    tot: "2027-01-11T15:00+08:00",
    klaar: "voor maandag 11 januari om 15 uur, daarna kost het een nacht",
    uitleg: "We slapen in Oasia. Kijk eerst of je de bevestiging van Oasia hebt. Annuleren kan via de bevestigingsmail van Swissôtel.",
    acties: [],
  },
  {
    id: "sgac",
    naam: "Aankomstkaart Singapore invullen",
    van: "2027-01-11T00:00+08:00",
    tot: "2027-01-13T14:25+08:00",
    klaar: "voor de landing in Singapore op woensdag 13 januari",
    uitleg: "Gratis, voor elke reiziger. Eén aanvraag kan voor een groep tot 10 personen.",
    acties: [link("Naar de aankomstkaart", "https://eservices.ica.gov.sg/arrivalcard")],
  },
].sort((a, b) => tijd(a.tot) - tijd(b.tot))

export const isVoorbij = (x: { tot: string }, nu: Date) => tijd(x.tot) <= nu.getTime()
export const isBegonnen = (x: { van: string }, nu: Date) => tijd(x.van) <= nu.getTime()

/** Tijdens een vlucht blijven we bij de dag van vertrek; anders telt de datum waar we zijn. */
export function dagIndex(nu: Date) {
  const vliegt = dagen.findIndex((d) => d.stappen.some((s) => s.soort === "vlucht" && isBegonnen(s, nu) && !isVoorbij(s, nu)))
  if (vliegt >= 0) return vliegt
  return Math.max(0, dagen.findLastIndex((d) => tijd(`${d.datum}T00:00${d.zone}`) <= nu.getTime()))
}

export const huidigeStap = (dag: Dag, nu: Date) => dag.stappen.find((s) => !isVoorbij(s, nu))

export function duur(ms: number) {
  const min = Math.ceil(ms / MINUUT)
  if (min < 60) return `${min} ${min === 1 ? "minuut" : "minuten"}`
  if (min >= 48 * 60) return `${Math.floor(min / 60 / 24)} dagen`
  return `${Math.floor(min / 60)} uur${min % 60 ? ` ${min % 60}` : ""}`
}

/** Zoals "Over 50 minuten" of "Nu vertrekken". */
export function wanneer(stap: Stap, nu: Date) {
  if (!stap.uur) return ""
  const over = tijd(stap.van) - nu.getTime()
  if (over > 0) return `Over ${duur(over)}`
  if (stap.soort === "vertrek") return "Nu vertrekken"
  if (stap.soort === "vlucht") return `Onderweg, landing over ${duur(tijd(stap.tot) - nu.getTime())}`
  return "Nu bezig"
}

export type Land = { naam: string; zone: string; munt: "THB" | "MYR" | "SGD"; muntnaam: string; nood: { naam: string; nr: string }[] }
const landen: (Land & { tot: string })[] = [
  { naam: "Thailand", zone: "+07:00", munt: "THB", muntnaam: "baht", tot: "2027-01-07T14:20+08:00", nood: [{ naam: "Ambulance", nr: "1669" }, { naam: "Toeristenpolitie", nr: "1155" }] },
  { naam: "Maleisië", zone: "+08:00", munt: "MYR", muntnaam: "ringgit", tot: "2027-01-13T14:25+08:00", nood: [{ naam: "Alle noodgevallen", nr: "999" }] },
  { naam: "Singapore", zone: "+08:00", munt: "SGD", muntnaam: "Singaporese dollar", tot: "2027-01-16T06:50+01:00", nood: [{ naam: "Ambulance", nr: "995" }, { naam: "Politie", nr: "999" }] },
]
/** Voor het vertrek tonen we al Thailand. */
export const landOp = (nu: Date): Land => landen.find((l) => !isVoorbij(l, nu)) ?? landen[landen.length - 1]
