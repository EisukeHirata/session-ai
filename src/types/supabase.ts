export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          display_name: string | null
          avatar_url: string | null
          bio: string | null
          role: 'learner' | 'creator' | 'admin'
          stripe_account_id: string | null
          interests: string[] | null
          expertise: string[] | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          display_name?: string | null
          avatar_url?: string | null
          bio?: string | null
          role?: 'learner' | 'creator' | 'admin'
          stripe_account_id?: string | null
          interests?: string[] | null
          expertise?: string[] | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          display_name?: string | null
          avatar_url?: string | null
          bio?: string | null
          role?: 'learner' | 'creator' | 'admin'
          stripe_account_id?: string | null
          interests?: string[] | null
          expertise?: string[] | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_id_fkey"
            columns: ["id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      session_ais: {
        Row: {
          id: string
          creator_id: string
          title: string
          slug: string | null
          short_description: string | null
          description: string | null
          language: string
          level: string | null
          categories: string[] | null
          tags: string[] | null
          price_cents: number
          currency: string
          status: 'draft' | 'published' | 'unlisted'
          model_name: string
          current_flow_version_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          creator_id: string
          title: string
          slug?: string | null
          short_description?: string | null
          description?: string | null
          language?: string
          level?: string | null
          categories?: string[] | null
          tags?: string[] | null
          price_cents?: number
          currency?: string
          status?: 'draft' | 'published' | 'unlisted'
          model_name?: string
          current_flow_version_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          creator_id?: string
          title?: string
          slug?: string | null
          short_description?: string | null
          description?: string | null
          language?: string
          level?: string | null
          categories?: string[] | null
          tags?: string[] | null
          price_cents?: number
          currency?: string
          status?: 'draft' | 'published' | 'unlisted'
          model_name?: string
          current_flow_version_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "session_ais_creator_id_fkey"
            columns: ["creator_id"]
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      session_ai_flows: {
        Row: {
          id: string
          session_ai_id: string
          name: string | null
          description: string | null
          version: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          session_ai_id: string
          name?: string | null
          description?: string | null
          version?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          session_ai_id?: string
          name?: string | null
          description?: string | null
          version?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "session_ai_flows_session_ai_id_fkey"
            columns: ["session_ai_id"]
            referencedRelation: "session_ais"
            referencedColumns: ["id"]
          }
        ]
      }
      session_ai_flow_nodes: {
        Row: {
          id: string
          flow_id: string
          type: string
          title: string | null
          config: Json
          position_x: number
          position_y: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          flow_id: string
          type: string
          title?: string | null
          config?: Json
          position_x?: number
          position_y?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          flow_id?: string
          type?: string
          title?: string | null
          config?: Json
          position_x?: number
          position_y?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "session_ai_flow_nodes_flow_id_fkey"
            columns: ["flow_id"]
            referencedRelation: "session_ai_flows"
            referencedColumns: ["id"]
          }
        ]
      }
      session_ai_flow_edges: {
        Row: {
          id: string
          flow_id: string
          source_node_id: string
          target_node_id: string
          condition: Json | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          flow_id: string
          source_node_id: string
          target_node_id: string
          condition?: Json | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          flow_id?: string
          source_node_id?: string
          target_node_id?: string
          condition?: Json | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "session_ai_flow_edges_flow_id_fkey"
            columns: ["flow_id"]
            referencedRelation: "session_ai_flows"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_ai_flow_edges_source_node_id_fkey"
            columns: ["source_node_id"]
            referencedRelation: "session_ai_flow_nodes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_ai_flow_edges_target_node_id_fkey"
            columns: ["target_node_id"]
            referencedRelation: "session_ai_flow_nodes"
            referencedColumns: ["id"]
          }
        ]
      }
      purchases: {
        Row: {
          id: string
          user_id: string
          session_ai_id: string
          stripe_checkout_session_id: string | null
          amount_cents: number
          currency: string
          status: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          session_ai_id: string
          stripe_checkout_session_id?: string | null
          amount_cents: number
          currency?: string
          status?: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          session_ai_id?: string
          stripe_checkout_session_id?: string | null
          amount_cents?: number
          currency?: string
          status?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchases_session_ai_id_fkey"
            columns: ["session_ai_id"]
            referencedRelation: "session_ais"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchases_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      chat_sessions: {
        Row: {
          id: string
          user_id: string
          session_ai_id: string
          title: string | null
          last_message_at: string | null
          current_node_id: string | null
          progress_state: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          session_ai_id: string
          title?: string | null
          last_message_at?: string | null
          current_node_id?: string | null
          progress_state?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          session_ai_id?: string
          title?: string | null
          last_message_at?: string | null
          current_node_id?: string | null
          progress_state?: Json
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_sessions_session_ai_id_fkey"
            columns: ["session_ai_id"]
            referencedRelation: "session_ais"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_sessions_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      chat_messages: {
        Row: {
          id: string
          chat_session_id: string
          role: 'user' | 'assistant' | 'system'
          content: string
          created_at: string
        }
        Insert: {
          id?: string
          chat_session_id: string
          role: 'user' | 'assistant' | 'system'
          content: string
          created_at?: string
        }
        Update: {
          id?: string
          chat_session_id?: string
          role?: 'user' | 'assistant' | 'system'
          content?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_chat_session_id_fkey"
            columns: ["chat_session_id"]
            referencedRelation: "chat_sessions"
            referencedColumns: ["id"]
          }
        ]
      }
      reviews: {
        Row: {
          id: string
          user_id: string
          session_ai_id: string
          rating: number
          comment: string | null
          is_visible: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          session_ai_id: string
          rating: number
          comment?: string | null
          is_visible?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          session_ai_id?: string
          rating?: number
          comment?: string | null
          is_visible?: boolean
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_session_ai_id_fkey"
            columns: ["session_ai_id"]
            referencedRelation: "session_ais"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      user_role: 'learner' | 'creator' | 'admin'
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
