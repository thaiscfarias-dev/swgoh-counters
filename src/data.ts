import type { Character, Counter, Team } from "./types";
import { catalogCharacters, ships } from "./catalog";

export const characters: Character[] = [
  { id: "padme", name: "Padmé Amidala", short: "PA", alignment: "light", role: "Support", factions: ["Galactic Republic"] },
  { id: "anakin", name: "Jedi Knight Anakin", short: "JA", alignment: "light", role: "Attacker", factions: ["Jedi","Galactic Republic"] },
  { id: "ahsoka", name: "Ahsoka Tano (Snips)", short: "AT", alignment: "light", role: "Attacker", factions: ["Jedi","Galactic Republic"] },
  { id: "kenobi", name: "General Kenobi", short: "GK", alignment: "light", role: "Tank", factions: ["Jedi","Galactic Republic"] },
  { id: "c3po", name: "C-3PO", short: "3P", alignment: "light", role: "Support", factions: ["Galactic Republic"] },
  { id: "barriss", name: "Barriss Offee", short: "BO", alignment: "light", role: "Healer", factions: ["Jedi","Galactic Republic"] },
  { id: "mace", name: "Mace Windu", short: "MW", alignment: "light", role: "Tank", factions: ["Jedi","Galactic Republic"] },
  { id: "rey", name: "Rey", short: "REY", alignment: "light", role: "Attacker", galacticLegend: true, factions: ["Resistance"] },
  { id: "ben", name: "Ben Solo", short: "BS", alignment: "light", role: "Attacker", factions: ["Resistance"] },
  { id: "finn", name: "Finn", short: "FIN", alignment: "light", role: "Tank", factions: ["Resistance"] },
  { id: "vader", name: "Darth Vader", short: "DV", alignment: "dark", role: "Attacker", factions: ["Empire","Sith"] },
  { id: "palp", name: "Emperor Palpatine", short: "EP", alignment: "dark", role: "Support", factions: ["Empire","Sith"] },
  { id: "mara", name: "Mara Jade", short: "MJ", alignment: "dark", role: "Support", factions: ["Empire"] },
  { id: "thrawn", name: "Grand Admiral Thrawn", short: "GAT", alignment: "dark", role: "Support", factions: ["Empire"] },
  { id: "kru", name: "Kylo Ren (Unmasked)", short: "KRU", alignment: "dark", role: "Tank", factions: ["First Order"] },
  { id: "hux", name: "General Hux", short: "HUX", alignment: "dark", role: "Support", factions: ["First Order"] },
];

characters.push(...catalogCharacters);
export { ships };

export const teams: Team[] = [
  { id: "padme-5", name: "Padmé Galactic Republic", mode: "GAC", format: "5v5", characterIds: ["padme", "anakin", "ahsoka", "kenobi", "c3po"] },
  { id: "padme-4", name: "Padmé - 4 characters", mode: "GAC", format: "5v5", characterIds: ["padme", "anakin", "kenobi", "barriss"] },
  { id: "padme-3", name: "Padmé Trio", mode: "GAC", format: "3v3", characterIds: ["padme", "anakin", "ahsoka"] },
  { id: "padme-tw", name: "Padmé Territory War", mode: "TW", format: "5v5", characterIds: ["padme", "anakin", "ahsoka", "mace", "barriss"] },
  { id: "rey-5", name: "Rey Resistance", mode: "GAC", format: "5v5", characterIds: ["rey", "ben", "finn", "kenobi", "c3po"] },
  { id: "empire-5", name: "Empire", mode: "GAC", format: "5v5", characterIds: ["vader", "palp", "mara", "thrawn", "kru"] },
  { id: "first-order-5", name: "First Order", mode: "GAC", format: "5v5", characterIds: ["kru", "hux", "thrawn", "vader", "palp"] },
];

characters.push(...catalogCharacters);
export { ships };

