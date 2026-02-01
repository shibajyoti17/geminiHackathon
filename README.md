# ReadBuddy 📚

**AI-Powered Reading Companion for Dyslexic Learners**

ReadBuddy is an interactive, multimodal reading companion for dyslexic children (ages 7-12) that provides real-time reading support, phoneme feedback, adaptive text display, and gamified practice - powered by Google Gemini 3's speech, vision, and language capabilities.

## 🌟 Features

### Core Features
- **Adaptive Text Reader** - Dyslexia-friendly fonts, adjustable spacing, colors, and text-to-speech
- **Read-Aloud with Feedback** - Children read aloud and receive encouraging, educational feedback
- **Syllable Breakdown** - Click any word to see it broken into syllables
- **Word Practice** - Practice struggling words with tips and phonetic guidance
- **Phoneme Exercises** - Practice specific sounds with example words and sentences
- **Fun Games** - Syllable matching game to reinforce learning
- **Progress Tracking** - Track reading sessions, words mastered, and streaks
- **Achievement System** - Earn badges for reading milestones

### Gemini 3 Integration
- **Multimodal Analysis** - Process speech + text together
- **Real-time Feedback** - Instant, encouraging feedback on reading attempts
- **Adaptive Content** - Generate practice materials tailored to the learner
- **Long Context** - Handle full stories and track session history

## 🚀 Quick Start

### Prerequisites
- Python 3.11+
- Node.js 20+
- Google Gemini API Key

### Backend Setup (using uv - recommended)

```bash
cd backend

# Install uv if you don't have it (blazingly fast Python package manager)
curl -LsSf https://astral.sh/uv/install.sh | sh

# Create virtual environment and install dependencies (super fast!)
uv venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
uv pip install -r requirements.txt

# Set environment variables
export GEMINI_API_KEY=your_api_key_here

# Run the server
uvicorn app.main:app --reload
```

### Alternative: Using pip

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
export GEMINI_API_KEY=your_api_key_here
uvicorn app.main:app --reload
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

### Docker Deployment

```bash
# Set your Gemini API key
export GEMINI_API_KEY=your_api_key_here

# Build and run
docker-compose up --build
```

## 📁 Project Structure

```
readbuddy/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI application
│   │   ├── config.py            # Configuration
│   │   ├── database.py          # Database models
│   │   ├── routers/
│   │   │   ├── reading.py       # Reading endpoints
│   │   │   ├── practice.py      # Practice endpoints
│   │   │   └── progress.py      # Progress/user endpoints
│   │   ├── services/
│   │   │   └── gemini.py        # Gemini AI service
│   │   └── models/
│   │       └── schemas.py       # Pydantic schemas
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── App.jsx              # Main application
│   │   ├── pages/
│   │   │   ├── Home.jsx         # Welcome page
│   │   │   ├── Reading.jsx      # Reading interface
│   │   │   ├── Practice.jsx     # Word practice
│   │   │   ├── Progress.jsx     # Progress tracking
│   │   │   └── Settings.jsx     # Display settings
│   │   ├── components/
│   │   │   └── Layout.jsx       # App layout
│   │   └── services/
│   │       └── api.js           # API client
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

## 🎯 How It Aligns with Judging Criteria

| Criteria | Implementation |
|----------|---------------|
| **Technical Execution (40%)** | Multimodal Gemini integration, structured outputs, real-time speech processing, full-stack application |
| **Innovation (30%)** | Combines "AI Read First" approach with adaptive text, gamified practice, and accessibility-first design |
| **Potential Impact (20%)** | Addresses real need for 15-20% of population with dyslexia, empowers independent reading practice |
| **Presentation (10%)** | Live demo-ready, clear UI, emotional user journey |

## ⚠️ Important Disclaimer

**ReadBuddy is an educational tool to support reading practice. It is NOT a diagnostic or medical tool.**

- Does not diagnose dyslexia or any learning condition
- Does not replace professional educational assessment
- Provides educational support and encouragement only
- Always consult qualified professionals for learning concerns

## 🛠️ Tech Stack

- **Backend**: Python 3.11+, FastAPI, SQLAlchemy, SQLite
- **Package Manager**: uv (blazingly fast Python package manager)
- **Frontend**: React 18, Vite, TailwindCSS, Framer Motion
- **AI**: Google Gemini 3 Pro & Flash
- **Deployment**: Docker, Docker Compose

## 👥 Team

Built for the Gemini Hackathon 2026

## 📄 License

MIT License - See LICENSE file for details

