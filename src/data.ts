import type { Character, Counter, Team } from "./types";

export const characters: Character[] = [
  { id: "padme", name: "Padmé Amidala", short: "PA", alignment: "light", role: "Support" },
  { id: "anakin", name: "Jedi Knight Anakin", short: "JA", alignment: "light", role: "Attacker" },
  { id: "ahsoka", name: "Ahsoka Tano", short: "AT", alignment: "light", role: "Attacker" },
  { id: "kenobi", name: "General Kenobi", short: "GK", alignment: "light", role: "Tank" },
  { id: "c3po", name: "C-3PO", short: "3P", alignment: "light", role: "Support" },
  { id: "barriss", name: "Barriss Offee", short: "BO", alignment: "light", role: "Healer" },
  { id: "mace", name: "Mace Windu", short: "MW", alignment: "light", role: "Tank" },
  { id: "rey", name: "Rey", short: "REY", alignment: "light", role: "Attacker", galacticLegend: true },
  { id: "ben", name: "Ben Solo", short: "BS", alignment: "light", role: "Attacker" },
  { id: "finn", name: "Finn", short: "FIN", alignment: "light", role: "Tank" },
  { id: "vader", name: "Darth Vader", short: "DV", alignment: "dark", role: "Attacker" },
  { id: "palp", name: "Emperor Palpatine", short: "EP", alignment: "dark", role: "Support" },
  { id: "mara", name: "Mara Jade", short: "MJ", alignment: "dark", role: "Support" },
  { id: "thrawn", name: "Grand Admiral Thrawn", short: "GAT", alignment: "dark", role: "Support" },
  { id: "kru", name: "Kylo Ren (Unmasked)", short: "KRU", alignment: "dark", role: "Tank" },
  { id: "hux", name: "General Hux", short: "HUX", alignment: "dark", role: "Support" },
];

export const teams: Team[] = [
  { id: "padme-5", name: "Padmé Galactic Republic", mode: "GAC", format: "5v5", characterIds: ["padme", "anakin", "ahsoka", "kenobi", "c3po"] },
  { id: "padme-4", name: "Padmé - 4 characters", mode: "GAC", format: "5v5", characterIds: ["padme", "anakin", "kenobi", "barriss"] },
  { id: "padme-3", name: "Padmé Trio", mode: "GAC", format: "3v3", characterIds: ["padme", "anakin", "ahsoka"] },
  { id: "padme-tw", name: "Padmé Territory War", mode: "TW", format: "5v5", characterIds: ["padme", "anakin", "ahsoka", "mace", "barriss"] },
  { id: "rey-5", name: "Rey Resistance", mode: "GAC", format: "5v5", characterIds: ["rey", "ben", "finn", "kenobi", "c3po"] },
  { id: "empire-5", name: "Empire", mode: "GAC", format: "5v5", characterIds: ["vader", "palp", "mara", "thrawn", "kru"] },
  { id: "first-order-5", name: "First Order", mode: "GAC", format: "5v5", characterIds: ["kru", "hux", "thrawn", "vader", "palp"] },
];

/** Each record links one attacking squad to one defensive squad and a manual category. */
export const counters: Counter[] = [
  { id: "counter-001", defensiveTeamId: "padme-5", attackingTeamId: "empire-5", category: "Recommended" },
  { id: "counter-002", defensiveTeamId: "padme-5", attackingTeamId: "first-order-5", category: "Avoid" },
];
