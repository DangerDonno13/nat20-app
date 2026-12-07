namespace Nat20Server.DTOs.Characters
{
    public class CharacterResponse
    {
        public string? Id { get; set; }
        public string OwnerId { get; set; } = null!;
        public string Name { get; set; } = null!;
        public string? Race { get; set; }
        public string? Class { get; set; }
        public string? Background { get; set; }
        public int Level { get; set; }
        public int MaxHp { get; set; }
        public int ArmorClass { get; set; }
        public int Strength { get; set; }
        public int Dexterity { get; set; }
        public int Constitution { get; set; }
        public int Intelligence { get; set; }
        public int Wisdom { get; set; }
        public int Charisma { get; set; }
        public List<string> Inventory { get; set; } = new List<string>();
        public List<string>? Spells { get; set; }
        public List<string>? Skills { get; set; }
        public List<string>? Feats { get; set; }
    }
}