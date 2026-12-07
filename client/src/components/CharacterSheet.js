import { useState, useEffect } from "react";
import { api } from "../api/api.js";
import "./CharacterSheet.css";

const ABILITIES = [
  { key: "strength", label: "STR" },
  { key: "dexterity", label: "DEX" },
  { key: "constitution", label: "CON" },
  { key: "intelligence", label: "INT" },
  { key: "wisdom", label: "WIS" },
  { key: "charisma", label: "CHA" },
];

function CharacterSheet() {
  const [characters, setCharacters] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [character, setCharacter] = useState(null);
  const [backupCharacter, setBackupCharacter] = useState(null);

  // locks fields by default until player clicks Level Up
  const [isLevelingUp, setIsLevelingUp] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  // inputs for adding spells, skills, or feats while unlocked
  const [newSpell, setNewSpell] = useState("");
  const [newSkill, setNewSkill] = useState("");
  const [newFeat, setNewFeat] = useState("");

  // quick create state for making a new character
  const [newCharName, setNewCharName] = useState("");
  const [newCharClass, setNewCharClass] = useState("");
  const [newCharRace, setNewCharRace] = useState("");

  useEffect(() => {
    loadCharacters();
  }, []);

  async function loadCharacters() {
    try {
      setLoading(true);
      const list = await api.getMyCharacters();
      setCharacters(list || []);
      if (list && list.length > 0) {
        setSelectedId(list[0].id);
        setCharacter(normalizeCharacter(list[0]));
      }
    } catch (err) {
      setError(err.message || "Failed to load characters.");
    } finally {
      setLoading(false);
    }
  }

  // ensures lists arent null when rendering
  function normalizeCharacter(charObj) {
    return {
      ...charObj,
      level: charObj.level || 1,
      maxHp: charObj.maxHp || 10,
      armorClass: charObj.armorClass || 10,
      strength: charObj.strength || 10,
      dexterity: charObj.dexterity || 10,
      constitution: charObj.constitution || 10,
      intelligence: charObj.intelligence || 10,
      wisdom: charObj.wisdom || 10,
      charisma: charObj.charisma || 10,
      spells: charObj.spells || [],
      skills: charObj.skills || [],
      feats: charObj.feats || [],
      inventory: charObj.inventory || [],
    };
  }

  function handleSelectCharacter(id) {
    setSelectedId(id);
    setIsLevelingUp(false);
    setIsCreating(false);
    setStatusMsg("");
    const found = characters.find((c) => c.id === id);
    if (found) {
      setCharacter(normalizeCharacter(found));
    }
  }

  // unlocks fields and bumps level by 1
  function handleStartLevelUp() {
    if (!character) return;
    setBackupCharacter(JSON.parse(JSON.stringify(character)));
    setCharacter((prev) => ({
      ...prev,
      level: (Number(prev.level) || 1) + 1,
    }));
    setIsLevelingUp(true);
    setStatusMsg("");
    setError("");
  }

  function handleCancelLevelUp() {
    if (backupCharacter) {
      setCharacter(backupCharacter);
    }
    setIsLevelingUp(false);
    setBackupCharacter(null);
  }

  async function handleSaveLevelUp() {
    if (!character) return;
    try {
      setSaving(true);
      setError("");

      const payload = {
        name: character.name,
        race: character.race,
        class: character.class,
        background: character.background,
        level: Number(character.level),
        maxHp: Number(character.maxHp),
        armorClass: Number(character.armorClass),
        strength: Number(character.strength),
        dexterity: Number(character.dexterity),
        constitution: Number(character.constitution),
        intelligence: Number(character.intelligence),
        wisdom: Number(character.wisdom),
        charisma: Number(character.charisma),
        spells: character.spells,
        skills: character.skills,
        feats: character.feats,
        inventory: character.inventory,
      };

      await api.updateCharacter(character.id, payload);

      // update local list so switching characters keeps latest data
      setCharacters((prev) =>
        prev.map((c) => (c.id === character.id ? { ...c, ...payload } : c))
      );
      setIsLevelingUp(false);
      setBackupCharacter(null);
      setStatusMsg(`Level ${payload.level} saved and sheet locked.`);
    } catch (err) {
      setError(err.message || "Failed to save level up.");
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateStarterCharacter(e) {
    e.preventDefault();
    if (!newCharName.trim()) return;
    try {
      setSaving(true);
      const created = await api.createCharacter({
        name: newCharName.trim(),
        class: newCharClass.trim() || "Fighter",
        race: newCharRace.trim() || "Human",
        level: 1,
        maxHp: 10,
        armorClass: 10,
      });
      const normalized = normalizeCharacter(created);
      setCharacters((prev) => [...prev, normalized]);
      setSelectedId(normalized.id);
      setCharacter(normalized);
      setIsCreating(false);
      setNewCharName("");
      setNewCharClass("");
      setNewCharRace("");
    } catch (err) {
      setError(err.message || "Could not create character.");
    } finally {
      setSaving(false);
    }
  }

  function handleFieldChange(field, value) {
    setCharacter((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  function handleAddListItem(listName, value, resetInput) {
    const trimmed = value.trim();
    if (!trimmed) return;
    setCharacter((prev) => ({
      ...prev,
      [listName]: [...(prev[listName] || []), trimmed],
    }));
    resetInput("");
  }

  function handleRemoveListItem(listName, indexToRemove) {
    setCharacter((prev) => ({
      ...prev,
      [listName]: prev[listName].filter((_, idx) => idx !== indexToRemove),
    }));
  }

  function getModifier(score) {
    const mod = Math.floor(((Number(score) || 10) - 10) / 2);
    return mod >= 0 ? `+${mod}` : `${mod}`;
  }

  function getProficiencyBonus(level) {
    return Math.ceil((Number(level) || 1) / 4) + 1;
  }

  if (loading) {
    return <div className="sheet-container">Loading character sheet...</div>;
  }

  return (
    <div className="sheet-container">
      <div className="sheet-top-bar">
        <h2>Character Sheet</h2>

        <div className="sheet-controls">
          {characters.length > 0 && (
            <select
              className="sheet-select"
              value={selectedId}
              onChange={(e) => handleSelectCharacter(e.target.value)}
              disabled={isLevelingUp}
            >
              {characters.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} (Lvl {c.level || 1})
                </option>
              ))}
            </select>
          )}

          {!isLevelingUp && !isCreating && (
            <button
              className="btn-add"
              onClick={() => {
                setIsCreating(true);
                setStatusMsg("");
                setError("");
              }}
            >
              + New Character
            </button>
          )}

          {character && !isLevelingUp && !isCreating && (
            <button className="btn-levelup" onClick={handleStartLevelUp}>
              Level Up
            </button>
          )}

          {character && isLevelingUp && (
            <>
              <button
                className="btn-save"
                onClick={handleSaveLevelUp}
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Level Up"}
              </button>
              <button
                className="btn-cancel"
                onClick={handleCancelLevelUp}
                disabled={saving}
              >
                Cancel
              </button>
            </>
          )}
        </div>
      </div>

      {error && <div className="levelup-banner" style={{ borderColor: "#ef4444", color: "#fca5a5" }}>{error}</div>}
      {statusMsg && <div className="levelup-banner" style={{ borderColor: "#10b981", color: "#6ee7b7" }}>{statusMsg}</div>}

      {isLevelingUp && character && !isCreating && (
        <div className="levelup-banner">
          <strong>Level Up Mode Unlocked!</strong> You are now Level{" "}
          <strong>{character.level}</strong> (Proficiency Bonus:{" "}
          <strong>+{getProficiencyBonus(character.level)}</strong>). Update your
          Max HP, ability scores, spells, skills, or feats below, then click{" "}
          <strong>Save Level Up</strong> to lock your sheet.
        </div>
      )}

      {!character || isCreating ? (
        <form onSubmit={handleCreateStarterCharacter} className="list-card">
          <h3>{character ? "Create New Character" : "Create a Character to Get Started"}</h3>
          <div className="header-grid">
            <div className="field-group">
              <label>Character Name *</label>
              <input
                className="sheet-input"
                value={newCharName}
                onChange={(e) => setNewCharName(e.target.value)}
                placeholder="e.g. Scanlan Shorthalt"
                required
              />
            </div>
            <div className="field-group">
              <label>Race</label>
              <input
                className="sheet-input"
                value={newCharRace}
                onChange={(e) => setNewCharRace(e.target.value)}
                placeholder="e.g. Half-Elf"
              />
            </div>
            <div className="field-group">
              <label>Class</label>
              <input
                className="sheet-input"
                value={newCharClass}
                onChange={(e) => setNewCharClass(e.target.value)}
                placeholder="e.g. Bard"
              />
            </div>
          </div>
          <div style={{ display: "flex", gap: "0.75rem" }}>
            <button type="submit" className="btn-save" disabled={saving}>
              Create Character
            </button>
            {character && (
              <button
                type="button"
                className="btn-cancel"
                onClick={() => setIsCreating(false)}
                disabled={saving}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      ) : (
        <>
          <div className="header-grid">
            <div className="field-group">
              <label>Name</label>
              <input
                className={`sheet-input ${isLevelingUp ? "unlocked" : ""}`}
                value={character.name || ""}
                disabled={!isLevelingUp}
                onChange={(e) => handleFieldChange("name", e.target.value)}
              />
            </div>
            <div className="field-group">
              <label>Race</label>
              <input
                className={`sheet-input ${isLevelingUp ? "unlocked" : ""}`}
                value={character.race || ""}
                disabled={!isLevelingUp}
                onChange={(e) => handleFieldChange("race", e.target.value)}
              />
            </div>
            <div className="field-group">
              <label>Class</label>
              <input
                className={`sheet-input ${isLevelingUp ? "unlocked" : ""}`}
                value={character.class || ""}
                disabled={!isLevelingUp}
                onChange={(e) => handleFieldChange("class", e.target.value)}
              />
            </div>
            <div className="field-group">
              <label>Level</label>
              <input
                type="number"
                min="1"
                max="20"
                className={`sheet-input ${isLevelingUp ? "unlocked" : ""}`}
                value={character.level}
                disabled={!isLevelingUp}
                onChange={(e) => handleFieldChange("level", e.target.value)}
              />
            </div>
            <div className="field-group">
              <label>Max HP</label>
              <input
                type="number"
                className={`sheet-input ${isLevelingUp ? "unlocked" : ""}`}
                value={character.maxHp}
                disabled={!isLevelingUp}
                onChange={(e) => handleFieldChange("maxHp", e.target.value)}
              />
            </div>
            <div className="field-group">
              <label>Armor Class</label>
              <input
                type="number"
                className={`sheet-input ${isLevelingUp ? "unlocked" : ""}`}
                value={character.armorClass}
                disabled={!isLevelingUp}
                onChange={(e) => handleFieldChange("armorClass", e.target.value)}
              />
            </div>
            <div className="field-group">
              <label>Proficiency Bonus</label>
              <input
                className="sheet-input"
                value={`+${getProficiencyBonus(character.level)}`}
                disabled
              />
            </div>
          </div>

          <div className="stats-grid">
            {ABILITIES.map((ability) => (
              <div key={ability.key} className="stat-box">
                <label>{ability.label}</label>
                <input
                  type="number"
                  min="1"
                  max="30"
                  className={`sheet-input ${isLevelingUp ? "unlocked" : ""}`}
                  value={character[ability.key]}
                  disabled={!isLevelingUp}
                  onChange={(e) =>
                    handleFieldChange(ability.key, e.target.value)
                  }
                />
                <span className="stat-mod">
                  {getModifier(character[ability.key])}
                </span>
              </div>
            ))}
          </div>

          <div className="lists-grid">
            {/* Spells */}
            <div className="list-card">
              <h3>Spells</h3>
              <ul className="tag-list">
                {character.spells.length === 0 && (
                  <li style={{ color: "#888", fontSize: "0.85rem" }}>
                    No spells added
                  </li>
                )}
                {character.spells.map((spell, idx) => (
                  <li key={idx} className="tag-item">
                    <span>{spell}</span>
                    {isLevelingUp && (
                      <button
                        type="button"
                        className="btn-remove"
                        onClick={() => handleRemoveListItem("spells", idx)}
                      >
                        ✕
                      </button>
                    )}
                  </li>
                ))}
              </ul>
              {isLevelingUp && (
                <div className="add-row">
                  <input
                    className="sheet-input unlocked"
                    placeholder="Add spell..."
                    value={newSpell}
                    onChange={(e) => setNewSpell(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn-add"
                    onClick={() =>
                      handleAddListItem("spells", newSpell, setNewSpell)
                    }
                  >
                    Add
                  </button>
                </div>
              )}
            </div>

            {/* Skills & Abilities */}
            <div className="list-card">
              <h3>Skills & Class Abilities</h3>
              <ul className="tag-list">
                {character.skills.length === 0 && (
                  <li style={{ color: "#888", fontSize: "0.85rem" }}>
                    No skills or abilities added
                  </li>
                )}
                {character.skills.map((skill, idx) => (
                  <li key={idx} className="tag-item">
                    <span>{skill}</span>
                    {isLevelingUp && (
                      <button
                        type="button"
                        className="btn-remove"
                        onClick={() => handleRemoveListItem("skills", idx)}
                      >
                        ✕
                      </button>
                    )}
                  </li>
                ))}
              </ul>
              {isLevelingUp && (
                <div className="add-row">
                  <input
                    className="sheet-input unlocked"
                    placeholder="Add skill / ability..."
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn-add"
                    onClick={() =>
                      handleAddListItem("skills", newSkill, setNewSkill)
                    }
                  >
                    Add
                  </button>
                </div>
              )}
            </div>

            {/* Feats */}
            <div className="list-card">
              <h3>Feats</h3>
              <ul className="tag-list">
                {character.feats.length === 0 && (
                  <li style={{ color: "#888", fontSize: "0.85rem" }}>
                    No feats added
                  </li>
                )}
                {character.feats.map((feat, idx) => (
                  <li key={idx} className="tag-item">
                    <span>{feat}</span>
                    {isLevelingUp && (
                      <button
                        type="button"
                        className="btn-remove"
                        onClick={() => handleRemoveListItem("feats", idx)}
                      >
                        ✕
                      </button>
                    )}
                  </li>
                ))}
              </ul>
              {isLevelingUp && (
                <div className="add-row">
                  <input
                    className="sheet-input unlocked"
                    placeholder="Add feat..."
                    value={newFeat}
                    onChange={(e) => setNewFeat(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn-add"
                    onClick={() =>
                      handleAddListItem("feats", newFeat, setNewFeat)
                    }
                  >
                    Add
                  </button>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default CharacterSheet;