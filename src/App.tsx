import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Search, Shield, Crosshair, Database, SlidersHorizontal, Swords, X } from "lucide-react";
import { getCatalog, getTeams, getCounters } from "./api";
import type { Character, Counter, Team, Ship } from "./types";
import AdminPanel from "./AdminPanel";
import AdminLogin from "./AdminLogin";
import { initializeAuth, signOut, type AdminSession } from "./auth/cognito";
import CharacterTooltip from "./components/CharacterTooltip";
import UnitImage from "./components/UnitImage";
import { getTeamCharacters, normalizeSearch, readTeamAccessCounts, TEAM_ACCESS_STORAGE_KEY, type TeamAccessCounts } from "./utils";

function Portrait({ character, leader = false }: { character: Character; leader?: boolean }) {
  const border = character.galacticLegend ? "legend" : character.alignment;
  const image = character.image;
  return <CharacterTooltip character={character} leader={leader}>
    <div className={`portrait ${border} ${leader ? "leader" : ""}`}>
      <UnitImage image={image} short={character.short} />
    </div>
    {leader && <span className="leader-tag">L</span>}
    <span className="portrait-name">{character.name}</span>
    <span className="portrait-role">{character.role ?? "Unclassified"}</span>
  </CharacterTooltip>;
}
function TeamStrip({ team, characters }: { team: Team; characters: Character[] }) {
  return <div className="team-strip">{getTeamCharacters(team, characters).map((character, index) => <Portrait key={character.id} character={character} leader={index === 0}/>)}</div>;
}

