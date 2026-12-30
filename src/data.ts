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

/** GAC 5v5 squads from visible SWGOH.gg Season 86 records. */
export const teams: Team[] = [
  {
    "id": "team-swgoh-glhondo-swgoh-brutus-swgoh-captainsilvo-swgoh-sm33-swgoh-vane",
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
    "id": "team-swgoh-lordvader-swgoh-appo-swgoh-disguisedclonetrooper-swgoh-operative-swgoh-scorch",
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
    "id": "team-swgoh-glahsokatano-swgoh-ezraexile-swgoh-generalsyndulla-swgoh-huyang-swgoh-padawansabine",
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
    "id": "team-swgoh-jabbathehutt-swgoh-bobafett-swgoh-boushh-swgoh-krrsantan-swgoh-undercoverlando",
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
    "id": "team-swgoh-glmandogrogu-swgoh-bishop-swgoh-caradune-swgoh-gopherants-swgoh-rangerzeb",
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
    "id": "team-swgoh-glleia-swgoh-admiralraddus-swgoh-captaindrogan-swgoh-jynerso-swgoh-r2d2_legendary",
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
    "id": "team-finn-swgoh-epixfinn-swgoh-epixpoe-swgoh-rosetico-swgoh-zoriibliss_v2",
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
    "id": "team-swgoh-greatmothers-swgoh-deathtrooperperidea-swgoh-morganelsbeth-swgoh-nightsisterspirit-swgoh-nighttrooper",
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
    "id": "team-swgoh-stranger-swgoh-maulhatefueled-swgoh-plokoon-swgoh-starkiller-swgoh-visasmarr",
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
    "id": "team-swgoh-cerejunda-kru-swgoh-calkestis-swgoh-mauls7-swgoh-taronmalicos",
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
    "id": "team-swgoh-glleia-swgoh-c3pochewbacca-swgoh-captaindrogan-swgoh-captainrex-swgoh-r2d2_legendary",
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
    "id": "team-swgoh-glmandogrogu-swgoh-bishop-swgoh-gopherants-swgoh-r5d4-swgoh-rangerzeb",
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
    "id": "team-swgoh-stranger-swgoh-generalskywalker-swgoh-maulhatefueled-swgoh-starkiller-swgoh-visasmarr",
    "mode": "GAC",
    "format": "5v5",
    "characterIds": [
      "swgoh-stranger",
      "swgoh-generalskywalker",
      "swgoh-maulhatefueled",
      "swgoh-starkiller",
      "swgoh-visasmarr"
    ]
  },
  {
    "id": "team-swgoh-jedimastermacewindu-swgoh-aaylasecura-swgoh-depabillaba-swgoh-jocastanu-swgoh-vanguardtempleguard",
    "mode": "GAC",
    "format": "5v5",
    "characterIds": [
      "swgoh-jedimastermacewindu",
      "swgoh-aaylasecura",
      "swgoh-depabillaba",
      "swgoh-jocastanu",
      "swgoh-vanguardtempleguard"
    ]
  },
  {
    "id": "team-swgoh-bossnass-swgoh-boomadier-swgoh-captaintarpals-swgoh-gunganphalanx-swgoh-jarjarbinks",
    "mode": "GAC",
    "format": "5v5",
    "characterIds": [
      "swgoh-bossnass",
      "swgoh-boomadier",
      "swgoh-captaintarpals",
      "swgoh-gunganphalanx",
      "swgoh-jarjarbinks"
    ]
  },
  {
    "id": "team-swgoh-cassianundercover-swgoh-cinta-swgoh-kleya-swgoh-luthenrael-swgoh-vel",
    "mode": "GAC",
    "format": "5v5",
    "characterIds": [
      "swgoh-cassianundercover",
      "swgoh-cinta",
      "swgoh-kleya",
      "swgoh-luthenrael",
      "swgoh-vel"
    ]
  },
  {
    "id": "team-swgoh-thirdsister-swgoh-fifthbrother-swgoh-grandinquisitor-swgoh-inquisitorbarriss-swgoh-seventhsister",
    "mode": "GAC",
    "format": "5v5",
    "characterIds": [
      "swgoh-thirdsister",
      "swgoh-fifthbrother",
      "swgoh-grandinquisitor",
      "swgoh-inquisitorbarriss",
      "swgoh-seventhsister"
    ]
  },
  {
    "id": "team-swgoh-generalskywalker-swgoh-arctrooper501st-swgoh-ct210408-swgoh-ct5555-swgoh-ct7567",
    "mode": "GAC",
    "format": "5v5",
    "characterIds": [
      "swgoh-generalskywalker",
      "swgoh-arctrooper501st",
      "swgoh-ct210408",
      "swgoh-ct5555",
      "swgoh-ct7567"
    ]
  },
  {
    "id": "team-swgoh-captainenoch-swgoh-deathtrooperperidea-swgoh-nighttrooper-swgoh-scouttrooper_v3-swgoh-tiefighterpilot",
    "mode": "GAC",
    "format": "5v5",
    "characterIds": [
      "swgoh-captainenoch",
      "swgoh-deathtrooperperidea",
      "swgoh-nighttrooper",
      "swgoh-scouttrooper_v3",
      "swgoh-tiefighterpilot"
    ]
  },
  {
    "id": "team-swgoh-generalsyndulla-swgoh-ezraexile-swgoh-glahsokatano-swgoh-huyang-swgoh-padawansabine",
    "mode": "GAC",
    "format": "5v5",
    "characterIds": [
      "swgoh-generalsyndulla",
      "swgoh-ezraexile",
      "swgoh-glahsokatano",
      "swgoh-huyang",
      "swgoh-padawansabine"
    ]
  },
  {
    "id": "team-swgoh-herasyndullas3-swgoh-captainrex-swgoh-choppers3-swgoh-kananjarruss3-swgoh-sabinewrens3",
    "mode": "GAC",
    "format": "5v5",
    "characterIds": [
      "swgoh-herasyndullas3",
      "swgoh-captainrex",
      "swgoh-choppers3",
      "swgoh-kananjarruss3",
      "swgoh-sabinewrens3"
    ]
  },
  {
    "id": "team-swgoh-mazkanata-swgoh-hondo-swgoh-ithano-swgoh-kix-swgoh-quiggold",
    "mode": "GAC",
    "format": "5v5",
    "characterIds": [
      "swgoh-mazkanata",
      "swgoh-hondo",
      "swgoh-ithano",
      "swgoh-kix",
      "swgoh-quiggold"
    ]
  },
  {
    "id": "team-swgoh-sateleshan-swgoh-bastilashan-swgoh-jediknightrevan-swgoh-joleebindo-swgoh-juhani",
    "mode": "GAC",
    "format": "5v5",
    "characterIds": [
      "swgoh-sateleshan",
      "swgoh-bastilashan",
      "swgoh-jediknightrevan",
      "swgoh-joleebindo",
      "swgoh-juhani"
    ]
  },
  {
    "id": "team-swgoh-sawgerrera-swgoh-bazemalbus-swgoh-chirrutimwe-swgoh-kylekatarn-swgoh-luthenrael",
    "mode": "GAC",
    "format": "5v5",
    "characterIds": [
      "swgoh-sawgerrera",
      "swgoh-bazemalbus",
      "swgoh-chirrutimwe",
      "swgoh-kylekatarn",
      "swgoh-luthenrael"
    ]
  }
];

