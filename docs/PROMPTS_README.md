# Drawma Prompt System

Complete documentation for the drawing prompt database system used in Drawma.

## Overview

Drawma uses a curated database of 200+ drawing prompts stored in Firebase Firestore. Prompts are categorized by difficulty (easy, medium, hard) and tagged with relevant metadata to enable filtering and analytics.

## Quick Start

### View Current Prompts
```bash
# Prompts are stored in:
/src/data/prompts.json
```

### Import Prompts to Firebase
```bash
# Make sure .env is configured with Firebase credentials
npm run seed
```

### Add New Prompts
1. Edit `/src/data/prompts.json`
2. Follow the format in [PROMPT_GUIDELINES.md](./PROMPT_GUIDELINES.md)
3. Run `npm run seed` to import to Firebase

## File Structure

```
drawma/
├── src/
│   ├── data/
│   │   └── prompts.json          # Main prompt database (200 prompts)
│   ├── services/
│   │   └── prompts.ts            # Firebase prompt service
│   └── types/
│       └── index.ts              # TypeScript interfaces
├── scripts/
│   └── seed-prompts.ts           # Firebase import script
└── docs/
    ├── PROMPT_GUIDELINES.md      # Prompt creation standards
    ├── PROMPT_EXAMPLES.md        # Categorized prompt lists
    └── PROMPTS_README.md         # This file
```

## Prompt Data Structure

### JSON Format
```json
{
  "id": "prompt-001",
  "text": "Cat teaching yoga",
  "category": "medium",
  "tags": ["animal", "activity", "funny", "irony"],
  "estimatedDrawTime": 75,
  "popularityScore": 0
}
```

### Firestore Document
```typescript
{
  text: string,              // The prompt text
  category: "easy" | "medium" | "hard",
  tags: string[],            // Array of tags
  estimatedDrawTime: number, // Seconds (20-100)
  popularityScore: number,   // Starts at 0, updated by analytics
  createdAt: Date,          // Auto-generated on import
  updatedAt: Date           // Auto-generated on import
}
```

### TypeScript Interface
```typescript
interface Prompt {
  id: string
  text: string
  category: 'easy' | 'medium' | 'hard'
  tags?: string[]
  estimatedDrawTime?: number
  popularityScore?: number
}
```

## Difficulty Categories

| Category | % of Total | Draw Time | Examples |
|----------|-----------|-----------|----------|
| **Easy** | 25% | 20-50s | Cat, Pizza, Tree, Sun |
| **Medium** | 50% | 50-80s | Dragon, Cat teaching yoga, Astronaut |
| **Hard** | 25% | 80-100s | Time travel, Happiness, Democracy |

### Easy Prompts (50 prompts)
- Simple, common objects
- Recognizable shapes
- Minimal detail required
- Perfect for warm-up rounds

### Medium Prompts (100 prompts)
- Creative combinations
- Specific animals/objects
- Action-based scenarios
- The core of the game experience

### Hard Prompts (50 prompts)
- Abstract concepts
- Emotions and ideas
- Complex scenarios
- Challenge rounds and experienced players

## Tag System

### Available Tags

**Subject Tags**
- `animal` - Creatures of any kind
- `person` - Human characters
- `object` - Inanimate items
- `food` - Edible things
- `nature` - Natural elements
- `building` - Structures
- `vehicle` - Transportation

**Theme Tags**
- `mythical` - Fantasy creatures
- `sci-fi` - Science fiction
- `fantasy` - Fantasy elements
- `modern` - Contemporary
- `historical` - Past eras

**Quality Tags**
- `funny` - Humorous prompts
- `irony` - Ironic combinations
- `creative` - Highly creative
- `abstract` - Abstract concepts
- `combination` - Multiple elements

**Activity Tags**
- `activity` - Action-based
- `sport` - Sports-related
- `occupation` - Job-related
- `scenario` - Situational
- `emotion` - Emotional states

## API Usage

### Import Prompts Service
```typescript
import { getRandomPrompt, getPrompt, getAllPrompts } from '@/services/prompts'
```

### Get Random Prompt
```typescript
// Get any random prompt
const prompt = await getRandomPrompt()

// Get random prompt by difficulty
const easyPrompt = await getRandomPrompt([], 'easy')
const mediumPrompt = await getRandomPrompt([], 'medium')
const hardPrompt = await getRandomPrompt([], 'hard')

// Exclude already used prompts
const usedIds = ['cat', 'dog', 'house']
const newPrompt = await getRandomPrompt(usedIds)
```

### Get Specific Prompt
```typescript
const prompt = await getPrompt('cat-teaching-yoga')
```

### Get Multiple Random Prompts
```typescript
// Get 5 random prompts
const prompts = await getRandomPrompts(5)

// Get 3 easy prompts, excluding used ones
const easyPrompts = await getRandomPrompts(3, usedIds, 'easy')
```

### Get All Prompts
```typescript
// Get all prompts
const allPrompts = await getAllPrompts()

// Get all medium prompts
const mediumPrompts = await getAllPrompts('medium')
```

## Seeding Process

### Prerequisites
1. Firebase project configured
2. Environment variables set in `.env`:
   ```
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   ```

### Run Seed Script
```bash
npm run seed
```

### What the Script Does
1. Loads prompts from `/src/data/prompts.json`
2. Shows distribution statistics
3. Checks for existing prompts (skips duplicates)
4. Imports new prompts in batches (500 per batch)
5. Shows progress and final summary