function App() {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [counters, setCounters] = useState<Counter[]>([]);
  const [ships, setShips] = useState<Ship[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState("");
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminSession, setAdminSession] = useState<AdminSession | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState("");
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<"All" | "GAC" | "TW">("All");
  const [format, setFormat] = useState<"All" | "3v3" | "5v5">("All");
  const [selectedTeamId, setSelectedTeamId] = useState("");
  const [visibleCount, setVisibleCount] = useState(8);
  const [teamAccessCounts, setTeamAccessCounts] = useState<TeamAccessCounts>(readTeamAccessCounts);
  const teamsById = useMemo(() => Object.fromEntries(teams.map(team => [team.id, team])), [teams]);

  useEffect(() => {
    let active = true;
    initializeAuth()
      .then(session => {
        if (!active) return;
        setAdminSession(session);
        setAdminOpen(Boolean(session?.groups.includes("Admins")));
        setAuthReady(true);
      })
      .catch(error => {
        if (!active) return;
        setAuthError(error instanceof Error ? error.message : "Unable to complete Cognito authentication.");
        setAdminSession(null);
        setAuthReady(true);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;

    Promise.all([getCatalog(), getTeams(), getCounters()])
      .then(([catalog, teamData, counterData]) => {
        if (!active) return;
        setCharacters(catalog.characters);
        setShips(catalog.ships);
        setTeams(teamData.teams);
        setCounters(counterData.counters);
        setSelectedTeamId(teamData.teams[0]?.id ?? "");
        setDataError("");
      })
      .catch(error => {
        if (!active) return;
        setDataError(error instanceof Error ? error.message : "Unable to load database data.");
      })
      .finally(() => {
        if (active) setDataLoading(false);
      });

    return () => { active = false; };
  }, []);

  const results = useMemo(() => teams.filter(team => {
    const normalizedQuery = normalizeSearch(query);
    const matchesName = getTeamCharacters(team, characters).some(character => normalizeSearch(character.name).includes(normalizedQuery));
    return matchesName && (mode === "All" || counters.some(counter => counter.defensiveTeamId === team.id && counter.mode === mode)) && (format === "All" || team.format === format);
  }), [teams, characters, counters, query, mode, format]);
  const popularResults = useMemo(() => results
    .map((team, index) => ({ team, index }))
    .sort((a, b) => (teamAccessCounts[b.team.id] ?? 0) - (teamAccessCounts[a.team.id] ?? 0) || a.index - b.index)
    .map(item => item.team), [results, teamAccessCounts]);
  const visibleResults = popularResults.slice(0, visibleCount);
  const recordTeamAccess = (teamId: string) => {
    const updated = { ...teamAccessCounts, [teamId]: (teamAccessCounts[teamId] ?? 0) + 1 };
    setTeamAccessCounts(updated);
    try {
      window.localStorage.setItem(TEAM_ACCESS_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Keep the in-memory count even when browser storage is unavailable.
    }
  };
  const selectedTeam = results.find(team => team.id === selectedTeamId) ?? results[0];
  const selectedCounters = selectedTeam ? counters.filter(counter => counter.defensiveTeamId === selectedTeam.id && (mode === "All" || counter.mode === mode)) : [];
  const recommendedCounters = selectedCounters.filter(counter => counter.category === "Recommended");
  const avoidedCounters = selectedCounters.filter(counter => counter.category === "Avoid");

  if (adminOpen) {
    if (!authReady) return <AdminLogin onBack={() => setAdminOpen(false)} loading />;
    if (!adminSession || !adminSession.groups.includes("Admins")) {
      const accessError = adminSession
        ? "Your account is signed in, but it is not a member of the Cognito Admins group."
        : authError;
      return <AdminLogin
        onBack={() => setAdminOpen(false)}
        error={accessError}
        authenticated={Boolean(adminSession)}
        onSignOut={() => { void signOut(); setAdminSession(null); }}
      />;
    }
    return <AdminPanel characters={characters} ships={ships} teams={teams} counters={counters} onBack={() => setAdminOpen(false)} onLogout={() => { void signOut(); setAdminSession(null); setAdminOpen(false); }} onSave={data => { setCharacters(data.characters); setTeams(data.teams); setCounters(data.counters); setShips(data.ships); }}/>;
  }

  return <main className="app-shell">
    <header className="topbar">
      <a className="brand" href="/" aria-label="SWGOH Counter Intel home"><span className="brand-mark"><Swords size={22}/></span><span><strong>COUNTER INTEL</strong><small>STAR WARS: GALAXY OF HEROES</small></span></a>
      <div className="topbar-right"><span className="status-dot"/> DATABASE PREVIEW <span className="topbar-divider"/><button className="admin-link" type="button" onClick={()=>setAdminOpen(true)}>ADMIN <span>↗</span></button></div>
    </header>
    <section className="hero">
      <div className="hero-kicker"><span/> TACTICAL DATABASE <span className="hero-line"/></div>
      <h1>Find your next<br/><em>winning counter.</em></h1>
      <p>Search a character. Explore registered squads. Plan your next battle.</p>
      <div className="search-panel"><Search size={20}/><input aria-label="Search characters" value={query} onChange={event=>{setQuery(event.target.value);setSelectedTeamId("");setVisibleCount(8);}} placeholder="Search a character, e.g. Padmé..."/>{query && <button className="clear-search" type="button" onClick={()=>{setQuery("");setVisibleCount(8);}} aria-label="Clear search"><X size={16}/></button>}<kbd>SEARCH</kbd></div>
      {dataLoading && <p className="demo-note" role="status">Loading database...</p>}
      {dataError && <p className="demo-note" role="alert">Database unavailable: {dataError}</p>}
      <div className="search-hint">TRY: <button type="button" onClick={()=>{setQuery("Padme");setVisibleCount(8);setSelectedTeamId("");}}>PADMÉ</button><button type="button" onClick={()=>{setQuery("Rey");setVisibleCount(8);setSelectedTeamId("");}}>REY</button><button type="button" onClick={()=>{setQuery("General Kenobi");setVisibleCount(8);setSelectedTeamId("");}}>GENERAL KENOBI</button></div>
    </section>
    <section className="workspace">
      <div className="section-heading"><div><span className="eyebrow">01 / SQUAD SEARCH</span><h2>Registered squads</h2></div><span className="result-count">{results.length} SQUADS FOUND</span></div>
      <div className="filters"><div className="filter-label"><SlidersHorizontal size={15}/> FILTERS</div><div className="filter-group"><span>GAME MODE</span>{(["All","GAC","TW"] as const).map(item=><button key={item} className={mode===item?"filter active":"filter"} onClick={()=>{setMode(item);setVisibleCount(8);}}>{item==="All"?"ALL MODES":item}</button>)}</div><div className="filter-group"><span>FORMAT</span>{(["All","3v3","5v5"] as const).map(item=><button key={item} className={format===item?"filter active":"filter"} onClick={()=>{setFormat(item);setVisibleCount(8);}}>{item==="All"?"ALL":item}</button>)}</div></div>
      <div className="content-grid">
        <section className="squad-list">{results.length===0?<div className="empty-state"><Search size={28}/><strong>No squads found</strong><span>Try another character name or remove a filter.</span></div>:<>{visibleResults.map(team=><button key={team.id} className={`squad-card ${selectedTeam?.id===team.id?"selected":""}`} onClick={()=>{setSelectedTeamId(team.id);recordTeamAccess(team.id);}}><div className="squad-card-top"><span className="mode-tag">{team.format}</span></div><TeamStrip team={team} characters={characters}/></button>)}{visibleCount<results.length&&<button className="filter load-more" type="button" onClick={()=>setVisibleCount(count=>count+8)}>LOAD MORE · {Math.min(8,results.length-visibleCount)} MORE OF {results.length-visibleCount} SQUADS</button>}</>}</section>
        <aside className="counter-panel">{selectedTeam?<><div className="panel-top"><div><span className="eyebrow">02 / COUNTER INTELLIGENCE</span><h3>Counter options</h3></div><span className="selected-mode">{mode === "All" ? "ALL MODES" : mode} · {selectedTeam.format}</span></div><div className="selected-squad"><span className="mini-label">SELECTED DEFENDING SQUAD</span><TeamStrip team={selectedTeam} characters={characters}/></div><CounterSection title="Recommended" subtitle="SUGGESTED MATCHUPS" icon={<Shield size={16}/>} counterRecords={recommendedCounters} teamsById={teamsById} characters={characters}/><CounterSection title="Avoid" subtitle="UNFAVOURABLE MATCHUPS" icon={<Crosshair size={16}/>} counterRecords={avoidedCounters} teamsById={teamsById} characters={characters}/><p className="demo-note">Preview data only. Matchup classifications are manually curated and are not guarantees of victory.</p></>:<div className="empty-state panel-empty"><Database size={28}/><strong>Select a squad</strong><span>Choose a registered squad to inspect its counter options.</span></div>}</aside>
      </div>
    </section>
    <footer><span>COUNTER INTEL <b>/</b> SWGOH</span><span>UNOFFICIAL FAN PROJECT · NOT AFFILIATED WITH EA OR LUCASFILM</span></footer>
  </main>;
}
function CounterSection({ title, subtitle, icon, counterRecords, teamsById, characters }: { title: string; subtitle: string; icon: ReactNode; counterRecords: Counter[]; teamsById: Record<string, Team>; characters: Character[] }) {
  return <section className="counter-section"><div className="counter-heading"><div className="counter-icon">{icon}</div><div><h4>{title}</h4><span>{subtitle}</span></div><b>{counterRecords.length.toString().padStart(2,"0")}</b></div>{counterRecords.length===0?<p className="counter-empty">No {title.toLowerCase()} matchups have been registered for this squad yet.</p>:counterRecords.map(counter=>{const attackingTeam=teamsById[counter.attackingTeamId];return attackingTeam?<div className="counter-row" key={counter.id}>{counter.mode && <span className="mode-tag">{counter.mode}</span>}<div className="counter-portraits"><TeamStrip team={attackingTeam} characters={characters}/></div></div>:null;})}</section>;
}
export default App;
