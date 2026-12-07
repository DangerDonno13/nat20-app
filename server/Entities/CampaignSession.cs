using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace Nat20Server.Entities;

public class CampaignSession
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = ObjectId.GenerateNewId().ToString();

    [BsonRepresentation(BsonType.ObjectId)]
    public required string CampaignId { get; set; }
    public required string Name { get; set; }
    public string Npcs { get; set; } = "";
    public string LoreNotes { get; set; } = "";
    public string PlotHooks { get; set; } = "";
}
