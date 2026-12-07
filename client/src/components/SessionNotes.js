import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api/api.js";
import "./SessionNotes.css";

const tabs = { npcs: "NPCs", loreNotes: "Lore Notes", plotHooks: "Plot Hooks" };

export default function SessionNotes() {
  const { campaignId, sessionId } = useParams();
  return <CampaignNotes key={campaignId} campaignId={campaignId} sessionId={sessionId} />;
}

function CampaignNotes({ campaignId, sessionId }) {
  const [sessions, setSessions] = useState(null);
  const [name, setName] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const sessionsPath = `/campaign/${campaignId}/sessions`;

  useEffect(() => {
    let active = true;
    api.getSessions(campaignId)
      .then((data) => { if (active) setSessions(data); })
      .catch((err) => { if (active) setError(err.message); });
    return () => { active = false; };
  }, [campaignId]);

  async function createSession(event) {
    event.preventDefault();
    if (!name.trim() || creating) return;
    setCreating(true);
    setError("");
    try {
      const session = await api.createSession(campaignId, name.trim());
      setSessions((current) => [session, ...current]);
      setName("");
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  }

  async function saveTab(id, tab, text) {
    await api.saveSessionTab(campaignId, id, tab, text);
    setSessions((current) => current.map((session) =>
      session.id === id ? { ...session, [tab]: text } : session
    ));
  }

  const selected = sessions?.find((session) => session.id === sessionId);
  return (
    <section className="session-notes">
      <Link to={sessionId ? sessionsPath : "/campaign"}>
        {sessionId ? "Back to Session Notes" : "Back to Campaigns"}
      </Link>
      <h1>{selected?.name || "Session Notes"}</h1>
      {error && <p role="alert">{error}</p>}
      {!sessions && !error && <p role="status">Loading sessions…</p>}
      {sessions && !sessionId && (
        <>
          <form onSubmit={createSession}>
            <label htmlFor="session-name">Session name</label>
            <input id="session-name" value={name} required disabled={creating}
              onChange={(event) => setName(event.target.value)} />
            <button disabled={creating || !name.trim()}>Create session</button>
          </form>
          {sessions.length === 0 && <p>No sessions yet.</p>}
          <ul>
            {sessions.map((session) => (
              <li key={session.id}><Link to={`${sessionsPath}/${session.id}`}>{session.name}</Link></li>
            ))}
          </ul>
        </>
      )}
      {sessions && sessionId && !selected && <p>Session not found.</p>}
      {selected && <Notebook key={selected.id} session={selected} onSave={saveTab} />}
    </section>
  );
}

function Notebook({ session, onSave }) {
  const [tab, setTab] = useState("npcs");
  const [draft, setDraft] = useState(session);
  const [saving, setSaving] = useState("");
  const [error, setError] = useState("");
  const dirty = draft[tab] !== session[tab];

  async function save() {
    setSaving(tab);
    setError("");
    try {
      await onSave(session.id, tab, draft[tab]);
    } catch (err) {
      setError(`Could not save ${tabs[tab]}. ${err.message}`);
    } finally {
      setSaving("");
    }
  }

  return (
    <>
      <div role="group" aria-label="Note categories" className="note-tabs">
        {Object.entries(tabs).map(([key, label]) => (
          <button key={key} aria-pressed={tab === key} onClick={() => setTab(key)}>
            {label}{draft[key] !== session[key] && <span aria-label="unsaved changes"> ●</span>}
          </button>
        ))}
      </div>
      <textarea aria-label={tabs[tab]} value={draft[tab]}
        onChange={(event) => setDraft({ ...draft, [tab]: event.target.value })} />
      <div className="note-actions">
        <span role="status">{saving === tab ? "Saving…" : dirty ? "Unsaved changes" : "Saved"}</span>
        <button disabled={!!saving || !dirty} onClick={save}>Save</button>
      </div>
      {error && <p role="alert">{error}</p>}
    </>
  );
}
