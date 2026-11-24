# Pastel Sketchbook

A non-profit project that converts collective learning into shared wealth through automated content creation and long-term investment.

## Vision

Pastel Sketchbook reimagines education as **production**. Learners study language (or other skills) while simultaneously creating monetizable educational content. Revenue from that content flows into a shared investment fund, compounding over decades into generational wealth for the entire community.

**Model**: Language learning + content automation → YouTube revenue → ETF investments → long-term compounding growth

## Repository Structure

This is a monorepo containing multiple applications:

```
pastel-sketchbook/
├── homepage/           # Landing page & primary app (React + TanStack Router + Vite)
├── wiki/               # LLM-maintained knowledge base (videos, tags, details)
├── .github/            # GitHub workflows
└── README.md          # This file
```

### App #1: Homepage

The landing page for Pastel Sketchbook. It features:
- **Hero section**: Project overview
- **SparkAI**: Interactive AI-powered idea generator
- **Growth chart**: Compound growth visualization
- **Showcase**: Video gallery of community content
- **Philosophy**: Core values and learning approach

**Tech Stack**:
- React 19.2.6
- TanStack Router 1.170.6
- Vite 8.0.14
- TypeScript 6.0.3
- Tailwind CSS 4.3.0
- Three.js 0.184 (React Three Fiber + Drei)
- Recharts 3.8.1
- framer-motion 12.40
- Google GenAI SDK 2.6
- Zod 4.4
- Biome 2.4 (formatting/linting)
- `bun:test` + Happy DOM (testing)

**Location**: `homepage/`

## Getting Started

### Prerequisites
- [Bun](https://bun.sh) (runtime and package manager)
- Node.js 18+ (if not using Bun)

### Installation

```bash
# Clone the repository
git clone https://github.com/pastel-sketchbook/pastelsketchbook.git
cd pastel-sketchbook

# Navigate to the homepage app
cd homepage

# Install dependencies
bun install
```

### Environment Setup

1. Copy the environment template:
```bash
cp homepage/.env.example homepage/.env.local
```

2. Add your API keys to `homepage/.env.local`:
```env
VITE_GEMINI_API_KEY=your-google-genai-api-key
VITE_GEMINI_API_MODEL=gemini-3-flash-preview
VITE_YOUTUBE_API_KEY=your-youtube-api-key
```

### Run Development Server

```bash
cd homepage
bun run dev
```

Server runs on `http://localhost:3000`

### Build for Production

```bash
cd homepage
bun run build
bun run preview
```

## Key Features

### SparkAI
An interactive AI idea generator that uses Google Generative AI to brainstorm content ideas. Results are persisted to localStorage for later reference.

### Growth Visualization
Interactive Recharts visualization showing compound growth projections at 7% annual returns over 30 years.

### Video Showcase
Gallery of community-created educational videos with filtering and search capabilities.

### Responsive Design
Mobile-first design with the "60:30:10" color rule:
- 60% primary (off-white background, dark green text)
- 30% secondary (medium green, tan accents)
- 10% accent (terracotta, yellow highlights)

## Project Architecture

### Core Concept

1. **Learning Phase**: Community members study language/skill in structured cohorts
2. **Production Phase**: Learners create educational content about what they learn
3. **Monetization Phase**: Content published to YouTube, generates revenue
4. **Investment Phase**: Revenue automatically invested in low-cost index ETFs
5. **Compounding Phase**: Fund grows over 30 years into generational wealth

### Financial Model

- **Time Horizon**: 30 years
- **Target Annual Revenue**: $100K+ per year (scales with community)
- **Investment Vehicle**: Low-cost index ETFs (S&P 500, Total World Stock)
- **Expected Returns**: 7-8% annually
- **Projected Growth**: $3M in contributions → $7-10M+ with compounding

## Development

### Code Quality

Run the complete quality check before committing:

```bash
cd homepage
bun run check:all
```

This runs:
- **Format check** (Biome)
- **Linting** (Biome)
- **Type check** (`bun check`)
- **Tests** with coverage (`bun:test`)

### Code Formatting

```bash
cd homepage
bun run format          # Format all files
bun run format:check     # Check without changes
bun run lint:fix        # Fix linting issues
```

**Style Guide**:
- Single quotes for strings
- No semicolons (as needed)
- 2-space indentation
- 100-character line width
- Uses Biome for enforcement

### Testing

```bash
cd homepage
bun run test            # Run tests once
bun test --watch        # Watch mode
bun run test:run        # Run once (CI alias)
bun run test:coverage   # Coverage report
bun run check           # Type check with Bun
```

## Documentation

### Project Plans
- **Pastel_Sketchbook_Actionable_Plans.md** - Detailed strategic plan with timelines and metrics
- **TODO.md** - Active feature tracking and completed work

### Developer Documentation
- **homepage/AGENTS.md** - Complete developer guide with patterns and conventions
- **homepage/README.md** - Homepage app-specific documentation
- **homepage/docs/** - API patterns, error handling, code splitting

## Deployment

The homepage is deployed on Vercel. **Do not deploy automatically** — always ask before deploying to production.

To deploy manually:
```bash
cd homepage
bun run deploy:vercel
```

## Security

- API keys managed via environment variables
- YouTube API calls server-side only (never exposed to client)
- Input validation with Zod schemas
- Error boundaries prevent cascading failures
- Rate limiting on YouTube API (60 requests/minute)

See `homepage/docs/archives/SECURITY_AUDIT.md` for detailed security review.

## Legal Status

Pastel Sketchbook is organized as a 501(c)(3) non-profit organization (pending verification).

## Contributing

This is an active development project. See **CONTRIBUTING.md** (coming soon) for guidelines.

## License

MIT — see [LICENSE](LICENSE).

## Contact

For questions or to join the community, visit the homepage at [pastelsketchbook.com](https://pastelsketchbook.com) or open an issue on GitHub.

