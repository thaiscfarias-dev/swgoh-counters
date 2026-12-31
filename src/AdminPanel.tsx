import { useState } from "react";
import { ArrowLeft, Plus, Pencil, Trash2, Users, Shield, Swords, Search } from "lucide-react";
import type { Character, Counter, CounterCategory, GameMode, Role, Team, Ship } from "./types";
import { catalogCharacters } from "./catalog";

type Props = {
  characters: Character[];
  ships: Ship[];
  teams: Team[];
  counters: Counter[];
  onSave: (data: { characters: Character[]; teams: Team[]; counters: Counter[]; ships: Ship[] }) => void;
  onBack: () => void;
};

type Tab = "characters" | "ships" | "teams" | "counters";

const TEAM_ACCESS_STORAGE_KEY = "swgoh-counter-intel-team-access-v1";
type TeamAccessCounts = Record<string, number>;

function readTeamAccessCounts(): TeamAccessCounts {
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

function FactionMultiSelect({ options, value, onChange, hint }: { options: string[]; value: string[]; onChange: (value: string[]) => void; hint: string }) {
  const [search, setSearch] = useState("");
  const filtered = options.filter(option => normalizeSearch(option).includes(normalizeSearch(search)));
  const toggle = (faction: string) => onChange(value.includes(faction) ? value.filter(item => item !== faction) : [...value, faction]);
  return <div className="faction-picker">
    <span className="faction-picker-label">FACTIONS / TAGS</span>
    <details className="faction-dropdown">
      <summary>{value.length ? `${value.length} faction${value.length === 1 ? "" : "s"} selected` : "Select factions"} <span>▾</span></summary>
      <div className="faction-dropdown-panel">
        <label className="member-search"><Search size={14}/><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search factions..."/></label>
        <div className="faction-options">
          {filtered.map(faction => <label key={faction} className="faction-option"><input type="checkbox" checked={value.includes(faction)} onChange={() => toggle(faction)}/>{faction}</label>)}
          {!filtered.length && <small>No factions match this search.</small>}
        </div>
      </div>
    </details>
    {value.length > 0 && <div className="faction-selected">{value.map(faction => <button type="button" key={faction} onClick={() => toggle(faction)} title={`Remove ${faction}`}>{faction} <span>×</span></button>)}</div>}
    <small>{hint}</small>
  </div>;
}
const makeId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
const factionPresets = ["Droid Destruction Raid", "501st", "Bad Batch", "Bounty Hunter", "Clone Trooper", "Constable", "Droid", "Empire", "Ewok", "First Order", "Galactic Republic", "Geonosian", "Gungan", "Hutt Cartel", "Imperial Remnant", "Imperial Trooper", "Inquisitorius", "ISB", "Jawa", "Jedi", "Jedi Vanguard", "Mandalorian", "Mercenary", "New Republic", "Nightsister", "Old Republic", "Phoenix", "Pirate", "Rebel", "Rebel Fighter", "Resistance", "Rogue One", "Scoundrel", "Separatist", "Sith", "Sith Empire", "Smuggler", "Spectre", "Tusken", "Unaligned Force User", "Wookiee", "Galactic Legend"];
const normalizeSearch = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");

function AdminPortrait({ name, short, image, role, alignment = "unknown", factions = [], galacticLegend = false, leader = false, className = "" }: { name: string; short: string; image?: string; role?: string; alignment?: Character["alignment"]; factions?: string[]; galacticLegend?: boolean; leader?: boolean; className?: string }) {
  const alignmentLabel = alignment === "light" ? "LIGHT SIDE" : alignment === "dark" ? "DARK SIDE" : alignment === "neutral" ? "NEUTRAL" : "UNKNOWN ALIGNMENT";
  return <div className={`admin-portrait-wrap character-tooltip-anchor ${className} ${leader ? "tooltip-leader" : ""}`} tabIndex={0} aria-label={`${name}, ${role ?? "Unclassified"}`}>
    <span className={`admin-portrait ${galacticLegend ? "legend" : alignment}`}>
      <span className="admin-portrait-fallback">{short}</span>
      {image && <img src={image} alt="" loading="lazy" onError={event => { event.currentTarget.remove(); }} />}
    </span>
    <span className="admin-portrait-name">{name}</span>
    {role && <span className="admin-portrait-role">{role}</span>}
    <div className="character-tooltip" role="tooltip">
      <div className="tooltip-main">
        <div className={`tooltip-portrait ${galacticLegend ? "legend" : alignment}`}>
          {image ? <img src={image} alt="" loading="lazy" onError={event => { event.currentTarget.remove(); }} /> : <span>{short}</span>}
        </div>
        <div className="tooltip-unit-info">
          <span className="tooltip-kicker">{leader ? "SQUAD LEADER" : "UNIT INTEL"}</span>
          <strong className="tooltip-name">{name}</strong>
          <span className="tooltip-role">{role ?? "Unclassified"}</span>
          <div className="tooltip-meta">
            <span className={`tooltip-alignment ${alignment}`}>{alignmentLabel}</span>
            {galacticLegend && <span className="tooltip-legend">GALACTIC LEGEND</span>}
          </div>
        </div>
      </div>
      {!!factions.length && <div className="tooltip-factions">{factions.map(faction => <span key={faction}>{faction}</span>)}</div>}
    </div>
  </div>;
}

export default function AdminPanel({ characters, ships, teams, counters, onSave, onBack }: Props) {
  const [teamAccessCounts] = useState<TeamAccessCounts>(readTeamAccessCounts);
  const [visibleAdminCount, setVisibleAdminCount] = useState(8);
  const [tab, setTab] = useState<Tab>("characters");
  const [editingId, setEditingId] = useState("");
  const [characterForm, setCharacterForm] = useState<Character>({ id: "", name: "", short: "", alignment: "light", role: "Attacker" });
  const [factionsInput, setFactionsInput] = useState<string[]>([]);
  const [characterSearch, setCharacterSearch] = useState("");
  const [catalogCharacterSearch, setCatalogCharacterSearch] = useState("");
  const [shipSearch, setShipSearch] = useState("");
  const [teamSearch, setTeamSearch] = useState("");
  const [counterSearch, setCounterSearch] = useState("");
  const [defendingTeamSearch, setDefendingTeamSearch] = useState("");
  const [attackingTeamSearch, setAttackingTeamSearch] = useState("");
  const [factionFilter, setFactionFilter] = useState("All");
  const [teamForm, setTeamForm] = useState<Team>({ id: "", mode: "GAC", format: "5v5", characterIds: [] });
  const [counterForm, setCounterForm] = useState<Counter>({ id: "", defensiveTeamId: "", attackingTeamId: "", category: "Recommended" });
  const [shipForm, setShipForm] = useState<Ship>({ id: "", name: "", short: "", capitalShip: false, alignment: "unknown", role: "Unclassified", factions: [] });
  const [shipFactionsInput, setShipFactionsInput] = useState<string[]>([]);

  const resetForms = () => {
    setEditingId("");
    setCharacterForm({ id: "", name: "", short: "", alignment: "light", role: "Attacker" });
    setFactionsInput([]);
    setCharacterSearch("");
    setCatalogCharacterSearch("");
    setShipSearch("");
    setTeamSearch("");
    setCounterSearch("");
    setDefendingTeamSearch("");
    setAttackingTeamSearch("");
    setFactionFilter("All");
    setTeamForm({ id: "", mode: "GAC", format: "5v5", characterIds: [] });
    setCounterForm({ id: "", defensiveTeamId: teams[0]?.id ?? "", attackingTeamId: teams[1]?.id ?? teams[0]?.id ?? "", category: "Recommended" });
    setShipForm({ id: "", name: "", short: "", capitalShip: false, alignment: "unknown", role: "Unclassified", factions: [] });
    setShipFactionsInput([]);
  };
  const beginEditCharacter = (item: Character) => { setTab("characters"); setEditingId(item.id); setCatalogCharacterSearch(item.name); setCharacterForm({ ...item }); setFactionsInput(item.factions ?? []); };
  const beginEditTeam = (item: Team) => { setTab("teams"); setEditingId(item.id); setTeamForm({ ...item, characterIds: [...item.characterIds] }); };
  const beginEditCounter = (item: Counter) => { setTab("counters"); setEditingId(item.id); setCounterForm({ ...item }); };
  const beginEditShip = (item: Ship) => { setTab("ships"); setEditingId(item.id); setShipSearch(item.name); setShipForm({ ...item, alignment: item.alignment ?? "unknown", role: item.role ?? "Unclassified" }); setShipFactionsInput(item.factions ?? []); };

  const saveCharacter = () => {
    if (!characterForm.name.trim()) return;
    const characterName = normalizeSearch(characterForm.name);
    if (characters.some(x => x.id !== editingId && normalizeSearch(x.name) === characterName)) {
      window.alert("A character with this name already exists.");
      return;
    }
    const factions = [...new Set(factionsInput)];
    const item = { ...characterForm, id: editingId || makeId("character"), short: characterForm.short.trim() || characterForm.name.trim().slice(0, 3).toUpperCase(), factions };
    onSave({ characters: editingId ? characters.map(x => x.id === editingId ? item : x) : [...characters, item], teams, counters, ships });
    resetForms();
  };
  const saveTeam = () => {
    if (teamForm.characterIds.length < 3) return;
    const format = teamForm.mode === "TW" ? "5v5" : teamForm.format;
    const rosterKey = (ids: string[]) => ids.length ? [ids[0], ...ids.slice(1).sort()].join("|") : "";
    const currentRoster = rosterKey(teamForm.characterIds);
    if (teams.some(x => x.id !== editingId && x.mode === teamForm.mode && x.format === format && rosterKey(x.characterIds) === currentRoster)) {
      window.alert("This exact team composition already exists for this game mode and format.");
      return;
    }
    const rosterId = [teamForm.characterIds[0], ...teamForm.characterIds.slice(1).sort()].join("-");
    const item = { ...teamForm, id: editingId || `team-${rosterId}`, format };
    onSave({ characters, teams: editingId ? teams.map(x => x.id === editingId ? item : x) : [...teams, item], counters, ships });
    resetForms();
  };
  const saveShip = () => {
    if (!shipForm.name.trim()) return;
    const shipName = normalizeSearch(shipForm.name);
    if (ships.some(x => x.id !== editingId && normalizeSearch(x.name) === shipName)) {
      window.alert("A ship with this name already exists.");
      return;
    }
    const factions = [...new Set(shipFactionsInput)];
    const item = { ...shipForm, id: editingId || makeId("ship"), name: shipForm.name.trim(), short: shipForm.short.trim() || shipForm.name.trim().slice(0,3).toUpperCase(), factions };
    onSave({ characters, teams, counters, ships: editingId ? ships.map(x => x.id === editingId ? item : x) : [...ships, item] });
    resetForms();
  };
  const deleteShip = (id: string) => {
    if (!window.confirm("Delete this ship from the catalog?")) return;
    onSave({ characters, teams, counters, ships: ships.filter(x => x.id !== id) });
    if (editingId === id) resetForms();
  };
  const saveCounter = () => {
    if (!counterForm.defensiveTeamId || !counterForm.attackingTeamId || counterForm.defensiveTeamId === counterForm.attackingTeamId) return;
    if (counters.some(x => x.id !== editingId && x.defensiveTeamId === counterForm.defensiveTeamId && x.attackingTeamId === counterForm.attackingTeamId)) {
      window.alert("This attacking team is already registered as a counter for this defensive team.");
      return;
    }
    const item = { ...counterForm, id: editingId || makeId("counter") };
    onSave({ characters, teams, counters: editingId ? counters.map(x => x.id === editingId ? item : x) : [...counters, item], ships });
    resetForms();
  };
  const deleteCharacter = (id: string) => {
    if (!window.confirm("Delete this character? It will also be removed from teams that use it.")) return;
    const nextTeams = teams.map(t => ({ ...t, characterIds: t.characterIds.filter(x => x !== id) })).filter(t => t.characterIds.length >= 3);
    const validTeamIds = new Set(nextTeams.map(t => t.id));
    onSave({ characters: characters.filter(x => x.id !== id), teams: nextTeams, counters: counters.filter(c => validTeamIds.has(c.defensiveTeamId) && validTeamIds.has(c.attackingTeamId)), ships });
    if (editingId === id) resetForms();
  };
  const deleteTeam = (id: string) => {
    if (!window.confirm("Delete this team and its related counters?")) return;
    onSave({ characters, teams: teams.filter(x => x.id !== id), counters: counters.filter(c => c.defensiveTeamId !== id && c.attackingTeamId !== id), ships });
    if (editingId === id) resetForms();
  };
  const deleteCounter = (id: string) => {
    onSave({ characters, teams, counters: counters.filter(x => x.id !== id), ships });
    if (editingId === id) resetForms();
  };
  const teamMembers = (team: Team) => team.characterIds.map(id => characters.find(character => character.id === id)?.name).filter((name): name is string => Boolean(name)).join(" · ");
  const characterImage = (character: Character) => character.image || catalogCharacters.find(item => normalizeSearch(item.name) === normalizeSearch(character.name))?.image;
  const renderTeamPortraits = (team?: Team, extraClass = "") => team ? <div className={`admin-team-portraits ${extraClass}`}>{team.characterIds.map((id, index) => {
    const character = characters.find(item => item.id === id);
    return character ? <AdminPortrait key={id} name={character.name} short={character.short} image={characterImage(character)} role={character.role} alignment={character.alignment} factions={character.factions} galacticLegend={character.galacticLegend} leader={index === 0} className={index === 0 ? "leader" : ""}/> : null;
  })}</div> : null;

  const factionOptions = [...new Set([...factionPresets, ...characters.flatMap(character => character.factions ?? []), ...ships.flatMap(ship => ship.factions ?? [])])].sort();
  const filteredCatalogCharacters = characters.filter(character => !catalogCharacterSearch.trim() || normalizeSearch(character.name).includes(normalizeSearch(catalogCharacterSearch)));
  const filteredShips = ships.filter(ship => !shipSearch.trim() || normalizeSearch(ship.name).includes(normalizeSearch(shipSearch)));
  const filteredTeams = teams.filter(team => !teamSearch.trim() || normalizeSearch(`${teamMembers(team)} ${team.mode} ${team.format}`).includes(normalizeSearch(teamSearch))).map((team, index) => ({ team, index })).sort((a, b) => (teamAccessCounts[b.team.id] ?? 0) - (teamAccessCounts[a.team.id] ?? 0) || a.index - b.index).map(item => item.team);
  const filteredCounters = counters.filter(counter => !counterSearch.trim() || normalizeSearch(`${teamMembers(teams.find(team => team.id === counter.attackingTeamId) ?? { characterIds: [] } as Team)} ${teamMembers(teams.find(team => team.id === counter.defensiveTeamId) ?? { characterIds: [] } as Team)} ${counter.category}`).includes(normalizeSearch(counterSearch)));
  const filteredDefendingTeams = teams.filter(team => normalizeSearch(`${teamMembers(team)} ${team.mode} ${team.format}`).includes(normalizeSearch(defendingTeamSearch)));
  const filteredAttackingTeams = teams.filter(team => normalizeSearch(`${teamMembers(team)} ${team.mode} ${team.format}`).includes(normalizeSearch(attackingTeamSearch)));
  const filteredCharacters = characters.filter(character => {
    const search = normalizeSearch(characterSearch);
    const matchesSearch = !search || normalizeSearch(character.name).includes(search);
    const matchesFaction = factionFilter === "All" || (character.factions ?? []).includes(factionFilter);
    return (matchesSearch && matchesFaction) || teamForm.characterIds.includes(character.id);
  });
  const toggleMember = (id: string) => setTeamForm(current => {
    if (current.characterIds.includes(id)) return { ...current, characterIds: current.characterIds.filter(x => x !== id) };
    const limit = current.format === "3v3" ? 3 : 5;
    if (current.characterIds.length >= limit) return current;
    return { ...current, characterIds: [...current.characterIds, id] };
  });

  return <main className="admin-shell">
    <header className="admin-header">
      <button className="back-button" onClick={onBack}><ArrowLeft size={16} /> BACK TO COUNTER LOOKUP</button>
      <div className="admin-title"><span className="eyebrow">COUNTER INTEL / CONTROL ROOM</span><h1>Admin <em>panel.</em></h1><p>Manage the character database, squads and counter recommendations.</p></div>
      <div className="admin-warning">LOCAL PREVIEW · CHANGES ARE NOT SAVED TO A SERVER</div>
    </header>
    <div className="admin-stats">
      <div><Users size={17}/><strong>{characters.length}</strong><span>CHARACTERS</span></div>
      <div><Swords size={17}/><strong>{ships.length}</strong><span>SHIPS</span></div>
      <div><Shield size={17}/><strong>{teams.length}</strong><span>TEAMS</span></div>
      <div><Swords size={17}/><strong>{counters.length}</strong><span>COUNTERS</span></div>
    </div>
    <nav className="admin-tabs">
      {(["characters", "ships", "teams", "counters"] as Tab[]).map(item => <button key={item} className={tab === item ? "active" : ""} onClick={() => { setTab(item); resetForms(); }}>{item.toUpperCase()}</button>)}
    </nav>
    <div className="admin-content">
      <div className="admin-list-column">
      <section className="admin-list">
        <div className="admin-list-heading"><div><span className="eyebrow">DATABASE</span><h2>{tab}</h2></div><span>{tab === "characters" ? characters.length : tab === "ships" ? ships.length : tab === "teams" ? teams.length : counters.length} RECORDS</span></div>
        {tab === "ships" && <label className="member-search catalog-search"><Search size={14}/><input value={shipSearch} onChange={e => { setShipSearch(e.target.value); setVisibleAdminCount(8); }} placeholder="Search ships by name..."/></label>}
        {tab === "ships" && filteredShips.slice(0, visibleAdminCount).map(item => <article className="admin-record" key={item.id}><AdminPortrait name={item.name} short={item.short} image={item.image} role={item.role} alignment={item.alignment} factions={item.factions} /><div className="admin-record-info"><small>{item.capitalShip ? "CAPITAL SHIP" : "FIGHTER"} · {(item.alignment ?? "unknown") === "light" ? "LIGHT SIDE" : (item.alignment ?? "unknown") === "dark" ? "DARK SIDE" : (item.alignment ?? "unknown").toUpperCase()} · {(item.role ?? "Unclassified").toUpperCase()}{item.factions?.length ? ` · ${item.factions.join(" · ")}` : ""}</small></div><div className="record-actions"><button onClick={() => beginEditShip(item)} aria-label="Edit ship"><Pencil size={15}/></button><button onClick={() => deleteShip(item.id)} aria-label="Delete ship"><Trash2 size={15}/></button></div></article>)}
        {tab === "characters" && <label className="member-search catalog-search"><Search size={14}/><input value={catalogCharacterSearch} onChange={e => { setCatalogCharacterSearch(e.target.value); setVisibleAdminCount(8); }} placeholder="Search characters by name..."/></label>}
        {tab === "characters" && filteredCatalogCharacters.slice(0, visibleAdminCount).map(item => <article className="admin-record" key={item.id}><AdminPortrait name={item.name} short={item.short} image={characterImage(item)} role={item.role} alignment={item.alignment} factions={item.factions} galacticLegend={item.galacticLegend} /><div className="admin-record-info"><small>{item.alignment === "light" ? "LIGHT SIDE" : item.alignment === "dark" ? "DARK SIDE" : item.alignment.toUpperCase()} · {item.role.toUpperCase()}{item.galacticLegend ? " · GALACTIC LEGEND" : ""}</small></div><div className="record-actions"><button onClick={() => beginEditCharacter(item)} aria-label="Edit character"><Pencil size={15}/></button><button onClick={() => deleteCharacter(item.id)} aria-label="Delete character"><Trash2 size={15}/></button></div></article>)}
        {tab === "teams" && <label className="member-search catalog-search"><Search size={14}/><input value={teamSearch} onChange={e => { setTeamSearch(e.target.value); setVisibleAdminCount(8); }} placeholder="Search teams by character, mode or format..."/></label>}
        {tab === "teams" && filteredTeams.slice(0, visibleAdminCount).map(item => <article className="admin-record admin-record-team" key={item.id}><div className="admin-record-info">{renderTeamPortraits(item)}<small>{item.mode} · {item.format} · {item.characterIds.length} CHARACTERS</small></div><div className="record-actions"><button onClick={() => beginEditTeam(item)} aria-label="Edit team"><Pencil size={15}/></button><button onClick={() => deleteTeam(item.id)} aria-label="Delete team"><Trash2 size={15}/></button></div></article>)}
        {tab === "counters" && <label className="member-search catalog-search"><Search size={14}/><input value={counterSearch} onChange={e => { setCounterSearch(e.target.value); setVisibleAdminCount(8); }} placeholder="Search counters by team or category..."/></label>}
        {tab === "counters" && filteredCounters.slice(0, visibleAdminCount).map(item => { const attacking = teams.find(team => team.id === item.attackingTeamId); const defending = teams.find(team => team.id === item.defensiveTeamId); return <article className="admin-record admin-record-counter" key={item.id}><div className="admin-record-info"><div className="admin-counter-teams"><div><small>ATTACK</small>{renderTeamPortraits(attacking)}</div><span className="record-arrow">→</span><div><small>DEFENSE</small>{renderTeamPortraits(defending)}</div></div><small>{item.category.toUpperCase()}</small></div><div className="record-actions"><button onClick={() => beginEditCounter(item)} aria-label="Edit counter"><Pencil size={15}/></button><button onClick={() => deleteCounter(item.id)} aria-label="Delete counter"><Trash2 size={15}/></button></div></article>; })}
        {((tab === "characters" && !characters.length) || (tab === "ships" && !ships.length) || (tab === "teams" && !teams.length) || (tab === "counters" && !counters.length)) && <p className="admin-empty">No records yet. Add the first one using the form.</p>}
        {tab === "characters" && characters.length > 0 && catalogCharacterSearch.trim() && filteredCatalogCharacters.length === 0 && <p className="admin-empty">No characters match this search.</p>}
        {tab === "ships" && ships.length > 0 && shipSearch.trim() && filteredShips.length === 0 && <p className="admin-empty">No ships match this search.</p>}
        {tab === "teams" && teams.length > 0 && teamSearch.trim() && filteredTeams.length === 0 && <p className="admin-empty">No teams match this search.</p>}
        {tab === "counters" && counters.length > 0 && counterSearch.trim() && filteredCounters.length === 0 && <p className="admin-empty">No counters match this search.</p>}
      </section>
      {((tab === "characters" && filteredCatalogCharacters.length > visibleAdminCount) || (tab === "ships" && filteredShips.length > visibleAdminCount) || (tab === "teams" && filteredTeams.length > visibleAdminCount) || (tab === "counters" && filteredCounters.length > visibleAdminCount)) && <button className="filter load-more" type="button" onClick={() => setVisibleAdminCount(count => count + 8)}>LOAD MORE · {Math.min(8, (tab === "characters" ? filteredCatalogCharacters.length : tab === "ships" ? filteredShips.length : tab === "teams" ? filteredTeams.length : filteredCounters.length) - visibleAdminCount)} MORE</button>}
      </div>
      <section className="admin-form">
        <div className="admin-list-heading"><div><span className="eyebrow">{editingId ? "UPDATE RECORD" : "NEW RECORD"}</span><h2>{editingId ? "Edit" : "Add"} {tab.slice(0, -1)}</h2></div>{editingId && <button className="text-button" onClick={resetForms}>CANCEL EDIT</button>}</div>
        {tab === "ships" && <div className="form-fields">
          <label>SHIP NAME<input value={shipForm.name} onChange={e => setShipForm({...shipForm, name:e.target.value})} placeholder="e.g. Hound's Tooth"/></label>
          <label>THUMBNAIL LABEL<input maxLength={4} value={shipForm.short} onChange={e => setShipForm({...shipForm, short:e.target.value.toUpperCase()})} placeholder="e.g. HT"/></label>
          <label>ALIGNMENT<select value={shipForm.alignment ?? "unknown"} onChange={e => setShipForm({...shipForm, alignment:e.target.value as Ship["alignment"]})}><option value="light">Light Side</option><option value="dark">Dark Side</option><option value="neutral">Neutral</option><option value="unknown">Unclassified</option></select></label>
          <label>ROLE<select value={shipForm.role ?? "Unclassified"} onChange={e => setShipForm({...shipForm, role:e.target.value as Role})}>{(["Support","Tank","Attacker","Healer","Unclassified"] as Role[]).map(x=><option key={x}>{x}</option>)}</select></label>
          <FactionMultiSelect options={factionOptions} value={shipFactionsInput} onChange={setShipFactionsInput} hint="Search and select one or more factions."/>
          <label className="check-field"><input type="checkbox" checked={shipForm.capitalShip} onChange={e => setShipForm({...shipForm, capitalShip:e.target.checked})}/> CAPITAL SHIP</label>
          <button className="save-button" onClick={saveShip}><Plus size={16}/>{editingId ? "SAVE SHIP" : "ADD SHIP"}</button>
        </div>}
        {tab === "characters" && <div className="form-fields">
          <label>CHARACTER NAME<input value={characterForm.name} onChange={e => setCharacterForm({...characterForm, name:e.target.value})} placeholder="e.g. Ahsoka Tano"/></label>
          <label>THUMBNAIL LABEL<input maxLength={4} value={characterForm.short} onChange={e => setCharacterForm({...characterForm, short:e.target.value.toUpperCase()})} placeholder="e.g. AT"/></label>
          <label>ALIGNMENT<select value={characterForm.alignment} onChange={e => setCharacterForm({...characterForm, alignment:e.target.value as Character["alignment"]})}><option value="light">Light Side</option><option value="dark">Dark Side</option><option value="neutral">Neutral</option><option value="unknown">Unclassified</option></select></label>
          <label>ROLE<select value={characterForm.role} onChange={e => setCharacterForm({...characterForm, role:e.target.value as Role})}>{(["Support","Tank","Attacker","Healer","Unclassified"] as Role[]).map(x=><option key={x}>{x}</option>)}</select></label>
          <FactionMultiSelect options={factionOptions} value={factionsInput} onChange={setFactionsInput} hint="These tags power the team character filters."/>
          <label className="check-field"><input type="checkbox" checked={!!characterForm.galacticLegend} onChange={e => setCharacterForm({...characterForm, galacticLegend:e.target.checked})}/> GALACTIC LEGEND</label>
          <button className="save-button" onClick={saveCharacter}><Plus size={16}/>{editingId ? "SAVE CHARACTER" : "ADD CHARACTER"}</button>
        </div>}
        {tab === "teams" && <div className="form-fields">
          <label>GAME MODE<select value={teamForm.mode} onChange={e => setTeamForm({...teamForm, mode:e.target.value as GameMode, format:e.target.value === "TW" ? "5v5" : teamForm.format})}><option value="GAC">Grand Arena (GAC)</option><option value="TW">Territory Wars (TW)</option></select></label>
          {teamForm.mode === "GAC" && <label>FORMAT<select value={teamForm.format} onChange={e => setTeamForm({...teamForm, format:e.target.value as Team["format"], characterIds:e.target.value === "3v3" ? teamForm.characterIds.slice(0,3) : teamForm.characterIds})}><option value="3v3">3v3</option><option value="5v5">5v5</option></select></label>}
          <div className="member-picker"><span>CHARACTERS · SELECT IN LEADER-FIRST ORDER</span><p>The first selected character becomes the leader. Select 3 to 5 characters.</p>
            <div className="member-filters">
              <label className="member-search"><Search size={14}/><input value={characterSearch} onChange={e=>setCharacterSearch(e.target.value)} placeholder="Search characters..."/></label>
              <select aria-label="Filter characters by faction" value={factionFilter} onChange={e=>setFactionFilter(e.target.value)}><option value="All">All factions</option>{factionOptions.map(faction=><option key={faction} value={faction}>{faction}</option>)}</select>
            </div>
            <div className="member-results">{filteredCharacters.map(c=><label key={c.id} className="member-option"><input type="checkbox" checked={teamForm.characterIds.includes(c.id)} onChange={()=>toggleMember(c.id)}/><AdminPortrait name={c.name} short={c.short} image={characterImage(c)} role={c.role} alignment={c.alignment} factions={c.factions} galacticLegend={c.galacticLegend}/><span><small>{(c.factions ?? []).join(" · ") || "No faction tags"}</small></span></label>)}
            {filteredCharacters.length===0 && <p className="admin-empty">No characters match these filters. Add faction tags in the Characters tab.</p>}</div>
            <small>{teamForm.characterIds.length} / {teamForm.format === "3v3" ? "3" : "5"} selected</small></div>
          <button className="save-button" disabled={teamForm.characterIds.length < 3 || teamForm.characterIds.length > 5} onClick={saveTeam}><Plus size={16}/>{editingId ? "SAVE TEAM" : "ADD TEAM"}</button>
        </div>}
        {tab === "counters" && <div className="form-fields">
          <label>DEFENDING TEAM
            <div className="member-search"><Search size={14}/><input value={defendingTeamSearch} onChange={e=>setDefendingTeamSearch(e.target.value)} placeholder="Search defensive team by character..."/></div>
            <select value={counterForm.defensiveTeamId} onChange={e=>setCounterForm({...counterForm,defensiveTeamId:e.target.value})}><option value="">Select a defensive team</option>{filteredDefendingTeams.map(t=><option key={t.id} value={t.id}>{teamMembers(t)} ({t.mode} {t.format})</option>)}</select>
            {defendingTeamSearch && filteredDefendingTeams.length===0 && <small className="admin-empty">No defensive teams match this search.</small>}
          </label>
          <label>ATTACKING TEAM
            <div className="member-search"><Search size={14}/><input value={attackingTeamSearch} onChange={e=>setAttackingTeamSearch(e.target.value)} placeholder="Search attacking team by character..."/></div>
            <select value={counterForm.attackingTeamId} onChange={e=>setCounterForm({...counterForm,attackingTeamId:e.target.value})}><option value="">Select an attacking team</option>{filteredAttackingTeams.map(t=><option key={t.id} value={t.id}>{teamMembers(t)} ({t.mode} {t.format})</option>)}</select>
            {attackingTeamSearch && filteredAttackingTeams.length===0 && <small className="admin-empty">No attacking teams match this search.</small>}
          </label>
          <label>CATEGORY<select value={counterForm.category} onChange={e=>setCounterForm({...counterForm,category:e.target.value as CounterCategory})}><option value="Recommended">Recommended</option><option value="Avoid">Avoid</option></select></label>
          <button className="save-button" disabled={!counterForm.defensiveTeamId || !counterForm.attackingTeamId || counterForm.defensiveTeamId === counterForm.attackingTeamId} onClick={saveCounter}><Plus size={16}/>{editingId ? "SAVE COUNTER" : "ADD COUNTER"}</button>
        </div>}
      </section>
    </div>
    <p className="admin-footnote">This prototype keeps changes in application memory only. Reloading the page resets the data. Fleet team and counter management will be added separately from character squads.</p>
  </main>;
}
