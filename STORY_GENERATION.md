# 📚 Dynamic Story Generation Feature

## Overview

Stories are no longer static! ReadBuddy now generates **custom, AI-powered stories** tailored to each difficulty level and topic preference.

## Features Added

### 1. **Generate Custom Stories** 
Create fresh stories on-demand using Gemini AI

### 2. **Topic Selection**
Choose from 10+ topics including:
- 🐾 Animals
- 🗺️ Adventure  
- 👫 Friendship
- 🌳 Nature
- 🚀 Space
- ⚽ Sports
- ✨ Magic
- 👨‍👩‍👧 Family
- 📚 School
- 🍂 Seasons

### 3. **Difficulty Levels**
- **Beginner**: Simple words, short sentences (~30 words)
- **Intermediate**: Mixed vocabulary, varied sentences (~50 words)
- **Advanced**: Complex vocabulary, longer narratives (~80 words)

## API Endpoints

### Generate a New Story
```http
POST /api/reading/generate-story
```

**Parameters:**
- `difficulty` (optional): "beginner", "intermediate", or "advanced" (default: "beginner")
- `topic` (optional): Story theme (e.g., "animals", "space", "friendship")
- `word_count` (optional): Target word count (overrides difficulty default)

**Example Request:**
```bash
curl -X POST "http://localhost:8000/api/reading/generate-story?difficulty=intermediate&topic=space"
```

**Example Response:**
```json
{
  "success": true,
  "story": {
    "title": "Journey to the Stars",
    "content": "Luna loved looking at the night sky. She dreamed of visiting distant planets...",
    "word_count": 48,
    "themes": ["space", "dreams", "exploration"],
    "key_vocabulary": ["planet", "telescope", "astronaut", "galaxy"]
  },
  "message": "📚 Here's a fresh intermediate story just for you!",
  "tip": "Take your time reading. Every new story helps you learn! 🌟"
}
```

### Get Story Topic Suggestions
```http
GET /api/reading/story-topics
```

**Response:**
```json
{
  "topics": [
    {
      "name": "Animals",
      "emoji": "🐾",
      "examples": ["cats", "dogs", "birds", "ocean animals"]
    },
    ...
  ],
  "tip": "Pick a topic you're interested in - reading is more fun when you love the story! 🎉"
}
```

### Get Static Sample Texts (Still Available)
```http
GET /api/reading/sample-texts?difficulty=beginner
```

## Usage Examples

### Generate a Simple Animal Story
```bash
curl -X POST "http://localhost:8000/api/reading/generate-story?difficulty=beginner&topic=animals"
```

### Generate an Advanced Adventure Story
```bash
curl -X POST "http://localhost:8000/api/reading/generate-story?difficulty=advanced&topic=adventure&word_count=100"
```

### Get Topic Ideas
```bash
curl "http://localhost:8000/api/reading/story-topics"
```

## Frontend Integration

To integrate in the React frontend:

```javascript
// Get topics
const topics = await fetch('http://localhost:8000/api/reading/story-topics')
  .then(r => r.json());

// Generate a story
const story = await fetch('http://localhost:8000/api/reading/generate-story?difficulty=intermediate&topic=space', {
  method: 'POST'
}).then(r => r.json());

console.log(story.story.title);    // "Journey to the Stars"
console.log(story.story.content);  // Story text
```

## Benefits

✅ **Unlimited Content**: Never run out of reading material  
✅ **Personalized**: Stories match the child's interests  
✅ **Adaptive**: AI adjusts complexity to reading level  
✅ **Engaging**: Fresh content keeps learners motivated  
✅ **Educational**: Each story includes key vocabulary to learn  

## How It Works

1. **User selects** difficulty level and optional topic
2. **Gemini AI generates** a custom story following specific guidelines:
   - Age-appropriate content (7-12 years)
   - Difficulty-appropriate vocabulary and sentence structure
   - Engaging narrative with clear beginning, middle, and end
   - Positive, encouraging themes
3. **Story is returned** with metadata (word count, themes, key vocabulary)
4. **Child reads** the fresh, personalized content

## Fallback

If AI generation fails, the system provides pre-written fallback stories to ensure uninterrupted reading practice.

## Try It Now!

1. Visit http://localhost:8000/docs
2. Find the `/api/reading/generate-story` endpoint
3. Click "Try it out"
4. Set parameters and click "Execute"
5. See your custom story generated in real-time!

---

**Note**: The stories are generated using Gemini 1.5 Pro for high-quality, creative content tailored to each child's reading level.
