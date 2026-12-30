import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Search, Shield, Crosshair, Database, SlidersHorizontal, Swords, X } from "lucide-react";

type Alignment = "light" | "dark" | "neutral";
type Role = "Support" | "Tank" | "Attacker" | "Healer";
type Character = {
  id: string;
  name: string;
  short: string;
  alignment: Alignment;
  role: Role;
  galacticLegend?: boolean;
};
type Team = {
  id: string;
  name: string;
  mode: "GAC" | "TW";
  format: "3v3" | "5v5";
  characters: Character[];
};
type Counter = { name: string; characters: Character[] };

const characters: Record<string, Character> = {
  padme: { id: "padme", name: "Padmé Amidala", short: "PA", alignment: "light", role: "Support" },
  anakin: { id: "anakin", name: "Jedi Knight Anakin", short: "JA", alignment: "light", role: "Attacker" },
  ahsoka: { id: "ahsoka", name: "Ahsoka Tano", short: "AT", alignment: "light", role: "Attacker" },
  kenobi: { id: "kenobi", name: "General Kenobi", short: "GK", alignment: "light", role: "Tank" },
  c3po: { id: "c3po", name: "C-3PO", short: "3P", alignment: "light", role: "Support" },
  barriss: { id: "barriss", name: "Barriss Offee", short: "BO", alignment: "light", role: "Healer" },
  mace: { id: "mace", name: "Mace Windu", short: "MW", alignment: "light", role: "Tank" },
  rey: { id: "rey", name: "Rey", short: "REY", alignment: "light", role: "Attacker", galacticLegend: true },
  ben: { id: "ben", name: "Ben Solo", short: "BS", alignment: "light", role: "Attacker" },
  finn: { id: "finn", name: "Finn", short: "FIN", alignment: "light", role: "Tank" },
  vader: { id: "vader", name: "Darth Vader", short: "DV", alignment: "dark", role: "Attacker" },
  palp: { id: "palp", name: "Emperor Palpatine", short: "EP", alignment: "dark", role: "Support" },
  mara: { id: "mara", name: "Mara Jade", short: "MJ", alignment: "dark", role: "Support" },
  thrawn: { id: "thrawn", name: "Grand Admiral Thrawn", short: "GAT", alignment: "dark", role: "Support" },
  kru: { id: "kru", name: "Kylo Ren (Unmasked)", short: "KRU", alignment: "dark", role: "Tank" },
  hux: { id: "hux", name: "General Hux", short: "HUX", alignment: "dark", role: "Support" },
};

const teams: Team[] = [
  { id: "padme-5", name: "Padmé Galactic Republic", mode: "GAC", format: "5v5", characters: [characters.padme, characters.anakin, characters.ahsoka, characters.kenobi, characters.c3po] },
  { id: "padme-4", name: "Padmé - 4 characters", mode: "GAC", format: "5v5", characters: [characters.padme, characters.anakin, characters.kenobi, characters.barriss] },
  { id: "padme-3", name: "Padmé Trio", mode: "GAC", format: "3v3", characters: [characters.padme, characters.anakin, characters.ahsoka] },
  { id: "padme-tw", name: "Padmé Territory War", mode: "TW", format: "5v5", characters: [characters.padme, characters.anakin, characters.ahsoka, characters.mace, characters.barriss] },
  { id: "rey-5", name: "Rey Resistance", mode: "GAC", format: "5v5", characters: [characters.rey, characters.ben, characters.finn, characters.kenobi, characters.c3po] },
];

const demoCounters: Record<string, { high: Counter[]; avoid: Counter[] }> = {
  "padme-5": {
    high: [{ name: "Empire control", characters: [characters.vader, characters.palp, characters.mara, characters.thrawn, characters.kru] }],
    avoid: [{ name: "First Order", characters: [characters.kru, characters.hux, characters.thrawn, characters.vader, characters.palp] }],
  },
  "padme-4": { high: [], avoid: [] },
  "padme-3": { high: [], avoid: [] },
  "padme-tw": { high: [], avoid: [] },
  "rey-5": { high: [], avoid: [] },
};

function Portrait({ character, leader = false }: { character: Character; leader?: boolean }) {
  const border = character.galacticLegend ? "legend" : character.alignment;
  return (
    <div className={`portrait-wrap ${leader ? "leader-wrap" : ""}`} title={`${character.name} · ${character.role}`}>
      <div className={`portrait ${border} ${leader ? "leader" : ""}`}>
        <span>{character.short}</span>
      </div>
      {leader && <span className="leader-tag">L</span>}
      <span className="portrait-name">{character.name}</span>
      <span className="portrait-role">{character.role}</span>
    </div>
  );
}

function TeamStrip({ team }: { team: Team }) {
  return (
    <div className="team-strip">
      {team.characters.map((character, index) => (
        <Portrait key={character.id} character={character} leader={index === 0} />
      ))}
    </div>
  );
}

