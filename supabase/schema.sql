-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Create Enum for User Roles
create type user_role as enum ('learner', 'creator', 'admin');

-- Create Profiles Table
create table public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  display_name text,
  avatar_url text,
  bio text,
  role user_role default 'learner'::user_role,
  stripe_account_id text, -- For creators
  interests text[], -- For learners
  expertise text[], -- For creators
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on Profiles
alter table public.profiles enable row level security;

create policy "Public profiles are viewable by everyone."
  on public.profiles for select
  using ( true );

create policy "Users can insert their own profile."
  on public.profiles for insert
  with check ( auth.uid() = id );

create policy "Users can update own profile."
  on public.profiles for update
  using ( auth.uid() = id );

-- Create Session AIs Table
create table public.session_ais (
  id uuid default uuid_generate_v4() primary key,
  creator_id uuid references public.profiles(id) not null,
  title text not null,
  slug text unique,
  short_description text,
  description text,
  language text default 'en',
  level text,
  categories text[],
  tags text[],
  price_cents integer default 0,
  currency text default 'usd',
  status text default 'draft' check (status in ('draft', 'published', 'unlisted')),
  model_name text default 'gpt-4o',
  current_flow_version_id uuid, -- Will reference session_ai_flows
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on Session AIs
alter table public.session_ais enable row level security;

create policy "Published sessions are viewable by everyone."
  on public.session_ais for select
  using ( status = 'published' );

create policy "Creators can view own sessions."
  on public.session_ais for select
  using ( auth.uid() = creator_id );

create policy "Creators can insert own sessions."
  on public.session_ais for insert
  with check ( auth.uid() = creator_id );

create policy "Creators can update own sessions."
  on public.session_ais for update
  using ( auth.uid() = creator_id );

-- Create Session AI Flows Table
create table public.session_ai_flows (
  id uuid default uuid_generate_v4() primary key,
  session_ai_id uuid references public.session_ais(id) on delete cascade not null,
  name text,
  description text,
  version integer default 1,
  is_active boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on Flows
alter table public.session_ai_flows enable row level security;

create policy "Creators can view own flows."
  on public.session_ai_flows for select
  using ( exists ( select 1 from public.session_ais where id = session_ai_flows.session_ai_id and creator_id = auth.uid() ) );

create policy "Creators can insert own flows."
  on public.session_ai_flows for insert
  with check ( exists ( select 1 from public.session_ais where id = session_ai_flows.session_ai_id and creator_id = auth.uid() ) );

create policy "Creators can update own flows."
  on public.session_ai_flows for update
  using ( exists ( select 1 from public.session_ais where id = session_ai_flows.session_ai_id and creator_id = auth.uid() ) );

-- Create Session AI Flow Nodes Table
create table public.session_ai_flow_nodes (
  id uuid default uuid_generate_v4() primary key,
  flow_id uuid references public.session_ai_flows(id) on delete cascade not null,
  type text not null, -- message, user_input, branch, quiz, checkpoint
  title text,
  config jsonb default '{}'::jsonb,
  position_x numeric default 0,
  position_y numeric default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on Nodes
alter table public.session_ai_flow_nodes enable row level security;

create policy "Creators can view own nodes."
  on public.session_ai_flow_nodes for select
  using ( exists ( select 1 from public.session_ai_flows f join public.session_ais s on f.session_ai_id = s.id where f.id = session_ai_flow_nodes.flow_id and s.creator_id = auth.uid() ) );

create policy "Creators can insert own nodes."
  on public.session_ai_flow_nodes for insert
  with check ( exists ( select 1 from public.session_ai_flows f join public.session_ais s on f.session_ai_id = s.id where f.id = session_ai_flow_nodes.flow_id and s.creator_id = auth.uid() ) );

create policy "Creators can update own nodes."
  on public.session_ai_flow_nodes for update
  using ( exists ( select 1 from public.session_ai_flows f join public.session_ais s on f.session_ai_id = s.id where f.id = session_ai_flow_nodes.flow_id and s.creator_id = auth.uid() ) );

create policy "Creators can delete own nodes."
  on public.session_ai_flow_nodes for delete
  using ( exists ( select 1 from public.session_ai_flows f join public.session_ais s on f.session_ai_id = s.id where f.id = session_ai_flow_nodes.flow_id and s.creator_id = auth.uid() ) );


-- Create Session AI Flow Edges Table
create table public.session_ai_flow_edges (
  id uuid default uuid_generate_v4() primary key,
  flow_id uuid references public.session_ai_flows(id) on delete cascade not null,
  source_node_id uuid references public.session_ai_flow_nodes(id) on delete cascade not null,
  target_node_id uuid references public.session_ai_flow_nodes(id) on delete cascade not null,
  condition jsonb, -- For branching logic
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on Edges
alter table public.session_ai_flow_edges enable row level security;

create policy "Creators can view own edges."
  on public.session_ai_flow_edges for select
  using ( exists ( select 1 from public.session_ai_flows f join public.session_ais s on f.session_ai_id = s.id where f.id = session_ai_flow_edges.flow_id and s.creator_id = auth.uid() ) );

create policy "Creators can insert own edges."
  on public.session_ai_flow_edges for insert
  with check ( exists ( select 1 from public.session_ai_flows f join public.session_ais s on f.session_ai_id = s.id where f.id = session_ai_flow_edges.flow_id and s.creator_id = auth.uid() ) );

create policy "Creators can update own edges."
  on public.session_ai_flow_edges for update
  using ( exists ( select 1 from public.session_ai_flows f join public.session_ais s on f.session_ai_id = s.id where f.id = session_ai_flow_edges.flow_id and s.creator_id = auth.uid() ) );

create policy "Creators can delete own edges."
  on public.session_ai_flow_edges for delete
  using ( exists ( select 1 from public.session_ai_flows f join public.session_ais s on f.session_ai_id = s.id where f.id = session_ai_flow_edges.flow_id and s.creator_id = auth.uid() ) );

-- Create Purchases Table
create table public.purchases (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) not null,
  session_ai_id uuid references public.session_ais(id) not null,
  stripe_checkout_session_id text,
  amount_cents integer not null,
  currency text default 'usd',
  status text default 'completed',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on Purchases
alter table public.purchases enable row level security;

create policy "Users can view own purchases."
  on public.purchases for select
  using ( auth.uid() = user_id );

-- Create Chat Sessions Table
create table public.chat_sessions (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) not null,
  session_ai_id uuid references public.session_ais(id) not null,
  title text,
  last_message_at timestamp with time zone default timezone('utc'::text, now()),
  current_node_id uuid references public.session_ai_flow_nodes(id),
  progress_state jsonb default '{}'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on Chat Sessions
alter table public.chat_sessions enable row level security;

create policy "Users can view own chat sessions."
  on public.chat_sessions for select
  using ( auth.uid() = user_id );

create policy "Users can insert own chat sessions."
  on public.chat_sessions for insert
  with check ( auth.uid() = user_id );

create policy "Users can update own chat sessions."
  on public.chat_sessions for update
  using ( auth.uid() = user_id );

-- Create Chat Messages Table
create table public.chat_messages (
  id uuid default uuid_generate_v4() primary key,
  chat_session_id uuid references public.chat_sessions(id) on delete cascade not null,
  role text not null check (role in ('user', 'assistant', 'system')),
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on Chat Messages
alter table public.chat_messages enable row level security;

create policy "Users can view own chat messages."
  on public.chat_messages for select
  using ( exists ( select 1 from public.chat_sessions where id = chat_messages.chat_session_id and user_id = auth.uid() ) );

create policy "Users can insert own chat messages."
  on public.chat_messages for insert
  with check ( exists ( select 1 from public.chat_sessions where id = chat_messages.chat_session_id and user_id = auth.uid() ) );

-- Create Reviews Table
create table public.reviews (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) not null,
  session_ai_id uuid references public.session_ais(id) not null,
  rating integer check (rating >= 1 and rating <= 5),
  comment text,
  is_visible boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on Reviews
alter table public.reviews enable row level security;

create policy "Reviews are viewable by everyone."
  on public.reviews for select
  using ( is_visible = true );

create policy "Users can insert own reviews."
  on public.reviews for insert
  with check ( auth.uid() = user_id );

-- Function to handle new user signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url');
  return new;
end;
$$ language plpgsql security definer;

-- Trigger for new user signup
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
