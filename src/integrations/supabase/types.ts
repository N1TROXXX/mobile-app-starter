export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      accounts: {
        Row: {
          created_at: string
          household_id: string
          id: string
          name: string
          opening_balance_minor: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          household_id?: string
          id?: string
          name: string
          opening_balance_minor?: number
        }
        Update: {
          created_at?: string
          household_id?: string
          id?: string
          name?: string
          opening_balance_minor?: number
        }
        Relationships: [
          {
            foreignKeyName: "accounts_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      attachments: {
        Row: {
          created_at: string
          created_by: string
          household_id: string
          id: string
          mime_type: string
          name: string
          parent_id: string
          parent_kind: string
          path: string
          size_bytes: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string
          household_id?: string
          id?: string
          mime_type: string
          name: string
          parent_id: string
          parent_kind: string
          path: string
          size_bytes: number
        }
        Update: {
          created_at?: string
          created_by?: string
          household_id?: string
          id?: string
          mime_type?: string
          name?: string
          parent_id?: string
          parent_kind?: string
          path?: string
          size_bytes?: number
        }
        Relationships: [
          {
            foreignKeyName: "attachments_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      authorized_adults: {
        Row: {
          email: string
        }
        ComputedFields: never
        Insert: {
          email: string
        }
        Update: {
          email?: string
        }
        Relationships: []
      }
      bills: {
        Row: {
          account_id: string | null
          amount_minor: number
          category_id: string | null
          created_at: string
          due_on: string
          household_id: string
          id: string
          name: string
          paid_on: string | null
          recurring_id: string | null
          transaction_id: string | null
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          amount_minor: number
          category_id?: string | null
          created_at?: string
          due_on: string
          household_id?: string
          id?: string
          name: string
          paid_on?: string | null
          recurring_id?: string | null
          transaction_id?: string | null
        }
        Update: {
          account_id?: string | null
          amount_minor?: number
          category_id?: string | null
          created_at?: string
          due_on?: string
          household_id?: string
          id?: string
          name?: string
          paid_on?: string | null
          recurring_id?: string | null
          transaction_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bills_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bills_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bills_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bills_recurring_id_fkey"
            columns: ["recurring_id"]
            isOneToOne: false
            referencedRelation: "recurring_rules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bills_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          color: string
          created_at: string
          household_id: string
          id: string
          kind: string
          monthly_budget_minor: number | null
          name: string
          system_key: string | null
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          household_id?: string
          id?: string
          kind?: string
          monthly_budget_minor?: number | null
          name?: string
          system_key?: string | null
        }
        Update: {
          color?: string
          created_at?: string
          household_id?: string
          id?: string
          kind?: string
          monthly_budget_minor?: number | null
          name?: string
          system_key?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "categories_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      cooking_history: {
        Row: {
          completed_at: string | null
          household_id: string
          id: string
          image_path: string
          note: string
          rating: number | null
          recipe_id: string | null
          step: number
          timers: NonNullable<Json>
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          household_id?: string
          id?: string
          image_path?: string
          note?: string
          rating?: number | null
          recipe_id?: string | null
          step?: number
          timers?: NonNullable<Json>
          title: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          completed_at?: string | null
          household_id?: string
          id?: string
          image_path?: string
          note?: string
          rating?: number | null
          recipe_id?: string | null
          step?: number
          timers?: NonNullable<Json>
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cooking_history_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cooking_history_recipe_id_fkey"
            columns: ["recipe_id"]
            isOneToOne: false
            referencedRelation: "recipes"
            referencedColumns: ["id"]
          },
        ]
      }
      documents: {
        Row: {
          created_at: string
          expires_on: string | null
          household_id: string
          id: string
          kind: string
          mime_type: string
          name: string
          note: string
          size_bytes: number
          storage_path: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_on?: string | null
          household_id?: string
          id?: string
          kind?: string
          mime_type?: string
          name: string
          note?: string
          size_bytes?: number
          storage_path: string
        }
        Update: {
          created_at?: string
          expires_on?: string | null
          household_id?: string
          id?: string
          kind?: string
          mime_type?: string
          name?: string
          note?: string
          size_bytes?: number
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "documents_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      event_comments: {
        Row: {
          body: string
          created_at: string
          event_id: string
          household_id: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          event_id: string
          household_id?: string
          id?: string
          user_id?: string
        }
        Update: {
          body?: string
          created_at?: string
          event_id?: string
          household_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_comments_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_comments_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          all_day: boolean
          assignee_user_id: string | null
          category: string
          color: string
          created_at: string
          created_by: string | null
          end_date: string | null
          end_time: string | null
          exceptions: NonNullable<Json>
          household_id: string
          id: string
          location: string
          map_url: string
          notes: string
          on_date: string
          owner_user_id: string | null
          recur_until: string | null
          recurrence: string
          reminders: number[]
          scope: string
          start_time: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          all_day?: boolean
          assignee_user_id?: string | null
          category?: string
          color?: string
          created_at?: string
          created_by?: string | null
          end_date?: string | null
          end_time?: string | null
          exceptions?: NonNullable<Json>
          household_id?: string
          id?: string
          location?: string
          map_url?: string
          notes?: string
          on_date: string
          owner_user_id?: string | null
          recur_until?: string | null
          recurrence?: string
          reminders?: number[]
          scope?: string
          start_time?: string | null
          title: string
        }
        Update: {
          all_day?: boolean
          assignee_user_id?: string | null
          category?: string
          color?: string
          created_at?: string
          created_by?: string | null
          end_date?: string | null
          end_time?: string | null
          exceptions?: NonNullable<Json>
          household_id?: string
          id?: string
          location?: string
          map_url?: string
          notes?: string
          on_date?: string
          owner_user_id?: string | null
          recur_until?: string | null
          recurrence?: string
          reminders?: number[]
          scope?: string
          start_time?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "events_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      family_dates: {
        Row: {
          created_at: string
          household_id: string
          id: string
          kind: string
          member_id: string | null
          on_date: string
          title: string
          yearly: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          household_id?: string
          id?: string
          kind?: string
          member_id?: string | null
          on_date: string
          title: string
          yearly?: boolean
        }
        Update: {
          created_at?: string
          household_id?: string
          id?: string
          kind?: string
          member_id?: string | null
          on_date?: string
          title?: string
          yearly?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "family_dates_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "family_dates_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "family_members"
            referencedColumns: ["id"]
          },
        ]
      }
      family_members: {
        Row: {
          birth_on: string | null
          created_at: string
          household_id: string
          id: string
          name: string
          notes: string
          relation: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          birth_on?: string | null
          created_at?: string
          household_id?: string
          id?: string
          name: string
          notes?: string
          relation?: string
          user_id?: string | null
        }
        Update: {
          birth_on?: string | null
          created_at?: string
          household_id?: string
          id?: string
          name?: string
          notes?: string
          relation?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "family_members_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      household_invites: {
        Row: {
          created_at: string
          email: string
          household_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          household_id?: string
          id?: string
        }
        Update: {
          created_at?: string
          email?: string
          household_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "household_invites_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      household_members: {
        Row: {
          created_at: string
          household_id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          household_id: string
          role?: string
          user_id: string
        }
        Update: {
          created_at?: string
          household_id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "household_members_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      households: {
        Row: {
          created_at: string
          id: string
          name: string
          pregnancy_due_on: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name?: string
          pregnancy_due_on?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          pregnancy_due_on?: string | null
        }
        Relationships: []
      }
      ingredients: {
        Row: {
          aliases: string
          household_id: string
          id: string
          name: string
          name_ka: string
          name_sv: string
          source: string
          substitute: string
        }
        ComputedFields: never
        Insert: {
          aliases?: string
          household_id?: string
          id?: string
          name: string
          name_ka?: string
          name_sv?: string
          source?: string
          substitute?: string
        }
        Update: {
          aliases?: string
          household_id?: string
          id?: string
          name?: string
          name_ka?: string
          name_sv?: string
          source?: string
          substitute?: string
        }
        Relationships: [
          {
            foreignKeyName: "ingredients_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      letters: {
        Row: {
          body: string
          created_at: string
          deliver_at: string | null
          household_id: string
          id: string
          opened_at: string | null
          recipient_id: string
          sender_id: string
          stationery: string
          status: string
          title: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          created_at?: string
          deliver_at?: string | null
          household_id?: string
          id?: string
          opened_at?: string | null
          recipient_id: string
          sender_id?: string
          stationery?: string
          status?: string
          title?: string
        }
        Update: {
          body?: string
          created_at?: string
          deliver_at?: string | null
          household_id?: string
          id?: string
          opened_at?: string | null
          recipient_id?: string
          sender_id?: string
          stationery?: string
          status?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "letters_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      meal_plan_items: {
        Row: {
          created_at: string
          household_id: string
          id: string
          on_date: string
          recipe_id: string | null
          servings: number
          slot: string
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          household_id?: string
          id?: string
          on_date: string
          recipe_id?: string | null
          servings?: number
          slot?: string
          title?: string
        }
        Update: {
          created_at?: string
          household_id?: string
          id?: string
          on_date?: string
          recipe_id?: string | null
          servings?: number
          slot?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "meal_plan_items_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meal_plan_items_recipe_id_fkey"
            columns: ["recipe_id"]
            isOneToOne: false
            referencedRelation: "recipes"
            referencedColumns: ["id"]
          },
        ]
      }
      notes: {
        Row: {
          body: string
          created_at: string
          household_id: string
          id: string
          kind: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          created_at?: string
          household_id?: string
          id?: string
          kind?: string
          title?: string
          updated_at?: string
        }
        Update: {
          body?: string
          created_at?: string
          household_id?: string
          id?: string
          kind?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "notes_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          available_at: string
          created_at: string
          household_id: string
          id: string
          kind: string
          read_at: string | null
          reference_id: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          available_at?: string
          created_at?: string
          household_id?: string
          id?: string
          kind: string
          read_at?: string | null
          reference_id?: string | null
          title?: string
          user_id: string
        }
        Update: {
          available_at?: string
          created_at?: string
          household_id?: string
          id?: string
          kind?: string
          read_at?: string | null
          reference_id?: string | null
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string
          language: string
          theme: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string
          language?: string
          theme?: string
          user_id: string
        }
        Update: {
          created_at?: string
          display_name?: string
          language?: string
          theme?: string
          user_id?: string
        }
        Relationships: []
      }
      recipe_feedback: {
        Row: {
          favorite: boolean
          household_id: string
          id: string
          note: string
          rating: number | null
          recipe_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          favorite?: boolean
          household_id?: string
          id?: string
          note?: string
          rating?: number | null
          recipe_id: string
          user_id?: string
        }
        Update: {
          favorite?: boolean
          household_id?: string
          id?: string
          note?: string
          rating?: number | null
          recipe_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "recipe_feedback_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipe_feedback_recipe_id_fkey"
            columns: ["recipe_id"]
            isOneToOne: false
            referencedRelation: "recipes"
            referencedColumns: ["id"]
          },
        ]
      }
      recipes: {
        Row: {
          allergens: string
          archived: boolean
          category: string
          cook_minutes: number
          created_at: string
          created_by: string
          cuisine: string
          description: string
          difficulty: string
          equipment: string
          external_id: string | null
          fasting: boolean
          household_id: string
          id: string
          image_path: string
          ingredients: NonNullable<Json>
          prep_minutes: number
          region: string
          servings: number
          source_name: string
          source_url: string
          steps: NonNullable<Json>
          title: string
          title_ka: string
          title_sv: string
          vegetarian: boolean
          verification: string
          verified_on: string | null
          video_url: string
        }
        ComputedFields: never
        Insert: {
          allergens?: string
          archived?: boolean
          category?: string
          cook_minutes?: number
          created_at?: string
          created_by?: string
          cuisine?: string
          description?: string
          difficulty?: string
          equipment?: string
          external_id?: string | null
          fasting?: boolean
          household_id?: string
          id?: string
          image_path?: string
          ingredients?: NonNullable<Json>
          prep_minutes?: number
          region?: string
          servings?: number
          source_name?: string
          source_url?: string
          steps?: NonNullable<Json>
          title: string
          title_ka?: string
          title_sv?: string
          vegetarian?: boolean
          verification?: string
          verified_on?: string | null
          video_url?: string
        }
        Update: {
          allergens?: string
          archived?: boolean
          category?: string
          cook_minutes?: number
          created_at?: string
          created_by?: string
          cuisine?: string
          description?: string
          difficulty?: string
          equipment?: string
          external_id?: string | null
          fasting?: boolean
          household_id?: string
          id?: string
          image_path?: string
          ingredients?: NonNullable<Json>
          prep_minutes?: number
          region?: string
          servings?: number
          source_name?: string
          source_url?: string
          steps?: NonNullable<Json>
          title?: string
          title_ka?: string
          title_sv?: string
          vegetarian?: boolean
          verification?: string
          verified_on?: string | null
          video_url?: string
        }
        Relationships: [
          {
            foreignKeyName: "recipes_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      recurring_rules: {
        Row: {
          account_id: string | null
          active: boolean
          amount_minor: number
          category_id: string | null
          created_at: string
          frequency: string
          household_id: string
          id: string
          kind: string
          name: string
          next_on: string
          owner_user_id: string | null
          scope: string
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          active?: boolean
          amount_minor: number
          category_id?: string | null
          created_at?: string
          frequency?: string
          household_id?: string
          id?: string
          kind: string
          name: string
          next_on: string
          owner_user_id?: string | null
          scope?: string
        }
        Update: {
          account_id?: string | null
          active?: boolean
          amount_minor?: number
          category_id?: string | null
          created_at?: string
          frequency?: string
          household_id?: string
          id?: string
          kind?: string
          name?: string
          next_on?: string
          owner_user_id?: string | null
          scope?: string
        }
        Relationships: [
          {
            foreignKeyName: "recurring_rules_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recurring_rules_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recurring_rules_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_links: {
        Row: {
          category: string
          created_at: string
          created_by: string
          household_id: string
          id: string
          note: string
          title: string
          url: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          created_by?: string
          household_id?: string
          id?: string
          note?: string
          title: string
          url: string
        }
        Update: {
          category?: string
          created_at?: string
          created_by?: string
          household_id?: string
          id?: string
          note?: string
          title?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_links_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      savings_goals: {
        Row: {
          created_at: string
          household_id: string
          id: string
          name: string
          saved_minor: number
          target_minor: number
          target_on: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          household_id?: string
          id?: string
          name: string
          saved_minor?: number
          target_minor: number
          target_on?: string | null
        }
        Update: {
          created_at?: string
          household_id?: string
          id?: string
          name?: string
          saved_minor?: number
          target_minor?: number
          target_on?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "savings_goals_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      shopping_history: {
        Row: {
          household_id: string
          id: string
          item_id: string | null
          name: string
          purchased_at: string
          purchased_by: string
          quantity: number
          unit: string
        }
        ComputedFields: never
        Insert: {
          household_id?: string
          id?: string
          item_id?: string | null
          name: string
          purchased_at?: string
          purchased_by?: string
          quantity: number
          unit?: string
        }
        Update: {
          household_id?: string
          id?: string
          item_id?: string | null
          name?: string
          purchased_at?: string
          purchased_by?: string
          quantity?: number
          unit?: string
        }
        Relationships: [
          {
            foreignKeyName: "shopping_history_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shopping_history_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "shopping_items"
            referencedColumns: ["id"]
          },
        ]
      }
      shopping_items: {
        Row: {
          category: string
          checked_at: string | null
          created_at: string
          created_by: string | null
          household_id: string
          id: string
          link: string
          list_id: string
          name: string
          name_ka: string
          name_sv: string
          note: string
          position: number
          price_minor: number | null
          purchased_by: string | null
          quantity: number
          revision: number
          unit: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          checked_at?: string | null
          created_at?: string
          created_by?: string | null
          household_id?: string
          id?: string
          link?: string
          list_id: string
          name: string
          name_ka?: string
          name_sv?: string
          note?: string
          position?: number
          price_minor?: number | null
          purchased_by?: string | null
          quantity?: number
          revision?: number
          unit?: string
        }
        Update: {
          category?: string
          checked_at?: string | null
          created_at?: string
          created_by?: string | null
          household_id?: string
          id?: string
          link?: string
          list_id?: string
          name?: string
          name_ka?: string
          name_sv?: string
          note?: string
          position?: number
          price_minor?: number | null
          purchased_by?: string | null
          quantity?: number
          revision?: number
          unit?: string
        }
        Relationships: [
          {
            foreignKeyName: "shopping_items_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shopping_items_list_id_fkey"
            columns: ["list_id"]
            isOneToOne: false
            referencedRelation: "shopping_lists"
            referencedColumns: ["id"]
          },
        ]
      }
      shopping_lists: {
        Row: {
          archived: boolean
          created_at: string
          household_id: string
          id: string
          name: string
          position: number
          store: string
          system_key: string | null
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          created_at?: string
          household_id?: string
          id?: string
          name?: string
          position?: number
          store?: string
          system_key?: string | null
        }
        Update: {
          archived?: boolean
          created_at?: string
          household_id?: string
          id?: string
          name?: string
          position?: number
          store?: string
          system_key?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shopping_lists_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      shopping_mutations: {
        Row: {
          created_at: string
          household_id: string
          id: string
          result: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          household_id?: string
          id: string
          result: NonNullable<Json>
          user_id?: string
        }
        Update: {
          created_at?: string
          household_id?: string
          id?: string
          result?: NonNullable<Json>
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shopping_mutations_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      shopping_products: {
        Row: {
          category: string
          household_id: string
          id: string
          name: string
          name_key: string
          price_minor: number | null
          times_added: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          household_id?: string
          id?: string
          name: string
          name_key: string
          price_minor?: number | null
          times_added?: number
          updated_at?: string
        }
        Update: {
          category?: string
          household_id?: string
          id?: string
          name?: string
          name_key?: string
          price_minor?: number | null
          times_added?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "shopping_products_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      tasks: {
        Row: {
          assignee_user_id: string | null
          created_at: string
          done_at: string | null
          due_on: string | null
          household_id: string
          id: string
          kind: string
          next_task_id: string | null
          notes: string
          priority: string
          recurrence: string
          title: string
        }
        ComputedFields: never
        Insert: {
          assignee_user_id?: string | null
          created_at?: string
          done_at?: string | null
          due_on?: string | null
          household_id?: string
          id?: string
          kind?: string
          next_task_id?: string | null
          notes?: string
          priority?: string
          recurrence?: string
          title: string
        }
        Update: {
          assignee_user_id?: string | null
          created_at?: string
          done_at?: string | null
          due_on?: string | null
          household_id?: string
          id?: string
          kind?: string
          next_task_id?: string | null
          notes?: string
          priority?: string
          recurrence?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "tasks_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_next_task_id_fkey"
            columns: ["next_task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      transactions: {
        Row: {
          account_id: string | null
          amount_minor: number
          category_id: string | null
          created_at: string
          created_by: string | null
          household_id: string
          id: string
          occurred_on: string
          owner_user_id: string | null
          recurring_id: string | null
          scope: string
          title: string
          to_account_id: string | null
          type: string
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          amount_minor: number
          category_id?: string | null
          created_at?: string
          created_by?: string | null
          household_id?: string
          id?: string
          occurred_on: string
          owner_user_id?: string | null
          recurring_id?: string | null
          scope?: string
          title?: string
          to_account_id?: string | null
          type: string
        }
        Update: {
          account_id?: string | null
          amount_minor?: number
          category_id?: string | null
          created_at?: string
          created_by?: string | null
          household_id?: string
          id?: string
          occurred_on?: string
          owner_user_id?: string | null
          recurring_id?: string | null
          scope?: string
          title?: string
          to_account_id?: string | null
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "transactions_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_recurring_id_fkey"
            columns: ["recurring_id"]
            isOneToOne: false
            referencedRelation: "recurring_rules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_to_account_id_fkey"
            columns: ["to_account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      user_preferences: {
        Row: {
          hero_path: string
          household_id: string
          notifications: NonNullable<Json>
          seasonal: boolean
          updated_at: string
          user_id: string
          widgets: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          hero_path?: string
          household_id?: string
          notifications?: NonNullable<Json>
          seasonal?: boolean
          updated_at?: string
          user_id?: string
          widgets?: NonNullable<Json>
        }
        Update: {
          hero_path?: string
          household_id?: string
          notifications?: NonNullable<Json>
          seasonal?: boolean
          updated_at?: string
          user_id?: string
          widgets?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "user_preferences_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      apply_shopping_mutation: {
        Args: {
          action: string
          expected_revision: number
          item_id: string
          mutation_id: string
          payload: Json
        }
        Returns: Json
      }
      complete_task: {
        Args: { p_done: boolean; p_id: string; p_today: string }
        Returns: {
          assignee_user_id: string | null
          created_at: string
          done_at: string | null
          due_on: string | null
          household_id: string
          id: string
          kind: string
          next_task_id: string | null
          notes: string
          priority: string
          recurrence: string
          title: string
        }
        SetofOptions: {
          from: "*"
          to: "tasks"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      current_household_id: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      materialize_recurring: { Args: { p_today: string }; Returns: number }
      my_household_ids: { Args: Record<PropertyKey, never>; Returns: string[] }
      parent_access: {
        Args: { kind: string; parent: string }
        Returns: boolean
      }
      pay_bill: {
        Args: { p_id: string; p_paid_on: string }
        Returns: {
          account_id: string | null
          amount_minor: number
          category_id: string | null
          created_at: string
          due_on: string
          household_id: string
          id: string
          name: string
          paid_on: string | null
          recurring_id: string | null
          transaction_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "bills"
          isOneToOne: true
          isSetofReturn: false
        }
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