### Sample Output
```
=== Starting Prompt Seeding ===

✓ Loaded 200 prompts from prompts.json

Prompt Distribution:
  Easy: 50 (25.0%)
  Medium: 100 (50.0%)
  Hard: 50 (25.0%)
  Total: 200

Importing prompts...

  Added 25/200 prompts...
  Added 50/200 prompts...
  ...
  ✓ Committed final batch of 200 prompts

=== Seeding Complete ===

Summary:
  ✓ Added: 200 prompts
  ⊘ Skipped: 0 (already exist)
  ✗ Errors: 0
  Total Processed: 200

✓ Seeding process completed successfully!
```

## Adding New Prompts

### Step-by-Step Guide

1. **Open prompts.json**
   ```bash
   vim src/data/prompts.json
   ```

2. **Add new prompt** (at the end of the array)
   ```json
   {
     "id": "prompt-201",
     "text": "Alien playing chess",
     "category": "medium",
     "tags": ["creature", "activity", "sci-fi", "game"],
     "estimatedDrawTime": 75,
     "popularityScore": 0
   }
   ```

3. **Follow guidelines**
   - Use sequential ID numbers
   - Keep text 1-4 words
   - Choose appropriate difficulty
   - Add 3-5 relevant tags
   - Estimate realistic draw time

4. **Validate JSON**
   ```bash
   # Use a JSON validator or:
   node -e "JSON.parse(require('fs').readFileSync('src/data/prompts.json'))"
   ```

5. **Import to Firebase**
   ```bash
   npm run seed
   ```

6. **Test in game**
   - Play a round with the new prompt
   - Verify it's drawable and fun
   - Adjust difficulty if needed

### Bulk Import

For adding many prompts at once:

1. Create CSV or JSON list
2. Convert to prompts.json format
3. Validate all prompts follow guidelines
4. Run seed script
5. Test sample of new prompts

## Maintenance

### Regular Tasks

**Weekly**
- Monitor skip rates for problematic prompts
- Review player feedback
- Add trending topics (if appropriate)

**Monthly**
- Analyze prompt performance
- Remove consistently skipped prompts
- Add seasonal prompts
- Balance difficulty distribution

**Quarterly**
- Major prompt refresh
- Community suggestion review
- Tag system updates
- Documentation updates

### Analytics to Track

- **Skip Rate**: How often players skip a prompt
- **Success Rate**: How often prompt is guessed correctly
- **Average Draw Time**: Actual time to complete
- **Popularity Score**: Overall player rating
- **Tag Performance**: Success rates by tag

### Removing Prompts

1. Identify low-performing prompts
2. Document reason for removal
3. Remove from `prompts.json`
4. Manually delete from Firestore (or mark as inactive)
5. Update documentation

## Best Practices

### Do's
- ✅ Test every new prompt yourself
- ✅ Maintain balanced difficulty distribution
- ✅ Use diverse themes and subjects
- ✅ Tag prompts accurately
- ✅ Keep prompts family-friendly
- ✅ Document changes

### Don'ts
- ❌ Add copyrighted characters
- ❌ Use offensive or inappropriate content
- ❌ Create duplicate prompts
- ❌ Make prompts too abstract (even for hard mode)
- ❌ Ignore player feedback
- ❌ Forget to test before deploying

## Troubleshooting

### Seed Script Fails
```bash
# Check Firebase credentials
cat .env | grep FIREBASE

# Verify prompts.json is valid JSON
node -e "JSON.parse(require('fs').readFileSync('src/data/prompts.json'))"

# Check Firebase permissions
# Ensure your Firebase user has write access to Firestore
```

### Duplicate Prompts
The seed script automatically skips duplicates based on prompt text. If you see duplicate warnings:
1. Check for similar prompt text
2. Verify IDs match text (for consistency)
3. Manually remove duplicates from Firestore if needed

### Performance Issues
If prompt loading is slow:
1. Check Firestore indexes
2. Verify query optimization
3. Consider caching frequently used prompts
4. Monitor Firebase quota usage

## Future Enhancements

### Planned Features
- [ ] Difficulty auto-adjustment based on player skill
- [ ] AI-generated prompt suggestions
- [ ] Player-submitted prompts (with moderation)
- [ ] Dynamic difficulty balancing
- [ ] Prompt playlists/collections
- [ ] Multi-language support
- [ ] Seasonal auto-rotation
- [ ] Prompt analytics dashboard

### Ideas for Expansion
- **Themed Packs**: Holiday packs, genre packs (sci-fi, fantasy, etc.)
- **Daily Challenges**: Special prompt of the day
- **Community Voting**: Players vote on favorite prompts
- **Custom Prompts**: Players create private prompt sets
- **Achievement System**: Unlock prompts by completing challenges

## Resources

### Documentation
- [PROMPT_GUIDELINES.md](./PROMPT_GUIDELINES.md) - Creation standards
- [PROMPT_EXAMPLES.md](./PROMPT_EXAMPLES.md) - Categorized lists
- [Firebase Docs](https://firebase.google.com/docs/firestore)

### Tools
- [JSON Validator](https://jsonlint.com/)
- [Firestore Console](https://console.firebase.google.com/)
- VS Code extension: Prettier (for JSON formatting)

### Inspiration
- Random object generators
- Pictionary word lists
- Drawing game communities
- Creative writing prompts
- Funny animal combinations

## Support

For questions or issues:
1. Check documentation first
2. Review existing issues
3. Create new issue with:
   - What you tried to do
   - What happened instead
   - Error messages
   - Steps to reproduce

## Contributing

Want to contribute prompts?

1. Read [PROMPT_GUIDELINES.md](./PROMPT_GUIDELINES.md)
2. Fork the repository
3. Add prompts to `prompts.json`
4. Test your prompts
5. Submit pull request with:
   - List of new prompts
   - Reasoning for difficulty category
   - Test results

---

**Last Updated**: 2025-10-27
**Current Prompt Count**: 200
**Difficulty Distribution**: 25% Easy, 50% Medium, 25% Hard
