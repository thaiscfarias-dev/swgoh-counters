import { useState, type KeyboardEvent, type ReactNode } from "react";
import type { Character } from "../types";

interface CharacterTooltipProps {
  character: Character;
  leader?: boolean;
  children: ReactNode;
}

const alignmentLabels: Record<Character["alignment"], string> = {
  light: "LIGHT SIDE",
  dark: "DARK SIDE",
  neutral: "NEUTRAL",
  unknown: "UNKNOWN ALIGNMENT",
};

export default function CharacterTooltip({ character, leader = false, children }: CharacterTooltipProps) {
  const [pinned, setPinned] = useState(false);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setPinned(value => !value);
    }
    if (event.key === "Escape") setPinned(false);
  }

  return (
    <div
      className={`portrait-wrap character-tooltip-anchor ${leader ? "leader-wrap" : ""} ${pinned ? "tooltip-pinned" : ""}`}
      role="button"
      tabIndex={0}
      aria-label={`${character.name}, ${character.role ?? "Unclassified"}`}
      aria-expanded={pinned}
      onClick={event => { event.stopPropagation(); setPinned(value => !value); }}
      onKeyDown={handleKeyDown}
      onBlur={() => setPinned(false)}
    >
      {children}
      <div className="character-tooltip" role="tooltip">
        <span className="tooltip-kicker">{leader ? "SQUAD LEADER" : "CHARACTER INTEL"}</span>
        <strong className="tooltip-name">{character.name}</strong>
        <span className="tooltip-role">{character.role ?? "Unclassified"}</span>
        <div className="tooltip-meta">
          <span className={`tooltip-alignment ${character.alignment}`}>{alignmentLabels[character.alignment]}</span>
          {character.galacticLegend && <span className="tooltip-legend">GALACTIC LEGEND</span>}
        </div>
        {!!character.factions?.length && (
          <div className="tooltip-factions">
            {character.factions.map(faction => <span key={faction}>{faction}</span>)}
          </div>
        )}
      </div>
    </div>
  );
}
