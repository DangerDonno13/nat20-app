using Nat20Server.DTOs.Characters;
using Nat20Server.Entities;

namespace Nat20Server.Mappings
{
    public static class CharacterMappingExtensions
    {
        /// <summary>
        /// Maps a Character to a CharacterResponse DTO.
        /// </summary>
        public static CharacterResponse ToResponse(this Character character)
        {
            return new CharacterResponse
            {
                Id = character.Id,
                OwnerId = character.OwnerId,
                Name = character.Name,
                Race = character.Race,
                Class = character.Class,
                Background = character.Background,
                Level = character.Level,
                MaxHp = character.MaxHp,
                ArmorClass = character.ArmorClass,
                Strength = character.Strength,
                Dexterity = character.Dexterity,
                Constitution = character.Constitution,
                Intelligence = character.Intelligence,
                Wisdom = character.Wisdom,
                Charisma = character.Charisma,
                Inventory = character.Inventory,
                Spells = character.Spells,
                Skills = character.Skills,
                Feats = character.Feats
            };
        }
    }
}