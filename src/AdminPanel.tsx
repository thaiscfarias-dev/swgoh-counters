import { useState } from "react";
import { ArrowLeft, Plus, Pencil, Trash2, Users, Shield, Swords } from "lucide-react";
import type { Character, Counter, GameMode, Role, Team } from "./types";

type Props = {
  characters: Character[];
  teams: Team[];
  counters: Counter[];
  onSave: (data: { characters: Character[]; teams: Team[]; counters: Counter[] }) => void;
  onBack: () => void;
};

type Tab = "characters" | "teams" | "counters";
const makeId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export default function AdminPanel({ characters, teams, counters, onSave, onBack }: Props) {
  const [tab, setTab] = useState<Tab>("characters");
  const [editingId, setEditingId] = useState("");
  const [characterForm, setCharacterForm] = useState<Character>({ id: "", name: "", short: "", alignment: "light", role: "Attacker" });
  const [teamForm, setTeamForm] = useState<Team>({ id: "", name: "", mode: "GAC", format: "5v5", characterIds: [] });
  const [counterForm, setCounterForm] = useState<Counter>({ id: "", defensiveTeamId: "", attackingTeamId: "", category: "Recommended" });

  const resetForms = () => {
    setEditingId("");
    setCharacterForm({ id: "", name: "", short: "", alignment: "light", role: "Attacker" });
    setTeamForm({ id: "", name: "", mode: "GAC", format: "5v5", characterIds: [] });
    setCounterForm({ id: "", defensiveTeamId: teams[0]?.id ?? "", attackingTeamId: teams[1]?.id ?? teams[0]?.id ?? "", category: "Recommended" });
  };
  const beginEditCharacter = (item: Character) => { setTab("characters"); setEditingId(item.id); setCharacterForm({ ...item }); };
  const beginEditTeam = (item: Team) => { setTab("teams"); setEditingId(item.id); setTeamForm({ ...item, characterIds: [...item.characterIds] }); };
  const beginEditCounter = (item: Counter) => { setTab("counters"); setEditingId(item.id); setCounterForm({ ...item }); };

  const saveCharacter = () => {
    if (!characterForm.name.trim()) return;
    const item = { ...characterForm, id: editingId || makeId("character"), short: characterForm.short.trim() || characterForm.name.trim().slice(0, 3).toUpperCase() };
    onSave({ characters: editingId ? characters.map(x => x.id === editingId ? item : x) : [...characters, item], teams, counters });
    resetForms();
  };
  const saveTeam = () => {
    if (!teamForm.name.trim() || teamForm.characterIds.length < 3) return;
    const item = { ...teamForm, id: editingId || makeId("team"), format: teamForm.mode === "TW" ? "5v5" : teamForm.format };
    onSave({ characters, teams: editingId ? teams.map(x => x.id === editingId ? item : x) : [...teams, item], counters });
    resetForms();
  };
  const saveCounter = () => {
    if (!counterForm.defensiveTeamId || !counterForm.attackingTeamId || counterForm.defensiveTeamId === counterForm.attackingTeamId) return;
    const item = { ...counterForm, id: editingId || makeId("counter") };
    onSave({ characters, teams, counters: editingId ? counters.map(x => x.id === editingId ? item : x) : [...counters, item] });
    resetForms();
  };
  const deleteCharacter = (id: string) => {
    if (!window.confirm("Delete this character? It will also be removed from teams that use it.")) return;
    const nextTeams = teams.map(t => ({ ...t, characterIds: t.characterIds.filter(x => x !== id) })).filter(t => t.characterIds.length >= 3);
    const validTeamIds = new Set(nextTeams.map(t => t.id));
    onSave({ characters: characters.filter(x => x.id !== id), teams: nextTeams, counters: counters.filter(c => validTeamIds.has(c.defensiveTeamId) && validTeamIds.has(c.attackingTeamId)) });
    if (editingId === id) resetForms();
  };
  const deleteTeam = (id: string) => {
    if (!window.confirm("Delete this team and its related counters?")) return;
    onSave({ characters, teams: teams.filter(x => x.id !== id), counters: counters.filter(c => c.defensiveTeamId !== id && c.attackingTeamId !== id) });
    if (editingId === id) resetForms();
  };
  const deleteCounter = (id: string) => {
    onSave({ characters, teams, counters: counters.filter(x => x.id !== id) });
    if (editingId === id) resetForms();
  };
  const teamName = (id: string) => teams.find(x => x.id === id)?.name ?? "Unknown team";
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
      <div><Shield size={17}/><strong>{teams.length}</strong><span>TEAMS</span></div>
      <div><Swords size={17}/><strong>{counters.length}</strong><span>COUNTERS</span></div>
    </div>
    <nav className="admin-tabs">
      {(["characters", "teams", "counters"] as Tab[]).map(item => <button key={item} className={tab === item ? "active" : ""} onClick={() => { setTab(item); resetForms(); }}>{item.toUpperCase()}</button>)}
    </nav>
    <div className="admin-content">
      <section className="admin-list">
        <div className="admin-list-heading"><div><span className="eyebrow">DATABASE</span><h2>{tab}</h2></div><span>{tab === "characters" ? characters.length : tab === "teams" ? teams.length : counters.length} RECORDS</span></div>
        {tab === "characters" && characters.map(item => <article className="admin-record" key={item.id}><div><strong>{item.name}</strong><small>{item.alignment.toUpperCase()} · {item.role}{item.galacticLegend ? " · GALACTIC LEGEND" : ""}</small></div><div className="record-actions"><button onClick={() => beginEditCharacter(item)} aria-label="Edit character"><Pencil size={15}/></button><button onClick={() => deleteCharacter(item.id)} aria-label="Delete character"><Trash2 size={15}/></button></div></article>)}
        {tab === "teams" && teams.map(item => <article className="admin-record" key={item.id}><div><strong>{item.name}</strong><small>{item.mode} · {item.format} · {item.characterIds.length} CHARACTERS</small></div><div className="record-actions"><button onClick={() => beginEditTeam(item)} aria-label="Edit team"><Pencil size={15}/></button><button onClick={() => deleteTeam(item.id)} aria-label="Delete team"><Trash2 size={15}/></button></div></article>)}
        {tab === "counters" && counters.map(item => <article className="admin-record" key={item.id}><div><strong>{teamName(item.attackingTeamId)} <span className="record-arrow">→</span> {teamName(item.defensiveTeamId)}</strong><small>{item.category.toUpperCase()}</small></div><div className="record-actions"><button onClick={() => beginEditCounter(item)} aria-label="Edit counter"><Pencil size={15}/></button><button onClick={() => deleteCounter(item.id)} aria-label="Delete counter"><Trash2 size={15}/></button></div></article>)}
        {((tab === "characters" && !characters.length) || (tab === "teams" && !teams.length) || (tab === "counters" && !counters.length)) && <p className="admin-empty">No records yet. Add the first one using the form.</p>}
      </section>
      <section className="admin-form">
        <div className="admin-list-heading"><div><span className="eyebrow">{editingId ? "UPDATE RECORD" : "NEW RECORD"}</span><h2>{editingId ? "Edit" : "Add"} {tab.slice(0, -1)}</h2></div>{editingId && <button className="text-button" onClick={resetForms}>CANCEL EDIT</button>}</div>
        {tab === "characters" && <div className="form-fields">
          <label>CHARACTER NAME<input value={characterForm.name} onChange={e => setCharacterForm({...characterForm, name:e.target.value})} placeholder="e.g. Ahsoka Tano"/></label>
          <label>THUMBNAIL LABEL<input maxLength={4} value={characterForm.short} onChange={e => setCharacterForm({...characterForm, short:e.target.value.toUpperCase()})} placeholder="e.g. AT"/></label>
          <label>ALIGNMENT<select value={characterForm.alignment} onChange={e => setCharacterForm({...characterForm, alignment:e.target.value as Character["alignment"]})}><option value="light">Light Side</option><option value="dark">Dark Side</option><option value="neutral">Neutral</option></select></label>
          <label>ROLE<select value={characterForm.role} onChange={e => setCharacterForm({...characterForm, role:e.target.value as Role})}>{(["Support","Tank","Attacker","Healer"] as Role[]).map(x=><option key={x}>{x}</option>)}</select></label>
          <label className="check-field"><input type="checkbox" checked={!!characterForm.galacticLegend} onChange={e => setCharacterForm({...characterForm, galacticLegend:e.target.checked})}/> GALACTIC LEGEND</label>
          <button className="save-button" onClick={saveCharacter}><Plus size={16}/>{editingId ? "SAVE CHARACTER" : "ADD CHARACTER"}</button>
        </div>}
        {tab === "teams" && <div className="form-fields">
          <label>TEAM NAME<input value={teamForm.name} onChange={e => setTeamForm({...teamForm, name:e.target.value})} placeholder="e.g. Galactic Republic"/></label>
          <label>GAME MODE<select value={teamForm.mode} onChange={e => setTeamForm({...teamForm, mode:e.target.value as GameMode, format:e.target.value === "TW" ? "5v5" : teamForm.format})}><option value="GAC">Grand Arena (GAC)</option><option value="TW">Territory Wars (TW)</option></select></label>
          {teamForm.mode === "GAC" && <label>FORMAT<select value={teamForm.format} onChange={e => setTeamForm({...teamForm, format:e.target.value as Team["format"], characterIds:e.target.value === "3v3" ? teamForm.characterIds.slice(0,3) : teamForm.characterIds})}><option value="3v3">3v3</option><option value="5v5">5v5</option></select></label>}
          <div className="member-picker"><span>CHARACTERS · SELECT IN LEADER-FIRST ORDER</span><p>The first selected character becomes the leader. Select 3 to 5 characters.</p><div>{characters.map(c=><label key={c.id} className="member-option"><input type="checkbox" checked={teamForm.characterIds.includes(c.id)} onChange={()=>toggleMember(c.id)}/>{c.name}</label>)}</div><small>{teamForm.characterIds.length} / {teamForm.format === "3v3" ? "3" : "5"} selected</small></div>
          <button className="save-button" disabled={teamForm.characterIds.length < 3 || teamForm.characterIds.length > 5} onClick={saveTeam}><Plus size={16}/>{editingId ? "SAVE TEAM" : "ADD TEAM"}</button>
        </div>}
        {tab === "counters" && <div className="form-fields">
          <label>DEFENDING TEAM<select value={counterForm.defensiveTeamId} onChange={e=>setCounterForm({...counterForm,defensiveTeamId:e.target.value})}><option value="">Select a defensive team</option>{teams.map(t=><option key={t.id} value={t.id}>{t.name} ({t.mode} {t.format})</option>)}</select></label>
          <label>ATTACKING TEAM<select value={counterForm.attackingTeamId} onChange={e=>setCounterForm({...counterForm,attackingTeamId:e.target.value})}><option value="">Select an attacking team</option>{teams.map(t=><option key={t.id} value={t.id}>{t.name} ({t.mode} {t.format})</option>)}</select></label>
          <label>CATEGORY<select value={counterForm.category} onChange={e=>setCounterForm({...counterForm,category:e.target.value as CounterCategory})}><option value="Recommended">Recommended</option><option value="Avoid">Avoid</option></select></label>
          <button className="save-button" disabled={!counterForm.defensiveTeamId || !counterForm.attackingTeamId || counterForm.defensiveTeamId === counterForm.attackingTeamId} onClick={saveCounter}><Plus size={16}/>{editingId ? "SAVE COUNTER" : "ADD COUNTER"}</button>
        </div>}
      </section>
    </div>
    <p className="admin-footnote">This prototype keeps changes in application memory only. Reloading the page resets the data. Secure admin access and persistent storage will be added with the backend.</p>
  </main>;
}
