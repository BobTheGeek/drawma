# Drawing Prompt Guidelines

This document outlines the standards and best practices for creating and maintaining drawing prompts for Drawma.

## Table of Contents
- [Overview](#overview)
- [Prompt Quality Standards](#prompt-quality-standards)
- [Difficulty Categories](#difficulty-categories)
- [Tagging System](#tagging-system)
- [Adding New Prompts](#adding-new-prompts)
- [Testing Prompts](#testing-prompts)
- [Common Mistakes](#common-mistakes)

## Overview

Drawma is a multiplayer drawing and guessing party game. The quality of prompts directly impacts player experience. Good prompts are:
- **Drawable**: Can be visually represented in 30-90 seconds
- **Clear**: Immediately understandable to players
- **Entertaining**: Fun, creative, or funny
- **Family-friendly**: Appropriate for all ages
- **Diverse**: Varied subjects and themes

## Prompt Quality Standards

### Must-Have Characteristics

1. **Visual Clarity**
   - Must be something that can be drawn
   - Should be recognizable when sketched
   - Avoid overly abstract concepts (unless categorized as "hard")

2. **Length**
   - Keep it short: 1-4 words maximum
   - Exceptions allowed for funny combinations ("Cat teaching yoga")

3. **Appropriateness**
   - No offensive, violent, or adult content
   - No copyrighted characters or brand names
   - No political or controversial topics (except abstract concepts like "Democracy" in hard mode)

4. **Creativity**
   - Mix familiar objects with creative combinations
   - Encourage humor and imagination
   - Make players smile when they see the prompt

### Examples of Good Prompts

**Simple & Clear**
- "Tree" - Everyone knows what a tree looks like
- "Pizza" - Universally recognizable
- "Cat" - Simple, drawable animal

**Creative Combinations**
- "Cat teaching yoga" - Funny visual, two elements combined
- "Robot baking cookies" - Unexpected pairing
- "Dragon afraid of heights" - Ironic and humorous

**Abstract but Drawable**
- "Time travel" - Can be shown with clocks, portals, time machines
- "Happiness" - Can be represented through facial expressions, rainbows, etc.
- "Social media" - Can use phones, likes, connections

### Examples of Bad Prompts

**Too Abstract**
- "The color blue" - Not a drawable concept
- "Tuesday" - No clear visual
- "Democracy without context" - Too vague for most players

**Text-Based**
- "Write the alphabet" - This is writing, not drawing
- "Your name" - Not a drawing challenge

**Too Specific/Technical**
- "Carburetor assembly" - Too technical
- "Mitochondria with labeled parts" - Too specific
- "The Mona Lisa" - Specific artwork is unfair

**Offensive/Inappropriate**
- Any violent, sexual, or discriminatory content
- Brand names or copyrighted characters
- Political figures or controversial topics

## Difficulty Categories

### Easy (25% of prompts)
**Target Draw Time**: 20-50 seconds

Simple, recognizable objects that most people can draw and guess quickly.

**Characteristics:**
- Single, common objects
- Basic shapes
- Widely known
- Minimal detail needed

**Examples:**
- Animals: Cat, Dog, Fish, Bird
- Objects: House, Car, Tree, Sun
- Food: Apple, Pizza, Ice cream
- Nature: Cloud, Flower, Rainbow

**When to use Easy:**
Use for warm-up rounds, beginner-friendly games, or when you need quick rounds.

### Medium (50% of prompts)
**Target Draw Time**: 50-80 seconds

More complex subjects, combinations, or scenarios that require more thought.

**Characteristics:**
- Two elements combined
- Action-based prompts
- More specific animals/objects
- Creative scenarios

**Examples:**
- Combinations: "Cat teaching yoga", "Robot baking cookies"
- Specific animals: Penguin, Octopus, Giraffe
- Scenarios: "Pirate doing laundry", "Astronaut walking dog"
- Fantasy: Dragon, Unicorn, Wizard

**When to use Medium:**
The bulk of your prompts should be medium difficulty - challenging but achievable.

### Hard (25% of prompts)
**Target Draw Time**: 80-100 seconds

Abstract concepts, complex scenarios, or challenging creative interpretations.

**Characteristics:**
- Abstract concepts
- Emotions and feelings
- Complex combinations
- Requires creative interpretation

**Examples:**
- Emotions: Happiness, Anxiety, Nostalgia
- Concepts: Time travel, Democracy, Gravity
- Experiences: "Monday morning feeling", "Traffic jam"
- Meta: "Dream within dream", "Reverse gravity city"

**When to use Hard:**
Use sparingly for experienced players or challenge rounds. These create memorable moments.

## Tagging System

Tags help organize and filter prompts. Use relevant tags from these categories:

### Subject Tags
- **animal**: Any creature (Cat, Dragon, Alien)
- **person**: Human characters (Chef, Astronaut, Wizard)
- **object**: Inanimate things (Car, Book, Crown)
- **food**: Edible items (Pizza, Apple, Taco)
- **nature**: Natural elements (Tree, Cloud, Volcano)
- **building**: Structures (House, Castle, Lighthouse)
- **vehicle**: Transportation (Car, Rocket, Skateboard)

### Theme Tags
- **mythical**: Fantasy creatures (Dragon, Unicorn, Mermaid)
- **sci-fi**: Science fiction (Robot, Alien, Spaceship)
- **fantasy**: Fantasy elements (Wizard, Magic, Castle)
- **modern**: Contemporary themes (Social media, Smartphone)
- **historical**: Past eras (Pharaoh, Pirate, Samurai)

### Quality Tags
- **funny**: Humorous prompts (Vampire dentist, Sloth racing)
- **irony**: Ironic combinations (Dragon afraid of heights)
- **creative**: Highly creative prompts (Underwater tea party)
- **abstract**: Abstract concepts (Time, Happiness, Democracy)
- **combination**: Two or more elements merged

### Activity Tags
- **activity**: Action-based (Teaching, Baking, Running)
- **sport**: Sports-related (Basketball, Surfing, Racing)
- **occupation**: Job-related (Chef, Detective, Firefighter)
- **scenario**: Situational (Wedding, Traffic jam, First day)

### Mood Tags
- **emotion**: Emotional states (Happy, Anxious, Excited)
- **sensory**: Sensory experiences (Smell, Taste, Touch)

## Adding New Prompts

### Step 1: Brainstorm
Generate ideas across different categories:
- Browse random object generators
- Think of funny combinations
- Consider everyday scenarios
- Explore abstract concepts
- Mix categories (animal + occupation, food + activity)

### Step 2: Validate
Ask yourself:
- [ ] Can this be drawn in under 90 seconds?
- [ ] Is it clear and understandable?
- [ ] Is it appropriate for all ages?
- [ ] Is it unique (not already in database)?
- [ ] Would players enjoy drawing/guessing this?

### Step 3: Categorize
Assign difficulty based on:
- **Easy**: Single common object, basic shape
- **Medium**: Combination, action, or specific subject
- **Hard**: Abstract concept or complex scenario

### Step 4: Tag
Add 3-5 relevant tags that describe:
- What it is (animal, object, person)
- Theme (fantasy, sci-fi, modern)
- Quality (funny, creative, ironic)

### Step 5: Add to JSON
Edit `/src/data/prompts.json`:

```json
{
  "id": "prompt-XXX",
  "text": "Your prompt text",
  "category": "easy|medium|hard",
  "tags": ["tag1", "tag2", "tag3"],
  "estimatedDrawTime": 60,
  "popularityScore": 0
}
```

**ID Format**: Sequential (prompt-001, prompt-002, etc.)
**Draw Time**: Estimate in seconds (20-100)
**Popularity**: Start at 0 (updated by game analytics)

## Testing Prompts

Before adding prompts to production:

### Self-Test
1. Try drawing it yourself in the estimated time
2. Show the drawing to someone - can they guess it?
3. Ask: "Would I enjoy this prompt in a game?"

### Playtest
- Test new prompts in actual games
- Gather feedback from players
- Track success rate (% of correct guesses)
- Adjust difficulty category if needed

### Analytics
Monitor:
- **Skip rate**: How often players skip this prompt
- **Success rate**: How often it's guessed correctly
- **Time to guess**: Average time to successful guess
- **Player feedback**: Comments and reactions

## Common Mistakes

### Mistake 1: Too Vague
**Bad**: "Something round"
**Good**: "Pizza" or "Basketball"

**Why**: Vague prompts frustrate players

### Mistake 2: Too Specific
**Bad**: "iPhone 15 Pro Max"
**Good**: "Smartphone"

**Why**: Specific details are hard to convey in drawings

### Mistake 3: Text-Dependent
**Bad**: "The word 'love' in cursive"
**Good**: "Love" (draw hearts, couples, etc.)

**Why**: Drawing games should focus on images, not text

### Mistake 4: Impossible Combinations
**Bad**: "The smell of purple"
**Good**: "Purple flowers"

**Why**: Some abstractions are too abstract even for hard mode

### Mistake 5: Cultural Specificity
**Bad**: "Thanksgiving dinner" (US-specific)
**Better**: "Turkey dinner"

**Why**: Keep prompts globally understandable when possible

### Mistake 6: Duplicate Concepts
Check existing prompts before adding similar ones:
- "Car" vs "Automobile" - Use one
- "Happy" vs "Happiness" - Consider different categories
- "Cat" vs "Kitten" - Add both if meaningfully different

## Maintenance

### Regular Reviews
- **Monthly**: Review skip rates and success rates
- **Quarterly**: Add new seasonal or trending prompts
- **Annually**: Remove poorly performing prompts

### Balance Check
Ensure distribution:
- 25% Easy, 50% Medium, 25% Hard (approximate)
- Diverse tags (not 50 animal prompts)
- Mix of simple and creative prompts
- Seasonal variety

### Community Input
- Allow players to suggest prompts
- Vote on favorite/least favorite prompts
- Crowdsource creative combinations

## Resources

### Inspiration Sources
- Random object generators
- Funny animal+action combinations
- Abstract art concepts
- Common sayings and idioms
- Everyday scenarios
- "What if?" scenarios (What if dragons were scared of heights?)

### Tools
- Thesaurus for variations
- Image search to verify recognizability
- Playtest with friends/family
- Analytics dashboard for performance

## Conclusion

Great prompts make great games. Invest time in curating high-quality, diverse, entertaining prompts that will delight players and create memorable gaming moments.

**Remember**: When in doubt, test it out. Draw it yourself and see if it's fun!