/** GAC 5v5 squads from the visible SWGOH.gg Season 86 records. */
export const teams: Team[] = [
  {
    "id": "def-hondo",
    "name": "Pirate King Hondo Ohnaka",
    "mode": "GAC",
    "format": "5v5",
    "characterIds": [
      "swgoh-glhondo",
      "swgoh-brutus",
      "swgoh-captainsilvo",
      "swgoh-sm33",
      "swgoh-vane"
    ]
  },
  {
    "id": "def-lord-vader",
    "name": "Lord Vader",
    "mode": "GAC",
    "format": "5v5",
    "characterIds": [
      "swgoh-lordvader",
      "swgoh-appo",
      "swgoh-disguisedclonetrooper",
      "swgoh-operative",
      "swgoh-scorch"
    ]
  },
  {
    "id": "def-gl-ahsoka",
    "name": "Ahsoka Tano (Galactic Legend)",
    "mode": "GAC",
    "format": "5v5",
    "characterIds": [
      "swgoh-glahsokatano",
      "swgoh-ezraexile",
      "swgoh-generalsyndulla",
      "swgoh-huyang",
      "swgoh-padawansabine"
    ]
  },
  {
    "id": "def-jabba",
    "name": "Jabba the Hutt",
    "mode": "GAC",
    "format": "5v5",
    "characterIds": [
      "swgoh-jabbathehutt",
      "swgoh-bobafett",
      "swgoh-boushh",
      "swgoh-krrsantan",
      "swgoh-undercoverlando"
    ]
  },
  {
    "id": "def-mando-grogu",
    "name": "The Mandalorian and Grogu",
    "mode": "GAC",
    "format": "5v5",
    "characterIds": [
      "swgoh-glmandogrogu",
      "swgoh-bishop",
      "swgoh-caradune",
      "swgoh-gopherants",
      "swgoh-rangerzeb"
    ]
  },
  {
    "id": "def-leia",
    "name": "Leia Organa",
    "mode": "GAC",
    "format": "5v5",
    "characterIds": [
      "swgoh-glleia",
      "swgoh-admiralraddus",
      "swgoh-captaindrogan",
      "swgoh-jynerso",
      "swgoh-r2d2_legendary"
    ]
  },
  {
    "id": "def-finn",
    "name": "Finn",
    "mode": "GAC",
    "format": "5v5",
    "characterIds": [
      "finn",
      "swgoh-epixfinn",
      "swgoh-epixpoe",
      "swgoh-rosetico",
      "swgoh-zoriibliss_v2"
    ]
  },
  {
    "id": "def-great-mothers",
    "name": "Great Mothers",
    "mode": "GAC",
    "format": "5v5",
    "characterIds": [
      "swgoh-greatmothers",
      "swgoh-deathtrooperperidea",
      "swgoh-morganelsbeth",
      "swgoh-nightsisterspirit",
      "swgoh-nighttrooper"
    ]
  },
  {
    "id": "atk-hondo-stranger",
    "name": "The Stranger + Starkiller",
    "mode": "GAC",
    "format": "5v5",
    "characterIds": [
      "swgoh-stranger",
      "swgoh-maulhatefueled",
      "swgoh-plokoon",
      "swgoh-starkiller",
      "swgoh-visasmarr"
    ]
  },
  {
    "id": "atk-hondo-cere",
    "name": "Cere Junda",
    "mode": "GAC",
    "format": "5v5",
    "characterIds": [
      "swgoh-cerejunda",
      "swgoh-calkestis",
      "kru",
      "swgoh-mauls7",
      "swgoh-taronmalicos"
    ]
  },
  {
    "id": "atk-lv-leia1",
    "name": "Leia Organa + Threepio",
    "mode": "GAC",
    "format": "5v5",
    "characterIds": [
      "swgoh-glleia",
      "swgoh-c3pochewbacca",
      "swgoh-captaindrogan",
      "swgoh-captainrex",
      "swgoh-r2d2_legendary"
    ]
  },
  {
    "id": "atk-lv-mando",
    "name": "The Mandalorian and Grogu",
    "mode": "GAC",
    "format": "5v5",
    "characterIds": [
      "swgoh-glmandogrogu",
      "swgoh-bishop",
      "swgoh-gopherants",
      "swgoh-r5d4",
      "swgoh-rangerzeb"
    ]
  },
  {
    "id": "atk-ahsoka-stranger",
    "name": "The Stranger + Starkiller",
    "mode": "GAC",
    "format": "5v5",
    "characterIds": [
      "swgoh-stranger",
      "swgoh-generalskywalker",
      "swgoh-maulhatefueled",
      "swgoh-starkiller",
      "swgoh-visasmarr"
    ]
  }
];

/** Visible counters above 90%, plus the lowest visible Hondo counter as Avoid. */
export const counters: Counter[] = [
  {
    "id": "counter-atk-hondo-stranger-recommended",
    "defensiveTeamId": "def-hondo",
    "attackingTeamId": "atk-hondo-stranger",
    "category": "Recommended"
  },
  {
    "id": "counter-atk-hondo-cere-recommended",
    "defensiveTeamId": "def-hondo",
    "attackingTeamId": "atk-hondo-cere",
    "category": "Recommended"
  },
  {
    "id": "counter-atk-lv-leia1-recommended",
    "defensiveTeamId": "def-lord-vader",
    "attackingTeamId": "atk-lv-leia1",
    "category": "Recommended"
  },
  {
    "id": "counter-atk-lv-mando-recommended",
    "defensiveTeamId": "def-lord-vader",
    "attackingTeamId": "atk-lv-mando",
    "category": "Recommended"
  },
  {
    "id": "counter-atk-ahsoka-stranger-recommended",
    "defensiveTeamId": "def-gl-ahsoka",
    "attackingTeamId": "atk-ahsoka-stranger",
    "category": "Recommended"
  },
  {
    "id": "counter-def-leia-recommended",
    "defensiveTeamId": "def-gl-ahsoka",
    "attackingTeamId": "def-leia",
    "category": "Recommended"
  },
  {
    "id": "counter-def-gl-ahsoka-recommended",
    "defensiveTeamId": "def-jabba",
    "attackingTeamId": "def-gl-ahsoka",
    "category": "Recommended"
  },
  {
    "id": "counter-def-leia-avoid",
    "defensiveTeamId": "def-hondo",
    "attackingTeamId": "def-leia",
    "category": "Avoid"
  }
];
