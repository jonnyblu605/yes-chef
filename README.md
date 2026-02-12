# Meal Planner App

A client-side meal planning web application with AI-powered suggestions, featuring your favorite 38 meals and intelligent meal variation generation using OpenAI's GPT-3.5-turbo.

## Features

- **Weekly Meal Planning**: 7-day grid view with drag-and-drop meal assignment
- **Favorites Database**: All 38 of your favorite meals pre-loaded with tags, proteins, and difficulty levels
- **Smart Suggestions**: AI-powered meal variations using OpenAI
- **Freestyle Mode**: Design custom meals based on protein preferences, occasions, and time constraints
- **Save & Load**: Export and import weekly meal plans
- **Material-UI Design**: Clean, responsive interface with beautiful Material Design components

## Tech Stack

- **Frontend**: React 18 + Vite + Material-UI
- **Backend**: Node.js + Express
- **Data Storage**: JSON files
- **AI Service**: OpenAI GPT-3.5-turbo
- **Deployment**: Docker + Docker Compose

## Prerequisites

- Docker and Docker Compose installed
- OpenAI API key (get one at https://platform.openai.com/api-keys)

## Quick Start

### 1. Set up your OpenAI API key

Create a `.env` file in the meal-planner directory:
```bash
cd meal-planner
echo "OPENAI_API_KEY=your_api_key_here" > .env
```

Or set it as an environment variable:
```bash
export OPENAI_API_KEY=your_api_key_here
```

### 2. Build and start the application

```bash
docker-compose up --build
```

### 3. Access the application

- Frontend: http://localhost:8530
- Backend API: http://localhost:80
- Available from any device on your local network via your machine's IP address

## Using the App

1. **Weekly Planner**: Click on any day to assign a meal from your favorites
2. **Favorites Sidebar**: Browse all 38 meals, filter by protein or cuisine, click "Suggest Variations" for AI alternatives
3. **Freestyle Mode**: Fill out the form with protein, occasion, and preferences to get custom AI-generated meal suggestions
4. **Save Plans**: Your weekly plans are automatically saved and persist across sessions

## API Endpoints

- `GET /api/meals` - List all favorite meals
- `GET /api/meals/:id` - Get specific meal details
- `POST /api/meals/:id/variations` - Generate AI variations
- `POST /api/freestyle/generate` - Generate custom meal suggestions
- `GET /api/suggestions/weekly` - Get balanced weekly suggestions
- `POST /api/suggestions/random` - Get random meal
- `GET /api/plans` - List saved weekly plans
- `POST /api/plans` - Save a weekly plan
- `GET /api/health` - Server health check
- `GET /api/health/ai` - AI service status

## Development

### Without Docker

**Backend**:
```bash
cd server
npm install
# Set OPENAI_API_KEY environment variable first
npm run dev
```

**Frontend**:
```bash
cd client
npm install
npm run dev
```

## Data Storage

Your meal plans are stored in `server/data/weekly-plans.json` and persist as long as you don't delete the file.

## Customization

### Adding More Meals
Edit `server/data/favorites.json` to add more favorite meals with this structure:
```json
{
  "id": "unique-meal-id",
  "name": "Meal Name",
  "protein": "Protein Type",
  "cuisine": "Cuisine Type",
  "difficulty": "Easy|Medium|Hard",
  "tags": ["tag1", "tag2"],
  "sides": ["Side Dish 1", "Side Dish 2"]
}
```

### Changing AI Model
You can modify the model in `server/services/openaiService.js`:
- `gpt-3.5-turbo` (default, faster and cheaper)
- `gpt-4` (more detailed suggestions, more expensive)
- `gpt-4-turbo-preview` (latest GPT-4 model)

## File Structure

```
meal-planner/
├── docker-compose.yml          # Orchestrates services
├── .env                        # OpenAI API key (not committed)
├── README.md                   # This file
├── client/                     # React frontend
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── pages/             # Page components
│   │   └── api/               # API client
│   └── Dockerfile
└── server/                     # Node.js backend
    ├── routes/                # API routes
    ├── services/              # OpenAI integration
    ├── data/                  # JSON data files
    └── Dockerfile
```

## Troubleshooting

### AI Not Available
If you see "AI Offline" in the app:
1. Verify your `OPENAI_API_KEY` is set correctly in the `.env` file
2. Check that you have API credits at https://platform.openai.com/settings/organization/billing/overview
3. Restart the containers: `docker-compose down && docker-compose up --build`

### Port Already in Use
If ports 80 or 8530 are already in use:
1. Stop existing services using those ports
2. Or modify the port mappings in `docker-compose.yml`

## API Costs

This app uses OpenAI's API which incurs costs:
- GPT-3.5-turbo: ~$0.002 per 1K tokens (very affordable for this use case)
- Each meal variation/suggestion request uses approximately 500-1000 tokens
- Monitor your usage at https://platform.openai.com/usage

## License

MIT
