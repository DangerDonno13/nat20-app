import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api/api.js";
import "./PartyRoster.css";

export default function PartyRoster() {
  const { campaignId } = useParams();
  const [party, setParty] = useState(null);
  const [members, setMembers] = useState([]);
  const [availableCharacters, setAvailableCharacters] = useState([]);
  const [selectedCharacterId, setSelectedCharacterId] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadRoster() {
      setLoading(true);
      setError("");
      setParty(null);
      setMembers([]);
      setAvailableCharacters([]);
      setSelectedCharacterId("");

      try {
        const [data, myCharacters] = await Promise.all([
          api.getPartyRoster(campaignId),
          api.getMyCharacters().catch(() => []),
        ]);

        if (!data || !Array.isArray(data.members)) {
          throw new Error("The server returned an invalid roster.");
        }

        const existingIds = new Set(
          Array.isArray(data.party?.characterIds)
            ? data.party.characterIds
            : [],
        );

        const selectable = Array.isArray(myCharacters)
          ? myCharacters.filter((char) => {
              const id = char.id || char._id;
              return id && !existingIds.has(id);
            })
          : [];

        if (active) {
          setParty(data.party ?? null);
          setMembers(data.members);
          setAvailableCharacters(selectable);
          if (selectable.length > 0) {
            setSelectedCharacterId(selectable[0].id || selectable[0]._id);
          }
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Could not load the party roster.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadRoster();

    return () => {
      active = false;
    };
  }, [campaignId, reloadKey]);

  async function handleCreateParty() {
    if (creating) return;
    setCreating(true);
    setError("");

    try {
      await api.createParty(campaignId);
      setReloadKey((value) => value + 1);
    } catch (err) {
      setError(err.message || "Could not create the party.");
    } finally {
      setCreating(false);
    }
  }

  async function handleAddCharacter(event) {
    event.preventDefault();
    const partyId = party?.id || party?._id;
    if (!partyId || !selectedCharacterId || adding) return;

    setAdding(true);
    setError("");

    try {
      await api.addCharacterToParty(partyId, selectedCharacterId);
      setReloadKey((value) => value + 1);
    } catch (err) {
      setError(err.message || "Could not add character to the party.");
    } finally {
      setAdding(false);
    }
  }

  return (
    <div className="party-page">
      <Link className="party-back" to="/campaign">
        ← Back to Campaigns
      </Link>

      <header className="party-header">
        <div>
          <h1>Party Roster</h1>
          <p>Campaign party members</p>
        </div>

        <button
          type="button"
          className="party-btn-secondary"
          disabled={loading || creating || adding}
          onClick={() => setReloadKey((value) => value + 1)}
        >
          {loading ? "Loading..." : "Refresh"}
        </button>
      </header>

      <section
        className="party-panel"
        aria-label="Campaign party roster"
        aria-busy={loading}
      >
        {loading ? (
          <p className="party-status" role="status">
            Loading party members...
          </p>
        ) : error ? (
          <div className="party-error-box" role="alert">
            <p className="party-error">{error}</p>
            <button
              type="button"
              className="party-btn-secondary"
              onClick={() => setReloadKey((value) => value + 1)}
            >
              Try Again
            </button>
          </div>
        ) : !party ? (
          <div className="party-empty">
            <p className="party-empty-title">No party exists yet</p>
            <p className="party-empty-copy">
              Start a party for this campaign so members can join with their
              characters.
            </p>
            <button
              type="button"
              className="party-btn-primary"
              disabled={creating}
              onClick={handleCreateParty}
            >
              {creating ? "Creating..." : "Create Party"}
            </button>
          </div>
        ) : (
          <>
            <form className="party-add-form" onSubmit={handleAddCharacter}>
              <label htmlFor="party-character-select">Add your character</label>
              <div className="party-add-controls">
                <select
                  id="party-character-select"
                  className="party-select"
                  value={selectedCharacterId}
                  disabled={adding || availableCharacters.length === 0}
                  onChange={(e) => setSelectedCharacterId(e.target.value)}
                >
                  {availableCharacters.length === 0 ? (
                    <option value="">No available characters to add</option>
                  ) : (
                    availableCharacters.map((char) => {
                      const charId = char.id || char._id;
                      return (
                        <option key={charId} value={charId}>
                          {char.name} (Lv. {char.level}{" "}
                          {char.class || "Adventurer"})
                        </option>
                      );
                    })
                  )}
                </select>
                <button
                  type="submit"
                  className="party-btn-primary"
                  disabled={adding || !selectedCharacterId}
                >
                  {adding ? "Adding..." : "Add Character"}
                </button>
              </div>
            </form>

            {members.length === 0 ? (
              <div className="party-empty party-empty--compact">
                <p className="party-empty-title">Your party is empty</p>
                <p className="party-empty-copy">
                  Select one of your characters above to add them to the roster.
                </p>
              </div>
            ) : (
              <>
                <div className="party-roster-meta">
                  <span className="party-count">
                    {members.length}{" "}
                    {members.length === 1 ? "member" : "members"} in party
                  </span>
                </div>

                <div className="party-table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th scope="col">Name</th>
                        <th scope="col">Class</th>
                        <th scope="col">Level</th>
                      </tr>
                    </thead>
                    <tbody>
                      {members.map((member, index) => (
                        <tr key={member.id || member._id || `member-${index}`}>
                          <th scope="row" className="party-member-name">
                            {member.name}
                          </th>
                          <td>
                            <span className="party-class-badge">
                              {member.class ?? member.characterClass ?? "—"}
                            </span>
                          </td>
                          <td>
                            <span className="party-level-pill">
                              Lv. {member.level}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </>
        )}
      </section>
    </div>
  );
}