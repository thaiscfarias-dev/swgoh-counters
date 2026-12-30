export type Alignment = "light" | "dark" | "neutral";
export type Role = "Support" | "Tank" | "Attacker" | "Healer";
export type GameMode = "GAC" | "TW";
export type TeamFormat = "3v3" | "5v5";
export type CounterCategory = "Recommended" | "Avoid";

export interface Character {
  id: string;
  name: string;
  short: string;
  alignment: Alignment;
  role: Role;
  galacticLegend?: boolean;
  factions?: string[];
}

export interface Team {
  id: string;
  name: string;
  mode: GameMode;
  format: TeamFormat;
  /** Character IDs ordered by squad position. The first character is the leader. */
  characterIds: string[];
}

export interface Counter {
  id: string;
  defensiveTeamId: string;
  attackingTeamId: string;
  category: CounterCategory;
}
