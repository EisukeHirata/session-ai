# Session AI Marketplace

A marketplace where learners can study via chat-based AI "sessions", and creators can design prompt-based "Session AIs" using a **visual flow editor**, publish them, and sell access.

## Features

### For Learners
- 🎓 Browse and purchase AI learning sessions
- 💬 Interactive chat-based learning
- 📚 Personal library of purchased sessions
- 🔐 Secure authentication (Email/Password, Google OAuth)

### For Creators
- ✏️ Create and edit Session AIs
- 🎨 **Visual Flow Editor** - Design conversation flows with drag & drop
- 📊 Session management dashboard
- 💰 Monetize sessions via Stripe (planned)

### For Admins
- 🛡️ Content moderation (planned)
- 👥 User management (planned)

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, Shadcn UI
- **Visual Editor**: React Flow
- **Backend**: Supabase (Auth, Database, Realtime)
- **Payments**: Stripe (integration pending)
- **State Management**: React hooks & server actions

## Setup

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase account
- Stripe account (for payments, optional for demo)

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd session-ai
```

2. Install dependencies
```bash
npm install
```

3. Set up Supabase
   - Create a new project at [supabase.com](https://supabase.com)
   - Copy your project URL and anon key
   - Run the SQL schema from `supabase/schema.sql` in the Supabase SQL editor

4. Configure environment variables
```bash
cp .env.example .env.local
```

Edit `.env.local` with your credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# OpenAI (required for AI chat responses)
OPENAI_API_KEY=sk-...

# Stripe (optional)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

> **Note**: You need an OpenAI API key for AI-powered chat. Get one at [platform.openai.com](https://platform.openai.com/api-keys)

5. Run the development server
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
src/
├── app/
│   ├── (auth)/              # Authentication pages
│   ├── dashboard/           # Main dashboard
│   │   ├── creator/         # Creator-specific pages
│   │   ├── learner/         # Learner-specific pages
│   │   └── profile/         # User profile
│   └── api/                 # API routes (planned)
├── components/
│   ├── ui/                  # Shadcn UI components
│   ├── flow-editor/         # Visual flow editor
│   └── chat/                # Chat interface
├── lib/
│   └── supabase/            # Supabase client
└── types/
    └── supabase.ts          # Database types
```

## Database Schema

Key tables:
- `profiles` - User profiles with roles (learner/creator/admin)
- `session_ais` - Marketplace sessions
- `session_ai_flows` - Flow versions for each session
- `session_ai_flow_nodes` - Individual nodes in a flow
- `session_ai_flow_edges` - Connections between nodes
- `purchases` - Transaction records
- `chat_sessions` - Active learning sessions
- `chat_messages` - Chat history
- `reviews` - User ratings (planned)

## Visual Flow Editor

The flow editor allows creators to design interactive learning experiences using a node-based interface:

1. **Create a Session** - Navigate to "My Sessions" and click "Create New Session"
2. **Open Flow Editor** - Click "Edit Flow" on your session
3. **Add Nodes** - Use the left panel to add Message, User Input, or other node types
4. **Connect Nodes** - Drag from the bottom handle of one node to the top handle of another
5. **Configure Nodes** - Click a node to edit its content and behavior
6. **Save** - Click "Save Flow" in the top-right corner

### Node Types
- **Message Node** - AI sends a message to the user
- **User Input Node** - Waits for user response

More node types (Branching, Quiz, Checkpoint) are planned.

## Development Status

### ✅ Completed Features (MVP)
- **Authentication** - Email/Password, Google OAuth
- **User Profiles** - Role-based (Learner/Creator/Admin)
- **Visual Flow Editor** - Drag-and-drop node-based design
  - Message nodes (static or AI-powered)
  - User Input nodes
  - Branching nodes (conditional paths)
  - Quiz nodes
- **Flow Logic** - Save/load flows, node traversal during chat
- **Marketplace** - Browse, search, view details
- **Purchase Flow** - Free sessions (Stripe pending for paid)
- **AI Chat** - OpenAI GPT-4 integration with context
- **My Library** - View purchased sessions
- **Creator Analytics** - Revenue, sales stats, session breakdown
- **Chat History** - Persistent conversation storage

### 🚧 In Progress
- Documentation and testing

### 📋 Planned Enhancements
- Full Stripe payment integration
- Admin moderation dashboard
- Email notifications
- Advanced search and filters
- Session reviews and ratings
- More node types (Checkpoint, Summary)
- Multi-language support

## Quick Start Guide

1. **Sign Up** - Create account at `/register` or use Google OAuth
2. **Set Role** - Go to Profile, select "Creator" or "Learner"
3. **As Creator**:
   - Create a session at "My Sessions"
   - Design flow in "Edit Flow"
   - Configure nodes (click to edit)
   - Save flow
   - (Optional) Manually set status to "published" in Supabase
4. **As Learner**:
   - Browse "Marketplace"
   - Purchase/start a session
   - Chat with AI using the designed flow

## API Keys Required

- **Supabase** (Free tier available): Database, Auth, Storage
- **OpenAI** (Paid, ~$0.001/message): AI chat responses

Get your keys:
- Supabase: https://supabase.com
- OpenAI: https://platform.openai.com/api-keys

## Contributing

This is a demo/MVP project. Contributions are welcome!

## License

MIT
