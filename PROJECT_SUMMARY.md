# Session AI Marketplace - Project Summary

## Overview
A full-stack marketplace where creators design AI-powered learning sessions using a visual flow editor, and learners purchase and interact with them via intelligent chat.

## Tech Stack
- **Frontend**: Next.js 14, TypeScript, Tailwind CSS, Shadcn UI
- **Flow Editor**: React Flow
- **Backend**: Supabase (Auth, Database, Realtime)
- **AI**: OpenAI GPT-4 (via API)
- **Payments**: Stripe (basic implementation)

## Key Features

### For Creators
1. **Visual Flow Editor**
   - Drag-and-drop interface
   - Node types: Message, User Input, Branching, Quiz
   - Save/load flows with version control
   - Node configuration with LLM toggle

2. **Session Management**
   - Create, edit, delete sessions
   - Set pricing, description, tags
   - Track status (draft/published)

3. **Analytics Dashboard**
   - Total revenue and sales
   - Per-session performance
   - Recent transactions

### For Learners
1. **Marketplace**
   - Browse published sessions
   - View details, pricing, tags
   - Purchase (free sessions work, Stripe pending)

2. **AI Chat**
   - Interactive learning via chat
   - Flow-based progression
   - GPT-4 powered responses
   - Conversation history

3. **My Library**
   - Access purchased sessions
   - Continue learning sessions

## Database Schema

```
profiles (auth users + role)
  ↓
session_ais (marketplace items)
  ↓
session_ai_flows (versioned flows)
  ↓
├─ session_ai_flow_nodes (nodes)
└─ session_ai_flow_edges (connections)

purchases (transactions)
chat_sessions (active learning)
  ↓
chat_messages (conversation history)
```

## Environment Setup

Required API keys:

1. **Supabase** (Free tier available)
   - Create project at supabase.com
   - Run SQL schema from `/supabase/schema.sql`
   - Copy URL and Anon Key

2. **OpenAI** ($5 minimum, ~$0.001/message)
   - Get API key at platform.openai.com
   - Uses GPT-4o-mini by default

3. **Stripe** (Optional for MVP)
   - Test mode keys from stripe.com
   - Currently only free sessions work

## Running Locally

```bash
npm install
cp .env.example .env.local
# Add your API keys to .env.local
npm run dev
```

Visit: http://localhost:3000

## Core Flow

1. **Creator creates session** → Designs flow → Saves
2. **Learner browses marketplace** → Purchases → Opens chat
3. **Chat engine**:
   - Finds start node
   - Displays content (or generates via LLM)
   - Listens for user input
   - Traverses to next node
   - Tracks progress

## Next Steps for Production

1. **Stripe Integration**
   - Checkout session creation
   - Webhook handling
   - Creator payouts

2. **Admin Features**
   - Content moderation
   - User management
   - Analytics dashboard

3. **Testing**
   - Unit tests for flow logic
   - E2E tests for user flows
   - Load testing for chat

4. **Deployment**
   - Deploy to Vercel
   - Configure environment variables
   - Set up monitoring

## Known Limitations (MVP)

- No email verification
- No password reset
- Stripe integration incomplete
- No admin panel
- Limited error handling
- No rate limiting
- Single language (English)

## File Structure Highlights

```
src/
├── app/
│   ├── dashboard/
│   │   ├── creator/         # Creator pages
│   │   ├── learner/         # Learner pages
│   │   └── profile/         # User profile
│   └── (auth)/              # Auth pages
├── components/
│   ├── flow-editor/         # Visual flow editor
│   └── chat/                # Chat interface
└── lib/
    ├── supabase/            # DB client
    └── llm.ts               # OpenAI integration
```

## License
MIT