function App() {
  const [query, setQuery] = useState("Padme");
  const [mode, setMode] = useState<"All" | "GAC" | "TW">("All");
  const [format, setFormat] = useState<"All" | "3v3" | "5v5">("All");
  const [selectedTeamId, setSelectedTeamId] = useState("padme-5");

  const results = useMemo(() => teams.filter((team) => {
    const matchesName = team.characters.some((character) =>
      character.name.toLowerCase().includes(query.trim().toLowerCase()),
    );
    return matchesName && (mode === "All" || team.mode === mode) && (format === "All" || team.format === format);
  }), [query, mode, format]);

  const selectedTeam = results.find((team) => team.id === selectedTeamId) ?? results[0];
  const counters = selectedTeam ? demoCounters[selectedTeam.id] : undefined;

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="SWGOH Counter Intel home">
          <span className="brand-mark"><Swords size={22} /></span>
          <span><strong>COUNTER INTEL</strong><small>STAR WARS: GALAXY OF HEROES</small></span>
        </a>
        <div className="topbar-right"><span className="status-dot" /> DATABASE PREVIEW <span className="topbar-divider" /> <button className="admin-link" type="button">ADMIN <span>↗</span></button></div>
      </header>

      <section className="hero">
        <div className="hero-kicker"><span /> TACTICAL DATABASE <span className="hero-line" /></div>
        <h1>Find your next<br /><em>winning counter.</em></h1>
        <p>Search a character. Explore registered squads. Plan your next battle.</p>
        <div className="search-panel">
          <Search size={20} />
          <input aria-label="Search characters" value={query} onChange={(event) => { setQuery(event.target.value); setSelectedTeamId(""); }} placeholder="Search a character, e.g. Padmé..." />
          {query && <button className="clear-search" type="button" onClick={() => setQuery("")} aria-label="Clear search"><X size={16} /></button>}
          <kbd>SEARCH</kbd>
        </div>
        <div className="search-hint">TRY: <button type="button" onClick={() => setQuery("Padme")}>PADMÉ</button><button type="button" onClick={() => setQuery("Rey")}>REY</button><button type="button" onClick={() => setQuery("General Kenobi")}>GENERAL KENOBI</button></div>
      </section>

      <section className="workspace">
        <div className="section-heading">
          <div><span className="eyebrow">01 / SQUAD SEARCH</span><h2>Registered squads</h2></div>
          <span className="result-count">{results.length} SQUADS FOUND</span>
        </div>
        <div className="filters">
          <div className="filter-label"><SlidersHorizontal size={15} /> FILTERS</div>
          <div className="filter-group"><span>GAME MODE</span>{(["All", "GAC", "TW"] as const).map((item) => <button key={item} className={mode === item ? "filter active" : "filter"} onClick={() => { setMode(item); if (item === "TW") setFormat("All"); }}>{item === "All" ? "ALL MODES" : item}</button>)}</div>
          <div className="filter-group"><span>FORMAT</span>{(["All", ...(mode === "TW" ? [] : ["3v3" as const]), "5v5"] as const).map((item) => <button key={item} className={format === item ? "filter active" : "filter"} onClick={() => setFormat(item)}>{item === "All" ? "ALL" : item}</button>)}</div>
        </div>

        <div className="content-grid">
          <section className="squad-list">
            {results.length === 0 ? <div className="empty-state"><Search size={28} /><strong>No squads found</strong><span>Try another character name or remove a filter.</span></div> : results.map((team) => (
              <button key={team.id} className={`squad-card ${selectedTeam?.id === team.id ? "selected" : ""}`} onClick={() => setSelectedTeamId(team.id)}>
                <div className="squad-card-top"><span>{team.name}</span><span className="mode-tag">{team.mode} / {team.format}</span></div>
                <TeamStrip team={team} />
              </button>
            ))}
          </section>

          <aside className="counter-panel">
            {selectedTeam && counters ? <>
              <div className="panel-top"><div><span className="eyebrow">02 / COUNTER INTELLIGENCE</span><h3>Counter options</h3></div><span className="selected-mode">{selectedTeam.mode} · {selectedTeam.format}</span></div>
              <div className="selected-squad"><span className="mini-label">SELECTED DEFENDING SQUAD</span><TeamStrip team={selectedTeam} /></div>
              <CounterSection title="High confidence" subtitle="MATCHUPS TO CONSIDER" icon={<Shield size={16} />} counters={counters.high} empty="No high-confidence counters have been registered for this squad yet." />
              <CounterSection title="Avoid" subtitle="UNFAVOURABLE MATCHUPS" icon={<Crosshair size={16} />} counters={counters.avoid} empty="No avoid recommendations have been registered for this squad yet." />
              <p className="demo-note">Preview data only. Matchups shown here are illustrative and are not verified game recommendations.</p>
            </> : <div className="empty-state panel-empty"><Database size={28} /><strong>Select a squad</strong><span>Choose a registered squad to inspect its counter options.</span></div>}
          </aside>
        </div>
      </section>
      <footer><span>COUNTER INTEL <b> / </b> SWGOH</span><span>UNOFFICIAL FAN PROJECT · NOT AFFILIATED WITH EA OR LUCASFILM</span></footer>
    </main>
  );
}

function CounterSection({ title, subtitle, icon, counters, empty }: { title: string; subtitle: string; icon: ReactNode; counters: Counter[]; empty: string }) {
  return (
    <section className="counter-section">
      <div className="counter-heading"><div className="counter-icon">{icon}</div><div><h4>{title}</h4><span>{subtitle}</span></div><b>{counters.length.toString().padStart(2, "0")}</b></div>
      {counters.length === 0 ? <p className="counter-empty">{empty}</p> : counters.map((counter) => <div className="counter-row" key={counter.name}><span>{counter.name}</span><div className="counter-portraits">{counter.characters.map((character, index) => <Portrait key={character.id} character={character} leader={index === 0} />)}</div></div>)}
    </section>
  );
}

export default App;
