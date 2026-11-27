import type { City } from "@/types";

export const CITIES: City[] = [
  "nicosia",
  "limassol",
  "larnaca",
  "paphos",
  "paralimni",
  "ayia_napa",
];

export const CITY_LABELS = {
  el: {
    nicosia: "Λευκωσία",
    limassol: "Λεμεσός",
    larnaca: "Λάρνακα",
    paphos: "Πάφος",
    paralimni: "Παραλίμνι",
    ayia_napa: "Αγία Νάπα",
  },
  en: {
    nicosia: "Nicosia",
    limassol: "Limassol",
    larnaca: "Larnaca",
    paphos: "Paphos",
    paralimni: "Paralimni",
    ayia_napa: "Ayia Napa",
  },
} as const;
