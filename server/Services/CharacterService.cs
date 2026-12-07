using MongoDB.Driver;
using Nat20Server.DTOs.Characters;
using Nat20Server.Entities;
using Nat20Server.Mappings;

namespace Nat20Server.Services
{
    public class CharacterService
    {
        private readonly IMongoCollection<Character> _charactersCollection;

        public CharacterService(IMongoDatabase database)
        {
            _charactersCollection = database.GetCollection<Character>("Characters");
        }

        // gets all characters for the logged in user
        public async Task<List<CharacterResponse>> GetCharactersByOwnerAsync(string ownerId)
        {
            var characters = await _charactersCollection.Find(c => c.OwnerId == ownerId).ToListAsync();
            return characters.Select(c => c.ToResponse()).ToList();
        }

        public async Task<CharacterResponse?> GetCharacterByIdAsync(string id)
        {
            var character = await _charactersCollection.Find(character => character.Id == id).FirstOrDefaultAsync();
            return character?.ToResponse();
        }

        public async Task<CharacterResponse> CreateCharacterAsync(CreateCharacterRequest request, string ownerId)
        {
            var characterEntity = new Character
            {
                OwnerId = ownerId,
                Name = request.Name,
                Race = request.Race,
                Class = request.Class,
                Background = request.Background,
                Level = request.Level,
                MaxHp = request.MaxHp,
                ArmorClass = request.ArmorClass,
                Strength = request.Strength,
                Dexterity = request.Dexterity,
                Constitution = request.Constitution,
                Intelligence = request.Intelligence,
                Wisdom = request.Wisdom,
                Charisma = request.Charisma,
                Inventory = request.Inventory ?? [],
                Spells = request.Spells ?? [],
                Skills = request.Skills ?? [],
                Feats = request.Feats ?? []
            };
            await _charactersCollection.InsertOneAsync(characterEntity);
            return characterEntity.ToResponse();
        }

        public async Task<CharacterResponse?> UpdateCharacterAsync(string id, UpdateCharacterRequest request)
        {
            var updateBuilder = Builders<Character>.Update;
            var updateDefinition = new List<UpdateDefinition<Character>>();

            if (request.Name != null)
                updateDefinition.Add(updateBuilder.Set(c => c.Name, request.Name));
            if (request.Race != null)
                updateDefinition.Add(updateBuilder.Set(c => c.Race, request.Race));
            if (request.Class != null)
                updateDefinition.Add(updateBuilder.Set(c => c.Class, request.Class));
            if (request.Background != null)
                updateDefinition.Add(updateBuilder.Set(c => c.Background, request.Background));
            if (request.Level.HasValue)
                updateDefinition.Add(updateBuilder.Set(c => c.Level, request.Level.Value));
            if (request.MaxHp.HasValue)
                updateDefinition.Add(updateBuilder.Set(c => c.MaxHp, request.MaxHp.Value));
            if (request.ArmorClass.HasValue)
                updateDefinition.Add(updateBuilder.Set(c => c.ArmorClass, request.ArmorClass.Value));
            if (request.Strength.HasValue)
                updateDefinition.Add(updateBuilder.Set(c => c.Strength, request.Strength.Value));
            if (request.Dexterity.HasValue)
                updateDefinition.Add(updateBuilder.Set(c => c.Dexterity, request.Dexterity.Value));
            if (request.Constitution.HasValue)
                updateDefinition.Add(updateBuilder.Set(c => c.Constitution, request.Constitution.Value));
            if (request.Intelligence.HasValue)
                updateDefinition.Add(updateBuilder.Set(c => c.Intelligence, request.Intelligence.Value));
            if (request.Wisdom.HasValue)
                updateDefinition.Add(updateBuilder.Set(c => c.Wisdom, request.Wisdom.Value));
            if (request.Charisma.HasValue)
                updateDefinition.Add(updateBuilder.Set(c => c.Charisma, request.Charisma.Value));
            if (request.Inventory != null)
                updateDefinition.Add(updateBuilder.Set(c => c.Inventory, request.Inventory));
            if (request.Spells != null)
                updateDefinition.Add(updateBuilder.Set(c => c.Spells, request.Spells));
            if (request.Skills != null)
                updateDefinition.Add(updateBuilder.Set(c => c.Skills, request.Skills));
            if (request.Feats != null)
                updateDefinition.Add(updateBuilder.Set(c => c.Feats, request.Feats));

            if (updateDefinition.Count == 0)
                return null;

            var result = await _charactersCollection.FindOneAndUpdateAsync(
                character => character.Id == id,
                updateBuilder.Combine(updateDefinition),
                new FindOneAndUpdateOptions<Character> { ReturnDocument = ReturnDocument.After }
            );

            return result?.ToResponse();
        }
    }
}