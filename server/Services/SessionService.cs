using MongoDB.Driver;
using Nat20Server.Entities;

namespace Nat20Server.Services;

public class SessionService(IMongoDatabase database)
{
    private readonly IMongoCollection<CampaignSession> _sessions =
        database.GetCollection<CampaignSession>("Sessions");

    public Task<List<CampaignSession>> ListAsync(string campaignId) =>
        _sessions.Find(s => s.CampaignId == campaignId).SortByDescending(s => s.Id).ToListAsync();

    public async Task<CampaignSession> CreateAsync(string campaignId, string name)
    {
        var session = new CampaignSession { CampaignId = campaignId, Name = name };
        await _sessions.InsertOneAsync(session);
        return session;
    }

    public async Task<bool> SaveTabAsync(string campaignId, string sessionId, string tab, string text)
    {
        var fields = Builders<CampaignSession>.Update;
        var update = tab switch
        {
            "npcs" => fields.Set(s => s.Npcs, text),
            "loreNotes" => fields.Set(s => s.LoreNotes, text),
            "plotHooks" => fields.Set(s => s.PlotHooks, text),
            _ => null
        };
        if (update is null) return false;

        var result = await _sessions.UpdateOneAsync(
            s => s.CampaignId == campaignId && s.Id == sessionId, update);
        return result.MatchedCount == 1;
    }
}
