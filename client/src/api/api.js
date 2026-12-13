//---------------------------------------------------------------------------//
// file:    api.js
// authors: Amon R., Don J., Tristan H.
// brief:   Provides access to server/client communication functions.
// date:    2026/10/12
//---------------------------------------------------------------------------//

const SERVER_URL =
  process.env.REACT_APP_SERVER_URL ||
  process.env.SERVER_URL ||
  "http://localhost:5009";

/**
- Sends HTTP request to server and returns response data.
 *
- Attaches the saved JWT as a Bearer token unless skipAuth is set (login/register).
- If the server rejects a token we sent (expired/invalid), the saved session is
- cleared and the user is sent back to the login page.
 *
- @param {string} path The API path to request from.
- @param {Object} options Optional configuration (e.g., method, body, headers).
 *
- @returns {Promise<any>} A promise that resolves to the parsed JSON data.
 */
const request = async (path, options = {}) => {
  const { skipAuth = false, headers, ...fetchOptions } = options;

  const token = skipAuth ? null : localStorage.getItem("token");

  const response = await fetch(`${SERVER_URL}${path}`, {
    ...fetchOptions,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  });

  // Token missing, expired or invalid on a protected endpoint.
  if (response.status === 401 && !skipAuth) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.assign("/login");
    throw new Error("Your session has expired. Please log in again.");
  }

  const text = await response.text();
  let data = text;
  try {
    data = JSON.parse(text);
  } catch (err) {
    // plain text response from server
  }

  if (!response.ok) {
    // Plain-text errors are strings; validation errors come back as a JSON object.
    const message =
      typeof data === "string" ? data : data?.title || data?.message;
    const error = new Error(message || `Request failed: ${response.status}`);
    error.status = response.status;
    throw error;
  }

  return data;
};

/** Shared by getSessions, createSession, and saveSessionTab */
const sessionsPath = (campaignId) =>
  `/api/campaign/${encodeURIComponent(campaignId)}/sessions`;

/**
- Provides access to server/client communication functions.
 */
export const api = {
  /**
- Gets the user with given email.
   *
- @param {string} email The email of the user to get.
   *
- @returns The user with given email if successful; otherwise exception.
   */
  async getUserByEmail(email) {
    return request(`/api/user/${encodeURIComponent(email)}`);
  },

  async getRuleBySlug(slug) {
    return request(`/api/rule/${slug}`);
  },

  // sends register info to server
  async registerUser(username, email, password) {
    return request(`/api/user/register`, {
      method: "POST",
      skipAuth: true,
      body: JSON.stringify({ username, email, password }),
    });
  },

  // fetches all characters for current user
  async getMyCharacters() {
    return request(`/api/character`);
  },

  async getCharacterById(id) {
    return request(`/api/character/${encodeURIComponent(id)}`);
  },

  async createCharacter(characterData) {
    return request(`/api/character`, {
      method: "POST",
      body: JSON.stringify(characterData),
    });
  },

  // sends updated stats, spells, skills, or feats to server
  async updateCharacter(id, updatedFields) {
    return request(`/api/character/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(updatedFields),
    });
  },

  // sends login info to server and recieves token + user
  async loginUser(email, password) {
    return request(`/api/user/login`, {
      method: "POST",
      skipAuth: true,
      body: JSON.stringify({ email, password }),
    });
  },

  async getCampaigns() {
    return request(`/api/campaign/all`);
  },

  async getSessions(campaignId) {
    return request(sessionsPath(campaignId));
  },

  async createSession(campaignId, name) {
    return request(sessionsPath(campaignId), {
      method: "POST",
      body: JSON.stringify({ name }),
    });
  },

  async saveSessionTab(campaignId, sessionId, tab, text) {
    const path = `${sessionsPath(campaignId)}/${encodeURIComponent(sessionId)}/notes/${encodeURIComponent(tab)}`;
    return request(path, { method: "PUT", body: JSON.stringify({ text }) });
  },

  // sends campaign creation info to server
  async createCampaign(name, description, setting) {
    return request(`/api/campaign`, {
      method: "POST",
      body: JSON.stringify({ name, description, setting }),
    });
  },

  async shareCampaign(campaignId, email) {
    return request(`/api/campaign/${encodeURIComponent(campaignId)}/share`, {
      method: "POST",
      body: JSON.stringify({ email: email }),
    });
  },

  async getPartyByCampaignId(campaignId) {
    return request(
      `/api/party/by-campaign/${encodeURIComponent(campaignId)}`,
    );
  },

  async createParty(campaignId) {
    return request(`/api/party`, {
      method: "POST",
      body: JSON.stringify({ campaignId }),
    });
  },

  async getPartyRoster(campaignId) {
    try {
      const party = await api.getPartyByCampaignId(campaignId);
      const characterIds = Array.isArray(party?.characterIds)
        ? party.characterIds
        : [];

      const members = await Promise.all(
        characterIds.map((id) => api.getCharacterById(id)),
      );

      return { party, members };
    } catch (err) {
      if (err?.status === 404) {
        return { party: null, members: [] };
      }
      throw err;
    }
  },

  async addCharacterToParty(partyId, characterId) {
    return request(`/api/party/${encodeURIComponent(partyId)}/add-character`, {
      method: "POST",
      body: JSON.stringify({ characterId }),
    });
  }
};