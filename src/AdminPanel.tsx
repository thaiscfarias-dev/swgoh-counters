import { useState } from "react";
import { ArrowLeft, Plus, Pencil, Trash2, Users, Shield, Swords, Search, X, LogOut } from "lucide-react";
import type { Alignment, Character, Counter, CounterCategory, GameMode, Role, Team, Ship } from "./types";
import CharacterTooltip from "./components/CharacterTooltip";
import UnitImage from "./components/UnitImage";
import { getTeamCharacters, normalizeSearch, readTeamAccessCounts, type TeamAccessCounts } from "./utils";

type Props = {
  characters: Character[];
  ships: Ship[];
  teams: Team[];
  counters: Counter[];
  onSave: (data: { characters: Character[]; teams: Team[]; counters: Counter[]; ships: Ship[] }) => void;
  onBack: () => void;
  onLogout: () => void;
};

type Tab = "characters" | "ships" | "teams" | "counters";

function SearchField({ value, onChange, placeholder, className = "member-search" }: { value: string; onChange: (value: string) => void; placeholder: string; className?: string }) {
  return <label className={className}>
    <Search size={14} />
    <input value={value} onChange={event => onChange(event.target.value)} placeholder={placeholder} />
    {value && <button type="button" className="search-clear" aria-label="Clear search" title="Clear search" onClick={() => onChange("")}><X size={14} /></button>}
  </label>;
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
        <SearchField value={search} onChange={setSearch} placeholder="Search factions..." />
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

function AdminPortrait({ name, short, image, role, alignment = "unknown", factions = [], galacticLegend = false, leader = false, className = "" }: { name: string; short: string; image?: string; role?: string; alignment?: Character["alignment"]; factions?: string[]; galacticLegend?: boolean; leader?: boolean; className?: string }) {
  const character: Character = { id: name, name, short, image, role: (role as Character["role"]) ?? "Unclassified", alignment, factions, galacticLegend };
  return <CharacterTooltip character={character} leader={leader} interactive={false} className={`admin-portrait-wrap ${className} ${leader ? "tooltip-leader" : ""}`}>
    <span className={`admin-portrait ${galacticLegend ? "legend" : alignment}`}>
      <UnitImage image={image} short={short} fallbackClassName="admin-portrait-fallback" />
    </span>
    <span className="admin-portrait-name">{name}</span>
    {role && <span className="admin-portrait-role">{role}</span>}
  </CharacterTooltip>;
}

export default function AdminPanel({ characters, ships, teams, counters, onSave, onBack, onLogout }: Props) {
  const [teamAccessCounts] = useState<TeamAccessCounts>(readTeamAccessCounts);
  const [visibleAdminCount, setVisibleAdminCount] = useState(8);
  const [tab, setTab] = useState<Tab>("characters");
  const [editingId, setEditingId] = useState("");
  const [characterForm, setCharacterForm] = useState<Character>({ id: "", name: "", short: "", alignment: "light", role: "Attacker" });
  const [factionsInput, setFactionsInput] = useState<string[]>([]);
  const [characterSearch, setCharacterSearch] = useState("");
  const [catalogCharacterSearch, setCatalogCharacterSearch] = useState("");
  const [shipSearch, setShipSearch] = useState("");
  const [catalogAlignmentFilter, setCatalogAlignmentFilter] = useState<"All" | Alignment>("All");
  const [catalogRoleFilter, setCatalogRoleFilter] = useState<"All" | Role>("All");
  const [catalogLegendFilter, setCatalogLegendFilter] = useState<"All" | "Yes" | "No">("All");
  const [catalogCapitalShipFilter, setCatalogCapitalShipFilter] = useState<"All" | "Yes" | "No">("All");
  const [catalogFactionFilter, setCatalogFactionFilter] = useState("All");
  const [teamSearch, setTeamSearch] = useState("");
  const [counterSearch, setCounterSearch] = useState("");
  const [defendingTeamSearch, setDefendingTeamSearch] = useState("");
  const [attackingTeamSearch, setAttackingTeamSearch] = useState("");
  const [factionFilter, setFactionFilter] = useState("All");
  const [teamForm, setTeamForm] = useState<Team>({ id: "", format: "5v5", characterIds: [] });
  const [counterForm, setCounterForm] = useState<Counter>({ id: "", defensiveTeamId: "", attackingTeamId: "", mode: "GAC", category: "Recommended" });
  const [shipForm, setShipForm] = useState<Ship>({ id: "", name: "", short: "", capitalShip: false, alignment: "unknown", role: "Unclassified", factions: [] });
  const [shipFactionsInput, setShipFactionsInput] = useState<string[]>([]);

  const resetForms = () => {
    setEditingId("");
    setCharacterForm({ id: "", name: "", short: "", alignment: "light", role: "Attacker" });
    setFactionsInput([]);
    setCharacterSearch("");
    setCatalogCharacterSearch("");
    setShipSearch("");
    setCatalogAlignmentFilter("All");
    setCatalogRoleFilter("All");
    setCatalogLegendFilter("All");
    setCatalogCapitalShipFilter("All");
    setCatalogFactionFilter("All");
    setTeamSearch("");
    setCounterSearch("");
    setDefendingTeamSearch("");
    setAttackingTeamSearch("");
    setFactionFilter("All");
    setTeamForm({ id: "", format: "5v5", characterIds: [] });
    setCounterForm({ id: "", defensiveTeamId: teams[0]?.id ?? "", attackingTeamId: teams[1]?.id ?? teams[0]?.id ?? "", mode: "GAC", category: "Recommended" });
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
    const format = teamForm.format;
    const rosterKey = (ids: string[]) => ids.length ? [ids[0], ...ids.slice(1).sort()].join("|") : "";
    const currentRoster = rosterKey(teamForm.characterIds);
    if (teams.some(x => x.id !== editingId && x.format === format && rosterKey(x.characterIds) === currentRoster)) {
      window.alert("This exact team composition already exists for this format.");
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
    if (counters.some(x => x.id !== editingId && x.defensiveTeamId === counterForm.defensiveTeamId && x.attackingTeamId === counterForm.attackingTeamId && x.mode === counterForm.mode)) {
      window.alert("This attacking team is already registered as a counter for this defensive team in this game mode.");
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
  const teamMembers = (team: Team) => getTeamCharacters(team, characters).map(character => character.name).join(" · ");
  const renderTeamPortraits = (team?: Team, extraClass = "") => team ? <div className={`admin-team-portraits ${extraClass}`}>{getTeamCharacters(team, characters).map((character, index) => <AdminPortrait key={character.id} name={character.name} short={character.short} image={character.image} role={character.role} alignment={character.alignment} factions={character.factions} galacticLegend={character.galacticLegend} leader={index === 0} className={index === 0 ? "leader" : ""}/>)}</div> : null;

  const factionOptions = [...new Set([...factionPresets, ...characters.flatMap(character => character.factions ?? []), ...ships.flatMap(ship => ship.factions ?? [])])].sort();
  const catalogFactionOptions = (items: Array<{ factions?: string[] }>) => [...new Set(items.flatMap(item => item.factions ?? []))].sort();
  const matchesCatalogFilters = (item: { alignment?: Alignment; role?: Role; factions?: string[] }, includeLegend = false, galacticLegend = false) => {
    const matchesAlignment = catalogAlignmentFilter === "All" || (item.alignment ?? "unknown") === catalogAlignmentFilter;
    const matchesRole = catalogRoleFilter === "All" || (item.role ?? "Unclassified") === catalogRoleFilter;
    const matchesFaction = catalogFactionFilter === "All" || (item.factions ?? []).includes(catalogFactionFilter);
    const matchesLegend = !includeLegend || catalogLegendFilter === "All" || (catalogLegendFilter === "Yes" ? galacticLegend : !galacticLegend);
    return matchesAlignment && matchesRole && matchesFaction && matchesLegend;
  };
  const filteredCatalogCharacters = characters.filter(character =>
    (!catalogCharacterSearch.trim() || normalizeSearch(character.name).includes(normalizeSearch(catalogCharacterSearch))) &&
    matchesCatalogFilters(character, true, Boolean(character.galacticLegend))
  );
  const filteredShips = ships.filter(ship =>
    (!shipSearch.trim() || normalizeSearch(ship.name).includes(normalizeSearch(shipSearch))) &&
    matchesCatalogFilters(ship) &&
    (catalogCapitalShipFilter === "All" || (catalogCapitalShipFilter === "Yes" ? ship.capitalShip : !ship.capitalShip))
  );
  const hasCharacterCatalogFilters = Boolean(catalogCharacterSearch.trim()) || catalogAlignmentFilter !== "All" || catalogRoleFilter !== "All" || catalogLegendFilter !== "All" || catalogFactionFilter !== "All";
  const hasShipCatalogFilters = Boolean(shipSearch.trim()) || catalogAlignmentFilter !== "All" || catalogRoleFilter !== "All" || catalogFactionFilter !== "All" || catalogCapitalShipFilter !== "All";
  const characterAlignmentOnlyFilter = (catalogAlignmentFilter === "light" || catalogAlignmentFilter === "dark") && !catalogCharacterSearch.trim() && catalogRoleFilter === "All" && catalogLegendFilter === "All" && catalogFactionFilter === "All";
  const shipAlignmentOnlyFilter = (catalogAlignmentFilter === "light" || catalogAlignmentFilter === "dark") && !shipSearch.trim() && catalogRoleFilter === "All" && catalogFactionFilter === "All" && catalogCapitalShipFilter === "All";
  const showAllFilteredCharacters = hasCharacterCatalogFilters && !characterAlignmentOnlyFilter;
  const showAllFilteredShips = hasShipCatalogFilters && !shipAlignmentOnlyFilter;
  const filteredTeams = teams.filter(team => !teamSearch.trim() || normalizeSearch(`${teamMembers(team)} ${team.format}`).includes(normalizeSearch(teamSearch))).map((team, index) => ({ team, index })).sort((a, b) => (teamAccessCounts[b.team.id] ?? 0) - (teamAccessCounts[a.team.id] ?? 0) || a.index - b.index).map(item => item.team);
  const filteredCounters = counters.filter(counter => !counterSearch.trim() || normalizeSearch(`${teamMembers(teams.find(team => team.id === counter.attackingTeamId) ?? { characterIds: [] } as Team)} ${teamMembers(teams.find(team => team.id === counter.defensiveTeamId) ?? { characterIds: [] } as Team)} ${counter.mode} ${counter.category}`).includes(normalizeSearch(counterSearch)));
  const filteredDefendingTeams = teams.filter(team => normalizeSearch(`${teamMembers(team)} ${team.format}`).includes(normalizeSearch(defendingTeamSearch)));
  const filteredAttackingTeams = teams.filter(team => normalizeSearch(`${teamMembers(team)} ${team.format}`).includes(normalizeSearch(attackingTeamSearch)));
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
      <div className="admin-header-actions"><button className="back-button" onClick={onBack}><ArrowLeft size={16} /> BACK TO COUNTER LOOKUP</button><button className="back-button" onClick={onLogout}><LogOut size={15} /> SIGN OUT</button></div>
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
        {tab === "ships" && <>
          <SearchField className="member-search catalog-search" value={shipSearch} onChange={value => { setShipSearch(value); setVisibleAdminCount(8); }} placeholder="Search ships by name..." />
          <div className="member-filters catalog-filters">
            <select aria-label="Filter ships by alignment" value={catalogAlignmentFilter} onChange={e => { setCatalogAlignmentFilter(e.target.value as "All" | Alignment); setVisibleAdminCount(8); }}><option value="All">All alignments</option><option value="light">Light Side</option><option value="dark">Dark Side</option><option value="neutral">Neutral</option></select>
            <select aria-label="Filter ships by role" value={catalogRoleFilter} onChange={e => { setCatalogRoleFilter(e.target.value as "All" | Role); setVisibleAdminCount(8); }}><option value="All">All roles</option>{(["Support","Tank","Attacker","Healer"] as Role[]).map(role => <option key={role} value={role}>{role}</option>)}</select>
            <select aria-label="Filter ships by capital ship" value={catalogCapitalShipFilter} onChange={e => { setCatalogCapitalShipFilter(e.target.value as "All" | "Yes" | "No"); setVisibleAdminCount(8); }}><option value="All">All ship types</option><option value="Yes">Capital Ships</option><option value="No">Fighters</option></select>
            <select aria-label="Filter ships by faction" value={catalogFactionFilter} onChange={e => { setCatalogFactionFilter(e.target.value); setVisibleAdminCount(8); }}><option value="All">All factions</option>{catalogFactionOptions(ships).map(faction => <option key={faction} value={faction}>{faction}</option>)}</select>
          </div>
        </>}
        {tab === "ships" && (showAllFilteredShips ? filteredShips : filteredShips.slice(0, visibleAdminCount)).map(item => <article className="admin-record" key={item.id}><AdminPortrait name={item.name} short={item.short} image={item.image} role={item.role} alignment={item.alignment} factions={item.factions} /><div className="admin-record-info"><small>{item.capitalShip ? "CAPITAL SHIP" : "FIGHTER"} · {(item.alignment ?? "unknown") === "light" ? "LIGHT SIDE" : (item.alignment ?? "unknown") === "dark" ? "DARK SIDE" : (item.alignment ?? "unknown").toUpperCase()} · {(item.role ?? "Unclassified").toUpperCase()}{item.factions?.length ? ` · ${item.factions.join(" · ")}` : ""}</small></div><div className="record-actions"><button onClick={() => beginEditShip(item)} aria-label="Edit ship"><Pencil size={15}/></button><button onClick={() => deleteShip(item.id)} aria-label="Delete ship"><Trash2 size={15}/></button></div></article>)}
        {tab === "characters" && <>
          <SearchField className="member-search catalog-search" value={catalogCharacterSearch} onChange={value => { setCatalogCharacterSearch(value); setVisibleAdminCount(8); }} placeholder="Search characters by name..." />
          <div className="member-filters catalog-filters">
            <select aria-label="Filter characters by alignment" value={catalogAlignmentFilter} onChange={e => { setCatalogAlignmentFilter(e.target.value as "All" | Alignment); setVisibleAdminCount(8); }}><option value="All">All alignments</option><option value="light">Light Side</option><option value="dark">Dark Side</option><option value="neutral">Neutral</option></select>
            <select aria-label="Filter characters by role" value={catalogRoleFilter} onChange={e => { setCatalogRoleFilter(e.target.value as "All" | Role); setVisibleAdminCount(8); }}><option value="All">All roles</option>{(["Support","Tank","Attacker","Healer"] as Role[]).map(role => <option key={role} value={role}>{role}</option>)}</select>
            <select aria-label="Filter characters by galactic legend" value={catalogLegendFilter} onChange={e => { setCatalogLegendFilter(e.target.value as "All" | "Yes" | "No"); setVisibleAdminCount(8); }}><option value="All">All characters</option><option value="Yes">Galactic Legends</option><option value="No">Non-GL</option></select>
            <select aria-label="Filter characters by faction" value={catalogFactionFilter} onChange={e => { setCatalogFactionFilter(e.target.value); setVisibleAdminCount(8); }}><option value="All">All factions</option>{catalogFactionOptions(characters).map(faction => <option key={faction} value={faction}>{faction}</option>)}</select>
          </div>
        </>}
        {tab === "characters" && (showAllFilteredCharacters ? filteredCatalogCharacters : filteredCatalogCharacters.slice(0, visibleAdminCount)).map(item => <article className="admin-record" key={item.id}><AdminPortrait name={item.name} short={item.short} image={item.image} role={item.role} alignment={item.alignment} factions={item.factions} galacticLegend={item.galacticLegend} /><div className="admin-record-info"><small>{item.alignment === "light" ? "LIGHT SIDE" : item.alignment === "dark" ? "DARK SIDE" : item.alignment.toUpperCase()} · {item.role.toUpperCase()}{item.galacticLegend ? " · GALACTIC LEGEND" : ""}</small></div><div className="record-actions"><button onClick={() => beginEditCharacter(item)} aria-label="Edit character"><Pencil size={15}/></button><button onClick={() => deleteCharacter(item.id)} aria-label="Delete character"><Trash2 size={15}/></button></div></article>)}
        {tab === "teams" && <SearchField className="member-search catalog-search" value={teamSearch} onChange={value => { setTeamSearch(value); setVisibleAdminCount(8); }} placeholder="Search teams by character or format..." />}
        {tab === "teams" && filteredTeams.slice(0, visibleAdminCount).map(item => <article className="admin-record admin-record-team" key={item.id}><div className="admin-record-info">{renderTeamPortraits(item)}<small>{item.format} · {item.characterIds.length} CHARACTERS</small></div><div className="record-actions"><button onClick={() => beginEditTeam(item)} aria-label="Edit team"><Pencil size={15}/></button><button onClick={() => deleteTeam(item.id)} aria-label="Delete team"><Trash2 size={15}/></button></div></article>)}
        {tab === "counters" && <SearchField className="member-search catalog-search" value={counterSearch} onChange={value => { setCounterSearch(value); setVisibleAdminCount(8); }} placeholder="Search counters by team or category..." />}
        {tab === "counters" && filteredCounters.slice(0, visibleAdminCount).map(item => { const attacking = teams.find(team => team.id === item.attackingTeamId); const defending = teams.find(team => team.id === item.defensiveTeamId); return <article className="admin-record admin-record-counter" key={item.id}><div className="admin-record-info"><div className="admin-counter-teams"><div><small>ATTACK</small>{renderTeamPortraits(attacking)}</div><span className="record-arrow">→</span><div><small>DEFENSE</small>{renderTeamPortraits(defending)}</div></div><small>{item.mode} · {item.category.toUpperCase()}</small></div><div className="record-actions"><button onClick={() => beginEditCounter(item)} aria-label="Edit counter"><Pencil size={15}/></button><button onClick={() => deleteCounter(item.id)} aria-label="Delete counter"><Trash2 size={15}/></button></div></article>; })}
        {((tab === "characters" && !characters.length) || (tab === "ships" && !ships.length) || (tab === "teams" && !teams.length) || (tab === "counters" && !counters.length)) && <p className="admin-empty">No records yet. Add the first one using the form.</p>}
        {tab === "characters" && characters.length > 0 && filteredCatalogCharacters.length === 0 && <p className="admin-empty">No characters match the current search and filters.</p>}
        {tab === "ships" && ships.length > 0 && filteredShips.length === 0 && <p className="admin-empty">No ships match the current search and filters.</p>}
        {tab === "teams" && teams.length > 0 && teamSearch.trim() && filteredTeams.length === 0 && <p className="admin-empty">No teams match this search.</p>}
        {tab === "counters" && counters.length > 0 && counterSearch.trim() && filteredCounters.length === 0 && <p className="admin-empty">No counters match this search.</p>}
      </section>
      {((tab === "characters" && !showAllFilteredCharacters && filteredCatalogCharacters.length > visibleAdminCount) || (tab === "ships" && !showAllFilteredShips && filteredShips.length > visibleAdminCount) || (tab === "teams" && filteredTeams.length > visibleAdminCount) || (tab === "counters" && filteredCounters.length > visibleAdminCount)) && <button className="filter load-more" type="button" onClick={() => setVisibleAdminCount(count => count + 8)}>LOAD MORE · {Math.min(8, (tab === "characters" ? filteredCatalogCharacters.length : tab === "ships" ? filteredShips.length : tab === "teams" ? filteredTeams.length : filteredCounters.length) - visibleAdminCount)} MORE</button>}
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
          <label>FORMAT<select value={teamForm.format} onChange={e => setTeamForm({...teamForm, format:e.target.value as Team["format"], characterIds:e.target.value === "3v3" ? teamForm.characterIds.slice(0,3) : teamForm.characterIds})}><option value="3v3">3v3</option><option value="5v5">5v5</option></select></label>
          <div className="member-picker"><span>CHARACTERS · SELECT IN LEADER-FIRST ORDER</span><p>The first selected character becomes the leader. Select 3 to 5 characters.</p>
            <div className="member-filters">
              <SearchField value={characterSearch} onChange={setCharacterSearch} placeholder="Search characters..." />
              <select aria-label="Filter characters by faction" value={factionFilter} onChange={e=>setFactionFilter(e.target.value)}><option value="All">All factions</option>{factionOptions.map(faction=><option key={faction} value={faction}>{faction}</option>)}</select>
            </div>
            <div className="member-results">{filteredCharacters.map(c=><label key={c.id} className="member-option"><input type="checkbox" checked={teamForm.characterIds.includes(c.id)} onChange={()=>toggleMember(c.id)}/><AdminPortrait name={c.name} short={c.short} image={c.image} role={c.role} alignment={c.alignment} factions={c.factions} galacticLegend={c.galacticLegend}/><span><small>{(c.factions ?? []).join(" · ") || "No faction tags"}</small></span></label>)}
            {filteredCharacters.length===0 && <p className="admin-empty">No characters match these filters. Add faction tags in the Characters tab.</p>}</div>
            <small>{teamForm.characterIds.length} / {teamForm.format === "3v3" ? "3" : "5"} selected</small></div>
          <button className="save-button" disabled={teamForm.characterIds.length < 3 || teamForm.characterIds.length > 5} onClick={saveTeam}><Plus size={16}/>{editingId ? "SAVE TEAM" : "ADD TEAM"}</button>
        </div>}
        {tab === "counters" && <div className="form-fields">
          <label>DEFENDING TEAM
            <SearchField value={defendingTeamSearch} onChange={setDefendingTeamSearch} placeholder="Search defensive team by character..." />
            <select value={counterForm.defensiveTeamId} onChange={e=>setCounterForm({...counterForm,defensiveTeamId:e.target.value})}><option value="">Select a defensive team</option>{filteredDefendingTeams.map(t=><option key={t.id} value={t.id}>{teamMembers(t)} ({t.format})</option>)}</select>
            {defendingTeamSearch && filteredDefendingTeams.length===0 && <small className="admin-empty">No defensive teams match this search.</small>}
          </label>
          <label>ATTACKING TEAM
            <SearchField value={attackingTeamSearch} onChange={setAttackingTeamSearch} placeholder="Search attacking team by character..." />
            <select value={counterForm.attackingTeamId} onChange={e=>setCounterForm({...counterForm,attackingTeamId:e.target.value})}><option value="">Select an attacking team</option>{filteredAttackingTeams.map(t=><option key={t.id} value={t.id}>{teamMembers(t)} ({t.format})</option>)}</select>
            {attackingTeamSearch && filteredAttackingTeams.length===0 && <small className="admin-empty">No attacking teams match this search.</small>}
          </label>
          <label>GAME MODE<select value={counterForm.mode} onChange={e=>setCounterForm({...counterForm,mode:e.target.value as GameMode})}><option value="GAC">Grand Arena (GAC)</option><option value="TW">Territory Wars (TW)</option></select></label>
          <label>CATEGORY<select value={counterForm.category} onChange={e=>setCounterForm({...counterForm,category:e.target.value as CounterCategory})}><option value="Recommended">Recommended</option><option value="Avoid">Avoid</option></select></label>
          <button className="save-button" disabled={!counterForm.defensiveTeamId || !counterForm.attackingTeamId || counterForm.defensiveTeamId === counterForm.attackingTeamId} onClick={saveCounter}><Plus size={16}/>{editingId ? "SAVE COUNTER" : "ADD COUNTER"}</button>
        </div>}
      </section>
    </div>
    <p className="admin-footnote">This prototype keeps changes in application memory only. Reloading the page resets the data. Fleet team and counter management will be added separately from character squads.</p>
  </main>;
}
