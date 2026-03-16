import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Database = {
  public: {
    Tables: {
      user_profile: {
        Row: {
          id: string
          plan: string
          created_at: string
        }
        Insert: {
          id: string
          plan?: string
          created_at?: string
        }
        Update: {
          id?: string
          plan?: string
          created_at?: string
        }
      }
      usage: {
        Row: {
          user_id: string
          period: string
          requests: number
          updated_at: string
        }
        Insert: {
          user_id: string
          period: string
          requests?: number
          updated_at?: string
        }
        Update: {
          user_id?: string
          period?: string
          requests?: number
          updated_at?: string
        }
      }
    }
  }
}
