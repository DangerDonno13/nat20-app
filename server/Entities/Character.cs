using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace Nat20Server.Entities
{
    public class Character
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string? Id { get; set; }
        public string OwnerId { get; set; } = null!;

        // Character info
        public string Name { get; set; } = null!;
        public string? Race { get; set; }
        public string? Class { get; set; }
        public string? Background { get; set; }
        public int Level { get; set; } = 1;
        public int MaxHp { get; set; } = 10;
        public int ArmorClass { get; set; } = 10;

        // Ability scores
        public int Strength { get; set; } = 10;
        public int Dexterity { get; set; } = 10;
        public int Constitution { get; set; } = 10;
        public int Intelligence { get; set; } = 10;
        public int Wisdom { get; set; } = 10;
        public int Charisma { get; set; } = 10;

        public List<string> Inventory { get; set; } = new List<string>();
        public List<string>? Spells { get; set; }
        public List<string>? Skills { get; set; }
        public List<string>? Feats { get; set; }
    }
}