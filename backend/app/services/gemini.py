"""Gemini AI Service - Core AI integration for ReadBuddy."""
import google.generativeai as genai
import json
import base64
from typing import Optional

from app.config import get_settings

settings = get_settings()


class GeminiService:
    """Service for interacting with Google Gemini API."""
    
    def __init__(self):
        """Initialize Gemini client."""
        genai.configure(api_key=settings.gemini_api_key)
        
        # Configure generation settings for faster, dyslexia-friendly responses
        generation_config = genai.GenerationConfig(
            temperature=0.7,  # Lower for more consistent output
            top_p=0.9,
            top_k=40,
            max_output_tokens=512,  # Shorter responses = faster
            candidate_count=1  # Single response only
        )
        
        # Use Gemma 3 4B (smaller, faster) instead of 12B
        # 4B is much faster and still good for simple educational content
        self.pro_model = genai.GenerativeModel(
            'gemma-3-4b-it',
            generation_config=generation_config
        )
        
        # Use Gemma 3 4B for all responses - faster inference
        self.flash_model = genai.GenerativeModel(
            'gemma-3-4b-it',
            generation_config=generation_config
        )
    
    async def analyze_reading(
        self,
        audio_base64: str,
        expected_text: str
    ) -> dict:
        """
        Analyze read-aloud audio and compare to expected text.
        Provides educational feedback, NOT diagnostic assessment.
        """
        prompt = f"""You are a friendly, encouraging reading assistant for children learning to read.
        
IMPORTANT: You are providing EDUCATIONAL SUPPORT, not a diagnostic assessment. 
Your feedback should be encouraging and helpful, never clinical or judgmental.

The child was asked to read this text:
"{expected_text}"

Based on their reading attempt, analyze and provide feedback in the following JSON format:
{{
    "words_analyzed": <number of words in text>,
    "words_correct": <estimated words read correctly>,
    "words_struggled": <words they had difficulty with>,
    "accuracy_percentage": <percentage as float>,
    "word_feedback": [
        {{
            "word": "<word>",
            "status": "correct|struggled|skipped",
            "phonemes": ["<phoneme1>", "<phoneme2>"],
            "suggestion": "<friendly tip if struggled>"
        }}
    ],
    "encouragement": "<warm, specific encouragement message>",
    "practice_suggestions": ["<suggestion1>", "<suggestion2>"]
}}

Guidelines for feedback:
- Be warm and encouraging - celebrate effort
- For struggled words, break into syllables and sounds
- Suggest fun ways to practice, not drills
- Use phrases like "Let's practice together!" not "You need to work on..."
- Remember: Every attempt is progress!

Analyze the reading and respond with ONLY the JSON object."""

        try:
            # In production, we'd process actual audio
            # For hackathon MVP, we'll simulate based on text complexity
            response = await self._generate_content(self.pro_model, prompt)
            result = self._parse_json_response(response)
            
            # Add disclaimer
            result["disclaimer"] = "This is educational feedback to support reading practice, not a diagnostic assessment."
            
            return result
        except Exception as e:
            # Return encouraging fallback
            return self._get_fallback_analysis(expected_text)
    
    async def adapt_text(self, text: str, difficulty: str) -> dict:
        """Adapt text for dyslexic-friendly reading."""
        prompt = f"""You are a reading accessibility expert helping make text easier for dyslexic readers.

Original text:
"{text}"

Difficulty level: {difficulty}

Provide adaptations in this JSON format:
{{
    "adapted_text": "<same text with simpler alternatives for hard words in parentheses>",
    "syllable_breakdown": {{
        "<difficult_word>": ["syl", "la", "bles"]
    }},
    "difficult_words": ["<word1>", "<word2>"],
    "definitions": {{
        "<word>": "<simple, kid-friendly definition>"
    }}
}}

Guidelines:
- Break down words with 3+ syllables
- Identify words with tricky letter patterns (b/d, p/q, silent letters)
- Keep definitions simple and relatable for children
- Suggest simpler synonyms where helpful

Respond with ONLY the JSON object."""

        try:
            response = await self._generate_content(self.flash_model, prompt)
            return self._parse_json_response(response)
        except Exception as e:
            return {
                "adapted_text": text,
                "syllable_breakdown": {},
                "difficult_words": [],
                "definitions": {}
            }
    
    async def get_word_practice(self, word: str) -> dict:
        """Get practice materials for a specific word."""
        prompt = f"""You are a friendly reading tutor helping a child learn the word: "{word}"

Create practice materials in this JSON format:
{{
    "phonetic": "<phonetic spelling like 'BUT-er-fly'>",
    "syllables": ["<syl1>", "<syl2>"],
    "example_sentence": "<simple, fun sentence using the word>",
    "encouragement": "<warm, specific encouragement>",
    "tips": [
        "<tip1 for remembering/reading this word>",
        "<tip2>"
    ]
}}

Guidelines:
- Make the example sentence fun and relatable for kids (ages 7-12)
- Tips should be memorable tricks, not boring rules
- Use analogies kids understand
- Be enthusiastic and supportive!

Respond with ONLY the JSON object."""

        try:
            response = await self._generate_content(self.flash_model, prompt)
            return self._parse_json_response(response)
        except Exception as e:
            return {
                "phonetic": word.upper(),
                "syllables": [word],
                "example_sentence": f"I can read the word {word}!",
                "encouragement": f"You're doing great learning '{word}'! Keep it up! 🌟",
                "tips": ["Sound it out slowly", "Look for smaller words inside"]
            }
    
    async def get_phoneme_exercise(self, phoneme: str) -> dict:
        """Get exercises for practicing a specific phoneme/sound."""
        # Ultra-short prompt for speed
        prompt = f"""JSON for sound "{phoneme}":
{{
    "example_words": ["<word1>", "<word2>", "<word3>", "<word4>"],
    "practice_sentence": "<fun sentence>"
}}

Use common words with '{phoneme}' sound. Fun sentence. JSON only."""

        try:
            response = await self._generate_content(self.flash_model, prompt)
            return self._parse_json_response(response)
        except Exception as e:
            return {
                "example_words": ["example", "words", "here", "too"],
                "practice_sentence": f"Let's practice the '{phoneme}' sound together!"
            }
    
    async def create_word_match_game(self, words: list[str]) -> dict:
        """Create a word matching game."""
        if not words:
            words = ["cat", "dog", "sun", "tree"]
        
        prompt = f"""Create a word matching game for these words: {words[:8]}

Provide in this JSON format:
{{
    "pairs": [
        {{
            "word": "<word>",
            "match": "<simple definition or emoji hint>",
            "hint": "<optional extra clue>"
        }}
    ]
}}

Guidelines:
- Use simple, clear definitions kids understand
- Include fun emoji hints where appropriate
- Make it engaging and achievable

Respond with ONLY the JSON object."""

        try:
            response = await self._generate_content(self.flash_model, prompt)
            return self._parse_json_response(response)
        except Exception as e:
            return {
                "pairs": [
                    {"word": w, "match": f"Match for {w}", "hint": "Think about it!"}
                    for w in words[:8]
                ]
            }
    
    async def generate_practice_words(self, difficulty: str = "intermediate", count: int = 6) -> list:
        """Generate fresh practice words optimized for dyslexic learners."""
        # Simplified prompt for faster response
        prompt = f"""Generate {count} dyslexia-friendly words for {difficulty} readers.

JSON format:
{{
    "words": [
        {{
            "word": "<word>",
            "syllables": ["<syl1>", "<syl2>"],
            "phonetic": "<simple phonetic>",
            "example_sentence": "<short sentence>",
            "tips": ["<tip1>", "<tip2>"]
        }}
    ]
}}

Dyslexia-friendly rules:
- Use high-frequency, concrete words
- Clear syllable boundaries
- Avoid similar-looking words (b/d, p/q)
- Short, simple sentences
- 2 practical tips max
- No complex phonetic symbols

JSON only."""

        try:
            response = await self._generate_content(self.flash_model, prompt)
            result = self._parse_json_response(response)
            return result.get("words", [])
        except Exception as e:
            print(f"✗ Failed to generate practice words: {str(e)}")
            return []
    
    async def generate_encouragement(self, context: str) -> str:
        """Generate contextual encouragement for the learner."""
        prompt = f"""Generate a short, warm encouragement message for a child learning to read.
Context: {context}

Guidelines:
- Be specific to the context
- Be warm and genuine
- Keep it brief (1-2 sentences)
- Include an emoji

Respond with just the encouragement message."""

        try:
            response = await self._generate_content(self.flash_model, prompt)
            return response.text.strip()
        except Exception:
            return "You're doing amazing! Every word you read is a step forward! 🌟"
    
    async def answer_reading_question(self, question: str, context: str = None) -> dict:
        """Answer educational questions about reading."""
        context_info = f"\nThe reader is currently working with this text: {context}" if context else ""
        
        prompt = f"""You are a friendly, helpful reading assistant for children ages 7-12.
        
A child has asked: "{question}"{context_info}

Provide a helpful, encouraging answer in this JSON format:
{{
    "answer": "<clear, age-appropriate answer>",
    "follow_up_questions": ["<question 1>", "<question 2>"]
}}

Guidelines:
- Use simple words a child can understand
- Be encouraging and supportive
- If asked about medical/diagnostic topics, gently redirect to general reading help
- Suggest follow-up questions they might want to explore

Respond with ONLY the JSON object."""

        try:
            response = await self._generate_content(self.flash_model, prompt)
            return self._parse_json_response(response)
        except Exception:
            return {
                "answer": "That's a great question! Reading is all about practice. The more you read, the better you get! Would you like to try reading something together?",
                "follow_up_questions": ["Can you help me with a word?", "What story should I read next?"]
            }
    
    async def explain_word(self, word: str, context: str = None) -> dict:
        """Explain a word in a kid-friendly way."""
        context_info = f" (used in: {context})" if context else ""
        
        prompt = f"""Explain the word "{word}"{context_info} for a child learning to read.

Provide in this JSON format:
{{
    "meaning": "<simple, 1-2 sentence explanation>",
    "example_sentence": "<fun example sentence using the word>",
    "syllables": ["<syl1>", "<syl2>"],
    "memory_tips": ["<tip to remember the word>"]
}}

Guidelines:
- Use simple words in the explanation
- Make the example sentence fun or relatable
- Give helpful memory tricks

Respond with ONLY the JSON object."""

        try:
            response = await self._generate_content(self.flash_model, prompt)
            return self._parse_json_response(response)
        except Exception:
            return {
                "meaning": f"'{word}' is a word you're learning!",
                "example_sentence": f"I can read the word {word}!",
                "syllables": [word],
                "memory_tips": ["Sound it out slowly, one part at a time."]
            }
    
    async def generate_story(self, difficulty: str = "beginner", topic: str = None, word_count_target: int = None) -> dict:
        """Generate a custom reading story based on difficulty and optional topic."""
        import random
        
        # Set word count based on difficulty
        if not word_count_target:
            word_count_map = {
                "beginner": 30,
                "intermediate": 50,
                "advanced": 80
            }
            word_count_target = word_count_map.get(difficulty, 30)
        
        # Add variety suggestions to ensure unique stories each time
        variety_elements = [
            "Use a different setting each time",
            "Include a unique character name",
            "Focus on a different emotion or lesson",
            "Use varied sentence structures",
            "Include unexpected but age-appropriate elements"
        ]
        variety_hint = random.choice(variety_elements)
        
        topic_instruction = f" Topic: {topic}." if topic else ""
        
        # Simplified prompt for speed
        prompt = f"""Write a {word_count_target}-word story for {difficulty} readers.{topic_instruction}

JSON:
{{
    "title": "<title>",
    "content": "<story>",
    "word_count": <count>,
    "themes": ["<theme1>", "<theme2>"],
    "key_vocabulary": ["<word1>", "<word2>", "<word3>"]
}}

Rules for {difficulty}:
"""
        
        if difficulty == "beginner":
            prompt += """- Use simple, common words (3-5 letters mostly)
- Short sentences (5-8 words)
- Repetition is good for learning
- Clear, concrete concepts
- Present tense preferred"""
        elif difficulty == "intermediate":
            prompt += """- Mix of simple and moderate words (some 6-8 letter words)
- Varied sentence length (6-12 words)
- Some descriptive language
- Simple past and present tense
- Clear story structure with beginning, middle, end"""
        else:  # advanced
            prompt += """- More complex vocabulary
- Longer, varied sentences
- Descriptive and expressive language
- Multiple tenses
- More developed plot or concept"""
        
        prompt += """

Make the story:
- Engaging and age-appropriate for children 7-12
- Positive and encouraging
- Fun or interesting to read
- Complete (with proper ending)
- ORIGINAL and different from typical stories

Respond with ONLY the JSON object."""

        try:
            # Use flash model instead of pro model due to quota limits
            response = await self._generate_content(self.flash_model, prompt)
            result = self._parse_json_response(response)
            
            # Log successful generation
            print(f"✓ Generated story: '{result.get('title')}' for {difficulty} level, topic: {topic}")
            return result
            
        except Exception as e:
            # Log the error for debugging
            print(f"✗ Story generation failed: {str(e)}")
            print(f"  Difficulty: {difficulty}, Topic: {topic}")
            
            # Fallback story with error indicator
            fallback_stories = {
                "beginner": {
                    "title": "The Happy Day",
                    "content": "The sun was up. Sam was happy. He ran to play. The day was good. Sam had fun all day long.",
                    "word_count": 25,
                    "themes": ["happiness", "play"],
                    "key_vocabulary": ["happy", "play", "fun"],
                    "_is_fallback": True
                },
                "intermediate": {
                    "title": "The Secret Path",
                    "content": "Emma found a path in the woods. She followed it carefully. The path led to a beautiful stream. Fish swam in the clear water. Emma smiled and sat down to watch them play.",
                    "word_count": 38,
                    "themes": ["adventure", "nature"],
                    "key_vocabulary": ["path", "carefully", "beautiful", "stream"],
                    "_is_fallback": True
                },
                "advanced": {
                    "title": "The Inventor's Dream",
                    "content": "Leo had always dreamed of creating something extraordinary. In his small workshop, surrounded by gears and tools, he worked tirelessly on his invention. One evening, as the stars appeared, his machine finally whirred to life. It was a device that could turn drawings into real objects. Leo's imagination had become reality.",
                    "word_count": 56,
                    "themes": ["creativity", "perseverance", "imagination"],
                    "key_vocabulary": ["extraordinary", "tirelessly", "invention", "imagination"]
                }
            }
            return fallback_stories.get(difficulty, fallback_stories["beginner"])
    
    async def _generate_content(self, model, prompt: str):
        """Generate content from Gemini model."""
        response = model.generate_content(prompt)
        return response
    
    def _parse_json_response(self, response) -> dict:
        """Parse JSON from Gemini response."""
        text = response.text.strip()
        
        # Remove markdown code blocks if present
        if text.startswith("```json"):
            text = text[7:]
        if text.startswith("```"):
            text = text[3:]
        if text.endswith("```"):
            text = text[:-3]
        
        return json.loads(text.strip())
    
    def _get_fallback_analysis(self, expected_text: str) -> dict:
        """Get fallback analysis when API fails."""
        words = expected_text.split()
        return {
            "words_analyzed": len(words),
            "words_correct": len(words),
            "words_struggled": 0,
            "accuracy_percentage": 100.0,
            "word_feedback": [
                {"word": w, "status": "correct", "phonemes": None, "suggestion": None}
                for w in words[:5]
            ],
            "encouragement": "Great effort! Keep practicing and you'll get even better! 🌟",
            "practice_suggestions": [
                "Try reading the text again slowly",
                "Practice sounding out each word"
            ],
            "disclaimer": "This is educational feedback to support reading practice, not a diagnostic assessment."
        }

