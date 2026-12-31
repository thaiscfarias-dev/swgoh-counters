import type { Character, Team } from "./types";

export type TeamAccessCounts = Record<string, number>;
export const TEAM_ACCESS_STORAGE_KEY = "swgoh-counter-intel-team-access-v1";

export function normalizeSearch(value: string): string {
  return value.normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function readTeamAccessCounts(): TeamAccessCounts {
  try {
    const stored = window.localStorage.getItem(TEAM_ACCESS_STORAGE_KEY);
    if (!stored) return {};
    const parsed: unknown = JSON.parse(stored);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return Object.fromEntries(Object.entries(parsed).filter(([, count]) => typeof count === "number" && Number.isFinite(count) && count > 0)) as TeamAccessCounts;
  } catch {
    return {};
  }
}

export function getTeamCharacters(team: Team, characters: Character[]): Character[] {
  const charactersById = new Map(characters.map(character => [character.id, character]));
  return team.characterIds.map(id => charactersById.get(id)).filter((character): character is Character => Boolean(character));
}