export const counters: Counter[] = [
  {
    "id": "counter-team-swgoh-glhondo-swgoh-brutus-swgoh-captainsilvo-swgoh-sm33-swgoh-vane-vs-team-swgoh-stranger-swgoh-maulhatefueled-swgoh-plokoon-swgoh-starkiller-swgoh-visasmarr-recommended",
    "defensiveTeamId": "team-swgoh-glhondo-swgoh-brutus-swgoh-captainsilvo-swgoh-sm33-swgoh-vane",
    "attackingTeamId": "team-swgoh-stranger-swgoh-maulhatefueled-swgoh-plokoon-swgoh-starkiller-swgoh-visasmarr",
    "category": "Recommended"
  },
  {
    "id": "counter-team-swgoh-glhondo-swgoh-brutus-swgoh-captainsilvo-swgoh-sm33-swgoh-vane-vs-team-swgoh-cerejunda-kru-swgoh-calkestis-swgoh-mauls7-swgoh-taronmalicos-recommended",
    "defensiveTeamId": "team-swgoh-glhondo-swgoh-brutus-swgoh-captainsilvo-swgoh-sm33-swgoh-vane",
    "attackingTeamId": "team-swgoh-cerejunda-kru-swgoh-calkestis-swgoh-mauls7-swgoh-taronmalicos",
    "category": "Recommended"
  },
  {
    "id": "counter-team-swgoh-lordvader-swgoh-appo-swgoh-disguisedclonetrooper-swgoh-operative-swgoh-scorch-vs-team-swgoh-glleia-swgoh-c3pochewbacca-swgoh-captaindrogan-swgoh-captainrex-swgoh-r2d2_legendary-recommended",
    "defensiveTeamId": "team-swgoh-lordvader-swgoh-appo-swgoh-disguisedclonetrooper-swgoh-operative-swgoh-scorch",
    "attackingTeamId": "team-swgoh-glleia-swgoh-c3pochewbacca-swgoh-captaindrogan-swgoh-captainrex-swgoh-r2d2_legendary",
    "category": "Recommended"
  },
  {
    "id": "counter-team-swgoh-lordvader-swgoh-appo-swgoh-disguisedclonetrooper-swgoh-operative-swgoh-scorch-vs-team-swgoh-glmandogrogu-swgoh-bishop-swgoh-gopherants-swgoh-r5d4-swgoh-rangerzeb-recommended",
    "defensiveTeamId": "team-swgoh-lordvader-swgoh-appo-swgoh-disguisedclonetrooper-swgoh-operative-swgoh-scorch",
    "attackingTeamId": "team-swgoh-glmandogrogu-swgoh-bishop-swgoh-gopherants-swgoh-r5d4-swgoh-rangerzeb",
    "category": "Recommended"
  },
  {
    "id": "counter-team-swgoh-glahsokatano-swgoh-ezraexile-swgoh-generalsyndulla-swgoh-huyang-swgoh-padawansabine-vs-team-swgoh-stranger-swgoh-generalskywalker-swgoh-maulhatefueled-swgoh-starkiller-swgoh-visasmarr-recommended",
    "defensiveTeamId": "team-swgoh-glahsokatano-swgoh-ezraexile-swgoh-generalsyndulla-swgoh-huyang-swgoh-padawansabine",
    "attackingTeamId": "team-swgoh-stranger-swgoh-generalskywalker-swgoh-maulhatefueled-swgoh-starkiller-swgoh-visasmarr",
    "category": "Recommended"
  },
  {
    "id": "counter-team-swgoh-glahsokatano-swgoh-ezraexile-swgoh-generalsyndulla-swgoh-huyang-swgoh-padawansabine-vs-team-swgoh-glleia-swgoh-admiralraddus-swgoh-captaindrogan-swgoh-jynerso-swgoh-r2d2_legendary-recommended",
    "defensiveTeamId": "team-swgoh-glahsokatano-swgoh-ezraexile-swgoh-generalsyndulla-swgoh-huyang-swgoh-padawansabine",
    "attackingTeamId": "team-swgoh-glleia-swgoh-admiralraddus-swgoh-captaindrogan-swgoh-jynerso-swgoh-r2d2_legendary",
    "category": "Recommended"
  },
  {
    "id": "counter-team-swgoh-jabbathehutt-swgoh-bobafett-swgoh-boushh-swgoh-krrsantan-swgoh-undercoverlando-vs-team-swgoh-glahsokatano-swgoh-ezraexile-swgoh-generalsyndulla-swgoh-huyang-swgoh-padawansabine-recommended",
    "defensiveTeamId": "team-swgoh-jabbathehutt-swgoh-bobafett-swgoh-boushh-swgoh-krrsantan-swgoh-undercoverlando",
    "attackingTeamId": "team-swgoh-glahsokatano-swgoh-ezraexile-swgoh-generalsyndulla-swgoh-huyang-swgoh-padawansabine",
    "category": "Recommended"
  },
  {
    "id": "counter-team-swgoh-glhondo-swgoh-brutus-swgoh-captainsilvo-swgoh-sm33-swgoh-vane-vs-team-swgoh-glleia-swgoh-admiralraddus-swgoh-captaindrogan-swgoh-jynerso-swgoh-r2d2_legendary-avoid",
    "defensiveTeamId": "team-swgoh-glhondo-swgoh-brutus-swgoh-captainsilvo-swgoh-sm33-swgoh-vane",
    "attackingTeamId": "team-swgoh-glleia-swgoh-admiralraddus-swgoh-captaindrogan-swgoh-jynerso-swgoh-r2d2_legendary",
    "category": "Avoid"
  }
];
