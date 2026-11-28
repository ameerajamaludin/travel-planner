export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          user_id: string
          nationality: string | null
          age_range: string | null
          gender: string | null
          religion: string | null
          base_currency: string
          onboarding_state: 'pending' | 'completed' | 'skipped'
          revision: number
          created_at: string
          updated_at: string
        }
        Insert: {
          user_id: string
          nationality?: string | null
          age_range?: string | null
          gender?: string | null
          religion?: string | null
          base_currency?: string
          onboarding_state?: 'pending' | 'completed' | 'skipped'
          revision?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          user_id?: string
          nationality?: string | null
          age_range?: string | null
          gender?: string | null
          religion?: string | null
          base_currency?: string
          onboarding_state?: 'pending' | 'completed' | 'skipped'
          revision?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      trips: {
        Row: {
          id: string
          owner_id: string
          name: string
          start_date: string | null
          end_date: string | null
          base_currency: string
          krw_per_base: number | null
          rate_updated_at: string | null
          additional_funds_minor: number
          status: 'active' | 'archived'
          revision: number
          preference_overrides: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          owner_id: string
          name: string
          start_date?: string | null
          end_date?: string | null
          base_currency?: string
          krw_per_base?: number | null
          rate_updated_at?: string | null
          additional_funds_minor?: number
          status?: 'active' | 'archived'
          revision?: number
          preference_overrides?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          owner_id?: string
          name?: string
          start_date?: string | null
          end_date?: string | null
          base_currency?: string
          krw_per_base?: number | null
          rate_updated_at?: string | null
          additional_funds_minor?: number
          status?: 'active' | 'archived'
          revision?: number
          preference_overrides?: Json
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      booking_documents: {
        Row: {
          id: string
          trip_id: string
          owner_id: string
          booking_id: string | null
          filename: string
          object_path: string
          size_bytes: number
          mime: string
          category: string
          source_version: string | null
          content_hash: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          trip_id: string
          owner_id: string
          booking_id?: string | null
          filename: string
          object_path: string
          size_bytes: number
          mime?: string
          category?: string
          source_version?: string | null
          content_hash?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          trip_id?: string
          owner_id?: string
          booking_id?: string | null
          filename?: string
          object_path?: string
          size_bytes?: number
          mime?: string
          category?: string
          source_version?: string | null
          content_hash?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [key: string]: never
    }
    Functions: {
      [key: string]: never
    }
    Enums: {
      [key: string]: never
    }
    CompositeTypes: {
      [key: string]: never
    }
  }
}
