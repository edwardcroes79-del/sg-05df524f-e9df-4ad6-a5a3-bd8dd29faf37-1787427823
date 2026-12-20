/* eslint-disable @typescript-eslint/no-empty-object-type */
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
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      account_holds: {
        Row: {
          business_id: string
          created_at: string
          due_date: string | null
          hold_type: string
          id: string
          internal_note: string | null
          new_renewal_date: string | null
          placed_at: string
          placed_by: string | null
          previous_status: string | null
          reason: string
          resolution: string | null
          resolved_at: string | null
          resolved_by: string | null
          restoration_payment_id: string | null
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          due_date?: string | null
          hold_type: string
          id?: string
          internal_note?: string | null
          new_renewal_date?: string | null
          placed_at?: string
          placed_by?: string | null
          previous_status?: string | null
          reason: string
          resolution?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          restoration_payment_id?: string | null
        }
        Update: {
          business_id?: string
          created_at?: string
          due_date?: string | null
          hold_type?: string
          id?: string
          internal_note?: string | null
          new_renewal_date?: string | null
          placed_at?: string
          placed_by?: string | null
          previous_status?: string | null
          reason?: string
          resolution?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          restoration_payment_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "account_holds_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "account_holds_restoration_payment_id_fkey"
            columns: ["restoration_payment_id"]
            isOneToOne: false
            referencedRelation: "subscription_payments"
            referencedColumns: ["id"]
          },
        ]
      }
      anti_fraud_blocked_attempts: {
        Row: {
          attempted_at: string
          business_id: string
          cooldown_minutes: number
          customer_id: string
          id: string
          loyalty_card_id: string | null
          loyalty_program_id: string
          reason: string
          remaining_seconds: number
          staff_user_id: string | null
          verification_method: string | null
        }
        ComputedFields: never
        Insert: {
          attempted_at?: string
          business_id: string
          cooldown_minutes: number
          customer_id: string
          id?: string
          loyalty_card_id?: string | null
          loyalty_program_id: string
          reason?: string
          remaining_seconds: number
          staff_user_id?: string | null
          verification_method?: string | null
        }
        Update: {
          attempted_at?: string
          business_id?: string
          cooldown_minutes?: number
          customer_id?: string
          id?: string
          loyalty_card_id?: string | null
          loyalty_program_id?: string
          reason?: string
          remaining_seconds?: number
          staff_user_id?: string | null
          verification_method?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "anti_fraud_blocked_attempts_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "anti_fraud_blocked_attempts_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "anti_fraud_blocked_attempts_loyalty_card_id_fkey"
            columns: ["loyalty_card_id"]
            isOneToOne: false
            referencedRelation: "customer_loyalty_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "anti_fraud_blocked_attempts_loyalty_program_id_fkey"
            columns: ["loyalty_program_id"]
            isOneToOne: false
            referencedRelation: "loyalty_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      anti_fraud_security_alerts: {
        Row: {
          attempt_count: number
          business_id: string
          cooldown_expires_at: string
          cooldown_started_at: string
          created_at: string
          customer_id: string
          first_attempt_at: string
          id: string
          latest_attempt_at: string
          loyalty_card_id: string | null
          loyalty_program_id: string
          read_at: string | null
          read_by: string | null
          reason: string
          staff_group_key: string
          staff_user_id: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempt_count?: number
          business_id: string
          cooldown_expires_at: string
          cooldown_started_at: string
          created_at?: string
          customer_id: string
          first_attempt_at: string
          id?: string
          latest_attempt_at: string
          loyalty_card_id?: string | null
          loyalty_program_id: string
          read_at?: string | null
          read_by?: string | null
          reason?: string
          staff_group_key: string
          staff_user_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          attempt_count?: number
          business_id?: string
          cooldown_expires_at?: string
          cooldown_started_at?: string
          created_at?: string
          customer_id?: string
          first_attempt_at?: string
          id?: string
          latest_attempt_at?: string
          loyalty_card_id?: string | null
          loyalty_program_id?: string
          read_at?: string | null
          read_by?: string | null
          reason?: string
          staff_group_key?: string
          staff_user_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "anti_fraud_security_alerts_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "anti_fraud_security_alerts_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "anti_fraud_security_alerts_loyalty_card_id_fkey"
            columns: ["loyalty_card_id"]
            isOneToOne: false
            referencedRelation: "customer_loyalty_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "anti_fraud_security_alerts_loyalty_program_id_fkey"
            columns: ["loyalty_program_id"]
            isOneToOne: false
            referencedRelation: "loyalty_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      api_rate_limits: {
        Row: {
          action: string
          attempts: number
          created_at: string
          id: string
          rate_key: string
          updated_at: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          action: string
          attempts?: number
          created_at?: string
          id?: string
          rate_key: string
          updated_at?: string
          window_start?: string
        }
        Update: {
          action?: string
          attempts?: number
          created_at?: string
          id?: string
          rate_key?: string
          updated_at?: string
          window_start?: string
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          admin_user_id: string | null
          created_at: string | null
          id: string
          metadata: Json | null
          target_id: string | null
          target_type: string
        }
        ComputedFields: never
        Insert: {
          action: string
          admin_user_id?: string | null
          created_at?: string | null
          id?: string
          metadata?: Json | null
          target_id?: string | null
          target_type: string
        }
        Update: {
          action?: string
          admin_user_id?: string | null
          created_at?: string | null
          id?: string
          metadata?: Json | null
          target_id?: string | null
          target_type?: string
        }
        Relationships: []
      }
      backup_jobs: {
        Row: {
          backup_version: string
          cancellation_requested_at: string | null
          cancelled_at: string | null
          cleanup_completed_at: string | null
          completed_at: string | null
          created_at: string
          created_by: string | null
          error_message: string | null
          heartbeat_at: string
          id: string
          manifest: Json | null
          package_path: string | null
          package_sha256: string | null
          package_size_bytes: number | null
          started_at: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          backup_version?: string
          cancellation_requested_at?: string | null
          cancelled_at?: string | null
          cleanup_completed_at?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          error_message?: string | null
          heartbeat_at?: string
          id?: string
          manifest?: Json | null
          package_path?: string | null
          package_sha256?: string | null
          package_size_bytes?: number | null
          started_at?: string
          status?: string
          updated_at?: string
        }
        Update: {
          backup_version?: string
          cancellation_requested_at?: string | null
          cancelled_at?: string | null
          cleanup_completed_at?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          error_message?: string | null
          heartbeat_at?: string
          id?: string
          manifest?: Json | null
          package_path?: string | null
          package_sha256?: string | null
          package_size_bytes?: number | null
          started_at?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      birthday_reward_awards: {
        Row: {
          attempt_count: number
          awarded_at: string | null
          birthday_date: string
          birthday_year: number
          business_id: string
          celebration_seen_at: string | null
          created_at: string
          customer_id: string
          id: string
          last_error: string | null
          loyalty_card_id: string
          loyalty_program_id: string
          reserved_at: string | null
          reward_id: string | null
          stamp_transaction_id: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempt_count?: number
          awarded_at?: string | null
          birthday_date: string
          birthday_year: number
          business_id: string
          celebration_seen_at?: string | null
          created_at?: string
          customer_id: string
          id?: string
          last_error?: string | null
          loyalty_card_id: string
          loyalty_program_id: string
          reserved_at?: string | null
          reward_id?: string | null
          stamp_transaction_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          attempt_count?: number
          awarded_at?: string | null
          birthday_date?: string
          birthday_year?: number
          business_id?: string
          celebration_seen_at?: string | null
          created_at?: string
          customer_id?: string
          id?: string
          last_error?: string | null
          loyalty_card_id?: string
          loyalty_program_id?: string
          reserved_at?: string | null
          reward_id?: string | null
          stamp_transaction_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "birthday_reward_awards_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "birthday_reward_awards_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "birthday_reward_awards_loyalty_card_id_fkey"
            columns: ["loyalty_card_id"]
            isOneToOne: false
            referencedRelation: "customer_loyalty_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "birthday_reward_awards_loyalty_program_id_fkey"
            columns: ["loyalty_program_id"]
            isOneToOne: false
            referencedRelation: "loyalty_programs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "birthday_reward_awards_reward_id_fkey"
            columns: ["reward_id"]
            isOneToOne: false
            referencedRelation: "rewards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "birthday_reward_awards_stamp_transaction_id_fkey"
            columns: ["stamp_transaction_id"]
            isOneToOne: false
            referencedRelation: "stamp_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      business_addon_subscriptions: {
        Row: {
          addon_id: string
          business_id: string
          cancel_at_period_end: boolean
          created_at: string | null
          current_period_end: string | null
          current_period_start: string
          ends_at: string | null
          id: string
          metadata: NonNullable<Json>
          payment_status: string
          quantity: number
          starts_at: string
          status: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          addon_id: string
          business_id: string
          cancel_at_period_end?: boolean
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string
          ends_at?: string | null
          id?: string
          metadata?: NonNullable<Json>
          payment_status?: string
          quantity?: number
          starts_at?: string
          status?: string
          updated_at?: string | null
        }
        Update: {
          addon_id?: string
          business_id?: string
          cancel_at_period_end?: boolean
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string
          ends_at?: string | null
          id?: string
          metadata?: NonNullable<Json>
          payment_status?: string
          quantity?: number
          starts_at?: string
          status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "business_addon_subscriptions_addon_id_fkey"
            columns: ["addon_id"]
            isOneToOne: false
            referencedRelation: "subscription_addons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_addon_subscriptions_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      business_anti_fraud_settings: {
        Row: {
          business_id: string
          cooldown_minutes: number
          created_at: string
          enabled: boolean
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          business_id: string
          cooldown_minutes?: number
          created_at?: string
          enabled?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          business_id?: string
          cooldown_minutes?: number
          created_at?: string
          enabled?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "business_anti_fraud_settings_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: true
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      business_birthday_reward_settings: {
        Row: {
          bonus_stamps: number
          business_id: string
          created_at: string
          enabled: boolean
          greeting_template: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          bonus_stamps?: number
          business_id: string
          created_at?: string
          enabled?: boolean
          greeting_template?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          bonus_stamps?: number
          business_id?: string
          created_at?: string
          enabled?: boolean
          greeting_template?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "business_birthday_reward_settings_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: true
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      business_invoice_notifications: {
        Row: {
          acknowledged_at: string | null
          acknowledged_by: string | null
          business_id: string
          created_at: string
          event_type: string
          id: string
          invoice_id: string
          is_acknowledged: boolean
          message: string
          recipient_user_id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          acknowledged_at?: string | null
          acknowledged_by?: string | null
          business_id: string
          created_at?: string
          event_type?: string
          id?: string
          invoice_id: string
          is_acknowledged?: boolean
          message: string
          recipient_user_id: string
          title: string
        }
        Update: {
          acknowledged_at?: string | null
          acknowledged_by?: string | null
          business_id?: string
          created_at?: string
          event_type?: string
          id?: string
          invoice_id?: string
          is_acknowledged?: boolean
          message?: string
          recipient_user_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_invoice_notifications_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_invoice_notifications_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "business_invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      business_invoices: {
        Row: {
          amount: number
          business_id: string
          cancelled_at: string | null
          created_at: string
          created_by: string
          currency: string
          description: string
          due_date: string | null
          id: string
          invoice_number: string
          issue_date: string
          paid_at: string | null
          pdf_url: string
          status: string
          updated_at: string
          updated_by: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          business_id: string
          cancelled_at?: string | null
          created_at?: string
          created_by: string
          currency: string
          description: string
          due_date?: string | null
          id?: string
          invoice_number: string
          issue_date: string
          paid_at?: string | null
          pdf_url: string
          status?: string
          updated_at?: string
          updated_by: string
        }
        Update: {
          amount?: number
          business_id?: string
          cancelled_at?: string | null
          created_at?: string
          created_by?: string
          currency?: string
          description?: string
          due_date?: string | null
          id?: string
          invoice_number?: string
          issue_date?: string
          paid_at?: string | null
          pdf_url?: string
          status?: string
          updated_at?: string
          updated_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_invoices_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      business_locations: {
        Row: {
          address: string | null
          business_id: string
          created_at: string
          created_by: string | null
          deactivated_at: string | null
          email: string | null
          id: string
          manager_name: string | null
          metadata: NonNullable<Json>
          name: string
          phone: string | null
          slug: string
          status: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          business_id: string
          created_at?: string
          created_by?: string | null
          deactivated_at?: string | null
          email?: string | null
          id?: string
          manager_name?: string | null
          metadata?: NonNullable<Json>
          name: string
          phone?: string | null
          slug: string
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          address?: string | null
          business_id?: string
          created_at?: string
          created_by?: string | null
          deactivated_at?: string | null
          email?: string | null
          id?: string
          manager_name?: string | null
          metadata?: NonNullable<Json>
          name?: string
          phone?: string | null
          slug?: string
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "business_locations_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      business_user_locations: {
        Row: {
          assigned_at: string
          assigned_by: string | null
          business_id: string
          business_user_id: string
          created_at: string
          id: string
          is_default: boolean
          location_id: string
          removed_at: string | null
          role: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_at?: string
          assigned_by?: string | null
          business_id: string
          business_user_id: string
          created_at?: string
          id?: string
          is_default?: boolean
          location_id: string
          removed_at?: string | null
          role?: string
          status?: string
          updated_at?: string
        }
        Update: {
          assigned_at?: string
          assigned_by?: string | null
          business_id?: string
          business_user_id?: string
          created_at?: string
          id?: string
          is_default?: boolean
          location_id?: string
          removed_at?: string | null
          role?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_user_locations_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_user_locations_business_user_id_fkey"
            columns: ["business_user_id"]
            isOneToOne: false
            referencedRelation: "business_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_user_locations_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "business_locations"
            referencedColumns: ["id"]
          },
        ]
      }
      business_user_presence: {
        Row: {
          business_id: string
          created_at: string
          is_online: boolean
          last_seen_at: string
          role: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          is_online?: boolean
          last_seen_at?: string
          role: string
          updated_at?: string
          user_id: string
        }
        Update: {
          business_id?: string
          created_at?: string
          is_online?: boolean
          last_seen_at?: string
          role?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_user_presence_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      business_users: {
        Row: {
          allow_search_send_stamp: boolean
          business_id: string | null
          created_at: string | null
          id: string
          role: string
          status: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          allow_search_send_stamp?: boolean
          business_id?: string | null
          created_at?: string | null
          id?: string
          role?: string
          status?: string | null
          user_id?: string | null
        }
        Update: {
          allow_search_send_stamp?: boolean
          business_id?: string | null
          created_at?: string | null
          id?: string
          role?: string
          status?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "business_users_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      businesses: {
        Row: {
          address: string | null
          admin_notify_error: string | null
          admin_notify_status: string | null
          approval_email_error: string | null
          approval_email_status: string | null
          approved_at: string | null
          approved_by: string | null
          business_name: string
          contract_end_date: string | null
          contract_start_date: string | null
          contract_status: string | null
          contract_term_months: number | null
          cover_image: string | null
          created_at: string | null
          description: string | null
          email: string | null
          id: string
          logo: string | null
          owner_id: string
          phone: string | null
          primary_color: string | null
          renewal_date: string | null
          secondary_color: string | null
          slug: string
          social_links: Json | null
          status: string | null
          subscription_plan: string | null
          subscription_status: string | null
          trial_end: string | null
          trial_start: string | null
          updated_at: string | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          admin_notify_error?: string | null
          admin_notify_status?: string | null
          approval_email_error?: string | null
          approval_email_status?: string | null
          approved_at?: string | null
          approved_by?: string | null
          business_name: string
          contract_end_date?: string | null
          contract_start_date?: string | null
          contract_status?: string | null
          contract_term_months?: number | null
          cover_image?: string | null
          created_at?: string | null
          description?: string | null
          email?: string | null
          id?: string
          logo?: string | null
          owner_id: string
          phone?: string | null
          primary_color?: string | null
          renewal_date?: string | null
          secondary_color?: string | null
          slug: string
          social_links?: Json | null
          status?: string | null
          subscription_plan?: string | null
          subscription_status?: string | null
          trial_end?: string | null
          trial_start?: string | null
          updated_at?: string | null
          website?: string | null
        }
        Update: {
          address?: string | null
          admin_notify_error?: string | null
          admin_notify_status?: string | null
          approval_email_error?: string | null
          approval_email_status?: string | null
          approved_at?: string | null
          approved_by?: string | null
          business_name?: string
          contract_end_date?: string | null
          contract_start_date?: string | null
          contract_status?: string | null
          contract_term_months?: number | null
          cover_image?: string | null
          created_at?: string | null
          description?: string | null
          email?: string | null
          id?: string
          logo?: string | null
          owner_id?: string
          phone?: string | null
          primary_color?: string | null
          renewal_date?: string | null
          secondary_color?: string | null
          slug?: string
          social_links?: Json | null
          status?: string | null
          subscription_plan?: string | null
          subscription_status?: string | null
          trial_end?: string | null
          trial_start?: string | null
          updated_at?: string | null
          website?: string | null
        }
        Relationships: []
      }
      contract_reminders: {
        Row: {
          business_id: string
          contract_end_date: string
          created_at: string
          email_log_id: string | null
          error_message: string | null
          id: string
          recipient_email: string
          recipient_type: string
          reminder_type: string
          sent_at: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          contract_end_date: string
          created_at?: string
          email_log_id?: string | null
          error_message?: string | null
          id?: string
          recipient_email: string
          recipient_type: string
          reminder_type: string
          sent_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          business_id?: string
          contract_end_date?: string
          created_at?: string
          email_log_id?: string | null
          error_message?: string | null
          id?: string
          recipient_email?: string
          recipient_type?: string
          reminder_type?: string
          sent_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contract_reminders_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contract_reminders_email_log_id_fkey"
            columns: ["email_log_id"]
            isOneToOne: false
            referencedRelation: "email_logs"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_birthday_corrections: {
        Row: {
          corrected_at: string
          corrected_by_admin_user_id: string
          correction_reason: string
          customer_id: string
          id: string
          metadata: NonNullable<Json>
          new_birth_day: number
          new_birth_month: number
          previous_birth_day: number
          previous_birth_month: number
        }
        ComputedFields: never
        Insert: {
          corrected_at?: string
          corrected_by_admin_user_id: string
          correction_reason: string
          customer_id: string
          id?: string
          metadata?: NonNullable<Json>
          new_birth_day: number
          new_birth_month: number
          previous_birth_day: number
          previous_birth_month: number
        }
        Update: {
          corrected_at?: string
          corrected_by_admin_user_id?: string
          correction_reason?: string
          customer_id?: string
          id?: string
          metadata?: NonNullable<Json>
          new_birth_day?: number
          new_birth_month?: number
          previous_birth_day?: number
          previous_birth_month?: number
        }
        Relationships: [
          {
            foreignKeyName: "customer_birthday_corrections_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_birthdays: {
        Row: {
          birth_day: number
          birth_month: number
          corrected_at: string | null
          corrected_by_admin_user_id: string | null
          correction_reason: string | null
          created_at: string
          customer_id: string
          previous_birth_day: number | null
          previous_birth_month: number | null
          registered_at: string
          registered_by_user_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          birth_day: number
          birth_month: number
          corrected_at?: string | null
          corrected_by_admin_user_id?: string | null
          correction_reason?: string | null
          created_at?: string
          customer_id: string
          previous_birth_day?: number | null
          previous_birth_month?: number | null
          registered_at?: string
          registered_by_user_id: string
          updated_at?: string
        }
        Update: {
          birth_day?: number
          birth_month?: number
          corrected_at?: string | null
          corrected_by_admin_user_id?: string | null
          correction_reason?: string | null
          created_at?: string
          customer_id?: string
          previous_birth_day?: number | null
          previous_birth_month?: number | null
          registered_at?: string
          registered_by_user_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_birthdays_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: true
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_loyalty_cards: {
        Row: {
          business_id: string | null
          created_at: string | null
          current_stamps: number | null
          customer_id: string | null
          id: string
          is_vip: boolean
          loyalty_program_id: string | null
          rewards_earned: number | null
          status: string | null
          total_stamps: number | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          business_id?: string | null
          created_at?: string | null
          current_stamps?: number | null
          customer_id?: string | null
          id?: string
          is_vip?: boolean
          loyalty_program_id?: string | null
          rewards_earned?: number | null
          status?: string | null
          total_stamps?: number | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          business_id?: string | null
          created_at?: string | null
          current_stamps?: number | null
          customer_id?: string | null
          id?: string
          is_vip?: boolean
          loyalty_program_id?: string | null
          rewards_earned?: number | null
          status?: string | null
          total_stamps?: number | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customer_loyalty_cards_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_loyalty_cards_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_loyalty_cards_loyalty_program_id_fkey"
            columns: ["loyalty_program_id"]
            isOneToOne: false
            referencedRelation: "loyalty_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      customers: {
        Row: {
          avatar: string | null
          created_at: string | null
          email: string | null
          email_receipts_enabled: boolean
          id: string
          name: string
          phone: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar?: string | null
          created_at?: string | null
          email?: string | null
          email_receipts_enabled?: boolean
          id?: string
          name: string
          phone?: string | null
          user_id: string
        }
        Update: {
          avatar?: string | null
          created_at?: string | null
          email?: string | null
          email_receipts_enabled?: boolean
          id?: string
          name?: string
          phone?: string | null
          user_id?: string
        }
        Relationships: []
      }
      email_logs: {
        Row: {
          attempt_count: number | null
          business_id: string | null
          created_at: string | null
          email_type: string
          error_message: string | null
          id: string
          recipient: string
          sent_at: string | null
          status: string | null
        }
        ComputedFields: never
        Insert: {
          attempt_count?: number | null
          business_id?: string | null
          created_at?: string | null
          email_type: string
          error_message?: string | null
          id?: string
          recipient: string
          sent_at?: string | null
          status?: string | null
        }
        Update: {
          attempt_count?: number | null
          business_id?: string | null
          created_at?: string | null
          email_type?: string
          error_message?: string | null
          id?: string
          recipient?: string
          sent_at?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_logs_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      global_announcement_acknowledgements: {
        Row: {
          acknowledged_at: string
          announcement_id: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          acknowledged_at?: string
          announcement_id: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          acknowledged_at?: string
          announcement_id?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "global_announcement_acknowledgements_announcement_id_fkey"
            columns: ["announcement_id"]
            isOneToOne: false
            referencedRelation: "global_announcements"
            referencedColumns: ["id"]
          },
        ]
      }
      global_announcements: {
        Row: {
          created_at: string
          created_by: string
          id: string
          is_published: boolean
          message: string
          published_at: string | null
          title: string
          unpublished_at: string | null
          updated_at: string
          updated_by: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          is_published?: boolean
          message: string
          published_at?: string | null
          title: string
          unpublished_at?: string | null
          updated_at?: string
          updated_by: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          is_published?: boolean
          message?: string
          published_at?: string | null
          title?: string
          unpublished_at?: string | null
          updated_at?: string
          updated_by?: string
        }
        Relationships: []
      }
      loyalty_program_locations: {
        Row: {
          availability: string
          business_id: string
          created_at: string
          created_by: string | null
          id: string
          location_id: string | null
          loyalty_program_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          availability?: string
          business_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          location_id?: string | null
          loyalty_program_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          availability?: string
          business_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          location_id?: string | null
          loyalty_program_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "loyalty_program_locations_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loyalty_program_locations_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "business_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loyalty_program_locations_loyalty_program_id_fkey"
            columns: ["loyalty_program_id"]
            isOneToOne: false
            referencedRelation: "loyalty_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      loyalty_programs: {
        Row: {
          active: boolean | null
          bg_color: string | null
          business_id: string | null
          card_banner_url: string | null
          card_bg_image_url: string | null
          card_color: string | null
          card_logo_url: string | null
          card_template: string | null
          created_at: string | null
          description: string | null
          id: string
          name: string
          primary_color: string | null
          reward_description: string | null
          reward_expiration_days: number | null
          reward_icon: string | null
          reward_image: string | null
          reward_title: string
          secondary_color: string | null
          stamp_icon: string | null
          stamp_target: number
          template_id: string | null
          text_color: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean | null
          bg_color?: string | null
          business_id?: string | null
          card_banner_url?: string | null
          card_bg_image_url?: string | null
          card_color?: string | null
          card_logo_url?: string | null
          card_template?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          name: string
          primary_color?: string | null
          reward_description?: string | null
          reward_expiration_days?: number | null
          reward_icon?: string | null
          reward_image?: string | null
          reward_title: string
          secondary_color?: string | null
          stamp_icon?: string | null
          stamp_target?: number
          template_id?: string | null
          text_color?: string | null
          updated_at?: string | null
        }
        Update: {
          active?: boolean | null
          bg_color?: string | null
          business_id?: string | null
          card_banner_url?: string | null
          card_bg_image_url?: string | null
          card_color?: string | null
          card_logo_url?: string | null
          card_template?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          name?: string
          primary_color?: string | null
          reward_description?: string | null
          reward_expiration_days?: number | null
          reward_icon?: string | null
          reward_image?: string | null
          reward_title?: string
          secondary_color?: string | null
          stamp_icon?: string | null
          stamp_target?: number
          template_id?: string | null
          text_color?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "loyalty_programs_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      manual_payment_reminders: {
        Row: {
          archived_at: string | null
          archived_by: string | null
          business_id: string
          dismissed_at: string | null
          displayed_at: string | null
          id: string
          message: string
          metadata: NonNullable<Json>
          recipient_user_id: string | null
          sent_at: string
          sent_by: string
          subscription_payment_id: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          archived_by?: string | null
          business_id: string
          dismissed_at?: string | null
          displayed_at?: string | null
          id?: string
          message: string
          metadata?: NonNullable<Json>
          recipient_user_id?: string | null
          sent_at?: string
          sent_by: string
          subscription_payment_id?: string | null
        }
        Update: {
          archived_at?: string | null
          archived_by?: string | null
          business_id?: string
          dismissed_at?: string | null
          displayed_at?: string | null
          id?: string
          message?: string
          metadata?: NonNullable<Json>
          recipient_user_id?: string | null
          sent_at?: string
          sent_by?: string
          subscription_payment_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "manual_payment_reminders_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "manual_payment_reminders_subscription_payment_id_fkey"
            columns: ["subscription_payment_id"]
            isOneToOne: false
            referencedRelation: "subscription_payments"
            referencedColumns: ["id"]
          },
        ]
      }
      overdue_reminder_business_settings: {
        Row: {
          business_id: string
          enabled: boolean
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          business_id: string
          enabled?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          business_id?: string
          enabled?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "overdue_reminder_business_settings_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: true
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      overdue_reminder_dismissals: {
        Row: {
          business_id: string
          dismissed_at: string
          dismissed_by: string
          dismissed_on: string
          id: string
          invoice_id: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          dismissed_at?: string
          dismissed_by: string
          dismissed_on: string
          id?: string
          invoice_id: string
        }
        Update: {
          business_id?: string
          dismissed_at?: string
          dismissed_by?: string
          dismissed_on?: string
          id?: string
          invoice_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "overdue_reminder_dismissals_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "overdue_reminder_dismissals_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "subscription_payments"
            referencedColumns: ["id"]
          },
        ]
      }
      overdue_reminder_settings: {
        Row: {
          enabled: boolean
          id: boolean
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          enabled?: boolean
          id?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          enabled?: boolean
          id?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      payment_transactions: {
        Row: {
          amount: number
          business_id: string | null
          created_at: string | null
          currency: string | null
          customer_id: string | null
          id: string
          metadata: Json | null
          payment_type: string | null
          provider: string
          provider_transaction_id: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          business_id?: string | null
          created_at?: string | null
          currency?: string | null
          customer_id?: string | null
          id?: string
          metadata?: Json | null
          payment_type?: string | null
          provider: string
          provider_transaction_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          amount?: number
          business_id?: string | null
          created_at?: string | null
          currency?: string | null
          customer_id?: string | null
          id?: string
          metadata?: Json | null
          payment_type?: string | null
          provider?: string
          provider_transaction_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payment_transactions_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_transactions_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      plan_entitlements: {
        Row: {
          boolean_value: boolean | null
          created_at: string | null
          id: string
          key: string
          number_value: number | null
          plan_id: string
          text_value: string | null
          updated_at: string | null
          value_type: string
        }
        ComputedFields: never
        Insert: {
          boolean_value?: boolean | null
          created_at?: string | null
          id?: string
          key: string
          number_value?: number | null
          plan_id: string
          text_value?: string | null
          updated_at?: string | null
          value_type?: string
        }
        Update: {
          boolean_value?: boolean | null
          created_at?: string | null
          id?: string
          key?: string
          number_value?: number | null
          plan_id?: string
          text_value?: string | null
          updated_at?: string | null
          value_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "plan_entitlements_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_bank_accounts: {
        Row: {
          account_holder: string
          account_number: string
          bank_name: string
          created_at: string | null
          currency: string
          id: string
          instructions: string | null
          is_active: boolean | null
        }
        ComputedFields: never
        Insert: {
          account_holder: string
          account_number: string
          bank_name: string
          created_at?: string | null
          currency?: string
          id?: string
          instructions?: string | null
          is_active?: boolean | null
        }
        Update: {
          account_holder?: string
          account_number?: string
          bank_name?: string
          created_at?: string | null
          currency?: string
          id?: string
          instructions?: string | null
          is_active?: boolean | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          email: string | null
          full_name: string | null
          id: string
          is_super_admin: boolean
          role: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id: string
          is_super_admin?: boolean
          role?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          is_super_admin?: boolean
          role?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      qr_codes: {
        Row: {
          active: boolean | null
          business_id: string | null
          code: string
          created_at: string | null
          id: string
          location_id: string | null
          loyalty_program_id: string | null
          type: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean | null
          business_id?: string | null
          code: string
          created_at?: string | null
          id?: string
          location_id?: string | null
          loyalty_program_id?: string | null
          type: string
        }
        Update: {
          active?: boolean | null
          business_id?: string | null
          code?: string
          created_at?: string | null
          id?: string
          location_id?: string | null
          loyalty_program_id?: string | null
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "qr_codes_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "qr_codes_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "business_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "qr_codes_loyalty_program_id_fkey"
            columns: ["loyalty_program_id"]
            isOneToOne: false
            referencedRelation: "loyalty_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      quick_stamp_qr_tokens: {
        Row: {
          business_id: string
          created_at: string
          expires_at: string
          location_id: string | null
          loyalty_program_id: string | null
          staff_user_id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          expires_at?: string
          location_id?: string | null
          loyalty_program_id?: string | null
          staff_user_id: string
          token?: string
          used_at?: string | null
        }
        Update: {
          business_id?: string
          created_at?: string
          expires_at?: string
          location_id?: string | null
          loyalty_program_id?: string | null
          staff_user_id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "quick_stamp_qr_tokens_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quick_stamp_qr_tokens_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "business_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quick_stamp_qr_tokens_loyalty_program_id_fkey"
            columns: ["loyalty_program_id"]
            isOneToOne: false
            referencedRelation: "loyalty_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      restore_jobs: {
        Row: {
          backup_id: string | null
          backup_version: string | null
          completed_at: string | null
          created_at: string
          error_message: string | null
          id: string
          manifest: Json | null
          performed_by: string | null
          report: Json | null
          restore_mode: string
          safety_backup_job_id: string | null
          started_at: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          backup_id?: string | null
          backup_version?: string | null
          completed_at?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          manifest?: Json | null
          performed_by?: string | null
          report?: Json | null
          restore_mode?: string
          safety_backup_job_id?: string | null
          started_at?: string
          status?: string
          updated_at?: string
        }
        Update: {
          backup_id?: string | null
          backup_version?: string | null
          completed_at?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          manifest?: Json | null
          performed_by?: string | null
          report?: Json | null
          restore_mode?: string
          safety_backup_job_id?: string | null
          started_at?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "restore_jobs_safety_backup_job_id_fkey"
            columns: ["safety_backup_job_id"]
            isOneToOne: false
            referencedRelation: "backup_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      reward_qr_tokens: {
        Row: {
          business_id: string
          created_at: string
          customer_id: string
          expires_at: string
          reward_id: string
          token: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          customer_id: string
          expires_at?: string
          reward_id: string
          token?: string
        }
        Update: {
          business_id?: string
          created_at?: string
          customer_id?: string
          expires_at?: string
          reward_id?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "reward_qr_tokens_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reward_qr_tokens_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reward_qr_tokens_reward_id_fkey"
            columns: ["reward_id"]
            isOneToOne: false
            referencedRelation: "rewards"
            referencedColumns: ["id"]
          },
        ]
      }
      rewards: {
        Row: {
          business_id: string | null
          customer_id: string | null
          earned_at: string | null
          earned_location_id: string | null
          expires_at: string | null
          id: string
          loyalty_program_id: string | null
          redeemed_at: string | null
          redeemed_by: string | null
          redeemed_location_id: string | null
          reward_code: string
          reward_title: string
          status: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          business_id?: string | null
          customer_id?: string | null
          earned_at?: string | null
          earned_location_id?: string | null
          expires_at?: string | null
          id?: string
          loyalty_program_id?: string | null
          redeemed_at?: string | null
          redeemed_by?: string | null
          redeemed_location_id?: string | null
          reward_code: string
          reward_title: string
          status?: string | null
          user_id?: string | null
        }
        Update: {
          business_id?: string | null
          customer_id?: string | null
          earned_at?: string | null
          earned_location_id?: string | null
          expires_at?: string | null
          id?: string
          loyalty_program_id?: string | null
          redeemed_at?: string | null
          redeemed_by?: string | null
          redeemed_location_id?: string | null
          reward_code?: string
          reward_title?: string
          status?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "rewards_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rewards_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rewards_earned_location_id_fkey"
            columns: ["earned_location_id"]
            isOneToOne: false
            referencedRelation: "business_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rewards_loyalty_program_id_fkey"
            columns: ["loyalty_program_id"]
            isOneToOne: false
            referencedRelation: "loyalty_programs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rewards_redeemed_location_id_fkey"
            columns: ["redeemed_location_id"]
            isOneToOne: false
            referencedRelation: "business_locations"
            referencedColumns: ["id"]
          },
        ]
      }
      setup_assistance_requests: {
        Row: {
          activated_draft_id: string | null
          activated_draft_updated_at: string | null
          activated_program_id: string | null
          approved_at: string | null
          approved_by: string | null
          business_id: string
          change_request_feedback: string | null
          changes_requested_at: string | null
          changes_requested_by: string | null
          created_at: string
          id: string
          ready_for_review_at: string | null
          requested_at: string
          requested_by: string
          review_round: number
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activated_draft_id?: string | null
          activated_draft_updated_at?: string | null
          activated_program_id?: string | null
          approved_at?: string | null
          approved_by?: string | null
          business_id: string
          change_request_feedback?: string | null
          changes_requested_at?: string | null
          changes_requested_by?: string | null
          created_at?: string
          id?: string
          ready_for_review_at?: string | null
          requested_at?: string
          requested_by: string
          review_round?: number
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          activated_draft_id?: string | null
          activated_draft_updated_at?: string | null
          activated_program_id?: string | null
          approved_at?: string | null
          approved_by?: string | null
          business_id?: string
          change_request_feedback?: string | null
          changes_requested_at?: string | null
          changes_requested_by?: string | null
          created_at?: string
          id?: string
          ready_for_review_at?: string | null
          requested_at?: string
          requested_by?: string
          review_round?: number
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "setup_assistance_requests_activated_draft_id_fkey"
            columns: ["activated_draft_id"]
            isOneToOne: false
            referencedRelation: "setup_drafts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "setup_assistance_requests_activated_program_id_fkey"
            columns: ["activated_program_id"]
            isOneToOne: false
            referencedRelation: "loyalty_programs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "setup_assistance_requests_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      setup_drafts: {
        Row: {
          branding: NonNullable<Json>
          business_id: string
          created_at: string
          id: string
          program: NonNullable<Json>
          setup_request_id: string
          target_program_id: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          branding?: NonNullable<Json>
          business_id: string
          created_at?: string
          id?: string
          program?: NonNullable<Json>
          setup_request_id: string
          target_program_id?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          branding?: NonNullable<Json>
          business_id?: string
          created_at?: string
          id?: string
          program?: NonNullable<Json>
          setup_request_id?: string
          target_program_id?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "setup_drafts_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "setup_drafts_setup_request_id_fkey"
            columns: ["setup_request_id"]
            isOneToOne: true
            referencedRelation: "setup_assistance_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "setup_drafts_target_program_id_fkey"
            columns: ["target_program_id"]
            isOneToOne: false
            referencedRelation: "loyalty_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      setup_sessions: {
        Row: {
          business_id: string
          created_at: string
          expires_at: string
          id: string
          last_used_at: string | null
          revoke_reason: string | null
          revoked_at: string | null
          revoked_by: string | null
          setup_request_id: string
          started_at: string
          superadmin_user_id: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          expires_at?: string
          id?: string
          last_used_at?: string | null
          revoke_reason?: string | null
          revoked_at?: string | null
          revoked_by?: string | null
          setup_request_id: string
          started_at?: string
          superadmin_user_id: string
        }
        Update: {
          business_id?: string
          created_at?: string
          expires_at?: string
          id?: string
          last_used_at?: string | null
          revoke_reason?: string | null
          revoked_at?: string | null
          revoked_by?: string | null
          setup_request_id?: string
          started_at?: string
          superadmin_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "setup_sessions_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "setup_sessions_setup_request_id_fkey"
            columns: ["setup_request_id"]
            isOneToOne: false
            referencedRelation: "setup_assistance_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_loyalty_program_assignments: {
        Row: {
          assigned_by: string | null
          business_id: string
          created_at: string
          id: string
          loyalty_program_id: string
          staff_user_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_by?: string | null
          business_id: string
          created_at?: string
          id?: string
          loyalty_program_id: string
          staff_user_id: string
          updated_at?: string
        }
        Update: {
          assigned_by?: string | null
          business_id?: string
          created_at?: string
          id?: string
          loyalty_program_id?: string
          staff_user_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_loyalty_program_assignments_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_loyalty_program_assignments_loyalty_program_id_fkey"
            columns: ["loyalty_program_id"]
            isOneToOne: false
            referencedRelation: "loyalty_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      stamp_transactions: {
        Row: {
          business_id: string | null
          created_at: string | null
          customer_id: string | null
          id: string
          location_id: string | null
          loyalty_card_id: string | null
          loyalty_program_id: string | null
          staff_user_id: string | null
          stamp_number: number
          stamp_type: string | null
          verification_method: string | null
        }
        ComputedFields: never
        Insert: {
          business_id?: string | null
          created_at?: string | null
          customer_id?: string | null
          id?: string
          location_id?: string | null
          loyalty_card_id?: string | null
          loyalty_program_id?: string | null
          staff_user_id?: string | null
          stamp_number: number
          stamp_type?: string | null
          verification_method?: string | null
        }
        Update: {
          business_id?: string | null
          created_at?: string | null
          customer_id?: string | null
          id?: string
          location_id?: string | null
          loyalty_card_id?: string | null
          loyalty_program_id?: string | null
          staff_user_id?: string | null
          stamp_number?: number
          stamp_type?: string | null
          verification_method?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "stamp_transactions_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stamp_transactions_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stamp_transactions_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "business_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stamp_transactions_loyalty_card_id_fkey"
            columns: ["loyalty_card_id"]
            isOneToOne: false
            referencedRelation: "customer_loyalty_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stamp_transactions_loyalty_program_id_fkey"
            columns: ["loyalty_program_id"]
            isOneToOne: false
            referencedRelation: "loyalty_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_addons: {
        Row: {
          addon_type: string
          archived_at: string | null
          capacity_amount: number
          created_at: string | null
          description: string | null
          display_order: number
          id: string
          metadata: NonNullable<Json>
          monthly_price_awg: number
          name: string
          provider: string | null
          provider_price_id: string | null
          provider_product_id: string | null
          slug: string
          status: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          addon_type?: string
          archived_at?: string | null
          capacity_amount?: number
          created_at?: string | null
          description?: string | null
          display_order?: number
          id: string
          metadata?: NonNullable<Json>
          monthly_price_awg?: number
          name: string
          provider?: string | null
          provider_price_id?: string | null
          provider_product_id?: string | null
          slug: string
          status?: string
          updated_at?: string | null
        }
        Update: {
          addon_type?: string
          archived_at?: string | null
          capacity_amount?: number
          created_at?: string | null
          description?: string | null
          display_order?: number
          id?: string
          metadata?: NonNullable<Json>
          monthly_price_awg?: number
          name?: string
          provider?: string | null
          provider_price_id?: string | null
          provider_product_id?: string | null
          slug?: string
          status?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      subscription_payments: {
        Row: {
          admin_notes: string | null
          amount: number
          business_id: string | null
          created_at: string | null
          currency: string | null
          external_transaction_id: string | null
          id: string
          metadata: Json | null
          paid_at: string | null
          payment_proof_url: string | null
          payment_reference: string | null
          plan_id: string | null
          provider: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          amount: number
          business_id?: string | null
          created_at?: string | null
          currency?: string | null
          external_transaction_id?: string | null
          id?: string
          metadata?: Json | null
          paid_at?: string | null
          payment_proof_url?: string | null
          payment_reference?: string | null
          plan_id?: string | null
          provider: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          amount?: number
          business_id?: string | null
          created_at?: string | null
          currency?: string | null
          external_transaction_id?: string | null
          id?: string
          metadata?: Json | null
          paid_at?: string | null
          payment_proof_url?: string | null
          payment_reference?: string | null
          plan_id?: string | null
          provider?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "subscription_payments_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscription_payments_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_plans: {
        Row: {
          annual_price_awg: number | null
          archived_at: string | null
          badge: string | null
          created_at: string | null
          description: string | null
          display_order: number | null
          features: string[]
          id: string
          includes_premium_templates: boolean | null
          is_active: boolean | null
          is_trial: boolean | null
          max_customers: number
          max_loyalty_programs: number
          max_staff: number
          name: string
          price_awg: number
          status: string | null
          trial_days: number | null
          updated_at: string | null
          visibility: string
        }
        ComputedFields: never
        Insert: {
          annual_price_awg?: number | null
          archived_at?: string | null
          badge?: string | null
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          features?: string[]
          id: string
          includes_premium_templates?: boolean | null
          is_active?: boolean | null
          is_trial?: boolean | null
          max_customers?: number
          max_loyalty_programs?: number
          max_staff?: number
          name: string
          price_awg?: number
          status?: string | null
          trial_days?: number | null
          updated_at?: string | null
          visibility?: string
        }
        Update: {
          annual_price_awg?: number | null
          archived_at?: string | null
          badge?: string | null
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          features?: string[]
          id?: string
          includes_premium_templates?: boolean | null
          is_active?: boolean | null
          is_trial?: boolean | null
          max_customers?: number
          max_loyalty_programs?: number
          max_staff?: number
          name?: string
          price_awg?: number
          status?: string | null
          trial_days?: number | null
          updated_at?: string | null
          visibility?: string
        }
        Relationships: []
      }
      super_admin_notification_reads: {
        Row: {
          admin_user_id: string
          cleared_at: string | null
          created_at: string
          id: string
          read_at: string
          source_id: string
          source_type: string
        }
        ComputedFields: never
        Insert: {
          admin_user_id: string
          cleared_at?: string | null
          created_at?: string
          id?: string
          read_at?: string
          source_id: string
          source_type: string
        }
        Update: {
          admin_user_id?: string
          cleared_at?: string | null
          created_at?: string
          id?: string
          read_at?: string
          source_id?: string
          source_type?: string
        }
        Relationships: []
      }
      user_invoice_feature_discovery: {
        Row: {
          created_at: string
          discovered_at: string | null
          feature_key: string
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          discovered_at?: string | null
          feature_key: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          discovered_at?: string | null
          feature_key?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      website_pages: {
        Row: {
          content: string | null
          slug: string
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          slug: string
          title: string
          updated_at?: string | null
        }
        Update: {
          content?: string | null
          slug?: string
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      website_settings: {
        Row: {
          key: string
          updated_at: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string | null
          value: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string | null
          value?: NonNullable<Json>
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      apply_automatic_account_holds: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      approve_account_restoration: {
        Args: {
          p_admin_notes?: string
          p_new_renewal_date?: string
          p_payment_id: string
        }
        Returns: Json
      }
      approve_setup_request: {
        Args: { p_expected_draft_updated_at: string; p_request_id: string }
        Returns: Json
      }
      archive_manual_payment_reminder: {
        Args: { p_reminder_id: string }
        Returns: {
          archived_at: string | null
          archived_by: string | null
          business_id: string
          dismissed_at: string | null
          displayed_at: string | null
          id: string
          message: string
          metadata: NonNullable<Json>
          recipient_user_id: string | null
          sent_at: string
          sent_by: string
          subscription_payment_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "manual_payment_reminders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      business_has_active_quick_stamp_qr: {
        Args: { p_business_id: string }
        Returns: boolean
      }
      can_access_business: {
        Args: { p_business_id: string; p_user_id?: string }
        Returns: boolean
      }
      can_access_business_admin_announcements: {
        Args: { p_user_id?: string }
        Returns: boolean
      }
      can_access_business_invoices: {
        Args: { p_business_id: string; p_user_id: string }
        Returns: boolean
      }
      can_access_customer:
        | { Args: { p_customer_id: string }; Returns: boolean }
        | {
            Args: { p_customer_id: string; p_user_id?: string }
            Returns: boolean
          }
      can_manage_business_location: {
        Args: {
          target_business_id: string
          target_location_id: string
          target_user_id?: string
        }
        Returns: boolean
      }
      can_manage_business_settings: {
        Args: { p_business_id: string; p_user_id?: string }
        Returns: boolean
      }
      can_manage_staff_loyalty_program_assignments: {
        Args: { p_business_id: string; p_user_id: string }
        Returns: boolean
      }
      can_use_program_at_location: {
        Args: {
          target_business_id: string
          target_location_id: string
          target_program_id: string
        }
        Returns: boolean
      }
      can_view_loyalty_program: {
        Args: {
          p_business_id: string
          p_program_id: string
          p_user_id?: string
        }
        Returns: boolean
      }
      check_and_increment_rate_limit: {
        Args: {
          p_action: string
          p_max_attempts: number
          p_rate_key: string
          p_window_seconds: number
        }
        Returns: boolean
      }
      check_business_ownership: {
        Args: { b_id: string; u_id: string }
        Returns: boolean
      }
      current_user_is_super_admin: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      generate_quick_stamp_qr_token:
        | { Args: { p_business_id: string }; Returns: Json }
        | {
            Args: { p_business_id: string; p_loyalty_program_id?: string }
            Returns: Json
          }
        | {
            Args: {
              p_business_id: string
              p_location_id: string
              p_loyalty_program_id: string
            }
            Returns: Json
          }
      generate_reward_qr_token: {
        Args: { p_reward_id: string }
        Returns: string
      }
      get_business_active_addon_capacity: {
        Args: { p_business_id: string; p_entitlement_key?: string }
        Returns: number
      }
      get_business_anti_fraud_settings: {
        Args: { p_business_id: string }
        Returns: {
          cooldown_minutes: number
          enabled: boolean
        }[]
      }
      get_business_boolean_entitlement: {
        Args: { p_business_id: string; p_fallback?: boolean; p_key: string }
        Returns: boolean
      }
      get_business_dashboard_access_status: {
        Args: { p_user_id?: string }
        Returns: {
          access_state: string
          business_name: string
          contract_end_date: string
          contract_status: string
          id: string
          owner_id: string
          status: string
          subscription_plan: string
          trial_end: string
        }[]
      }
      get_business_effective_numeric_limit: {
        Args: { p_business_id: string; p_fallback?: number; p_key: string }
        Returns: number
      }
      get_business_entitlement_bool: {
        Args: { p_business_id: string; p_fallback?: boolean; p_key: string }
        Returns: boolean
      }
      get_business_numeric_limit: {
        Args: { p_business_id: string; p_fallback?: number; p_key: string }
        Returns: number
      }
      get_corporate_advanced_analytics: {
        Args: {
          p_actor_user_id: string
          p_business_id: string
          p_end_at: string
          p_location_id?: string
          p_start_at: string
        }
        Returns: Json
      }
      get_plan_entitlement_bool: {
        Args: { p_fallback?: boolean; p_key: string; p_plan_id: string }
        Returns: boolean
      }
      get_plan_entitlement_number: {
        Args: { p_fallback?: number; p_key: string; p_plan_id: string }
        Returns: number
      }
      get_quick_stamp_qr_context: { Args: { p_token: string }; Returns: Json }
      get_quick_stamp_qr_cooldown_seconds: {
        Args: { p_business_id: string }
        Returns: number
      }
      get_reward_by_qr_token: {
        Args: { p_business_id: string; p_token: string }
        Returns: Json
      }
      is_active_staff_of: {
        Args: { p_business_id: string; p_user_id: string }
        Returns: boolean
      }
      is_business_contract_accessible: {
        Args: { p_business_id: string }
        Returns: boolean
      }
      is_business_member: {
        Args: { target_business_id: string; target_user_id?: string }
        Returns: boolean
      }
      is_business_operator:
        | { Args: { p_business_id: string }; Returns: boolean }
        | {
            Args: { p_business_id: string; p_user_id?: string }
            Returns: boolean
          }
      is_corporate_admin_for_business: {
        Args: { target_business_id: string; target_user_id?: string }
        Returns: boolean
      }
      is_corporate_business: {
        Args: { target_business_id: string }
        Returns: boolean
      }
      is_super_admin_invoice_user: {
        Args: { p_user_id: string }
        Returns: boolean
      }
      is_super_admin_user: { Args: { p_user_id?: string }; Returns: boolean }
      is_valid_birth_month_day: {
        Args: { p_day: number; p_month: number }
        Returns: boolean
      }
      issue_stamp: {
        Args: {
          p_business_id: string
          p_customer_id: string
          p_loyalty_program_id: string
        }
        Returns: Json
      }
      issue_stamp_core_tx: {
        Args: {
          p_business_id: string
          p_customer_id: string
          p_location_id?: string
          p_loyalty_program_id: string
          p_staff_user_id: string
          p_verification_method?: string
        }
        Returns: Json
      }
      issue_stamp_tx:
        | {
            Args: {
              p_business_id: string
              p_customer_id: string
              p_loyalty_program_id: string
            }
            Returns: Json
          }
        | {
            Args: {
              p_business_id: string
              p_customer_id: string
              p_location_id: string
              p_loyalty_program_id: string
            }
            Returns: Json
          }
      loyalty_program_available_at_location: {
        Args: {
          p_business_id: string
          p_location_id: string
          p_loyalty_program_id: string
        }
        Returns: boolean
      }
      mark_anti_fraud_security_alert_read: {
        Args: { p_alert_id: string; p_user_id?: string }
        Returns: {
          id: string
          read_at: string
          status: string
        }[]
      }
      place_account_on_hold: {
        Args: {
          p_business_id: string
          p_internal_note?: string
          p_reason: string
        }
        Returns: Json
      }
      quick_stamp_qr_issue_stamp: { Args: { p_token: string }; Returns: Json }
      redeem_reward: {
        Args: { p_business_id: string; p_reward_code: string }
        Returns: Json
      }
      redeem_reward_by_qr_tx: {
        Args: { p_business_id: string; p_token: string }
        Returns: Json
      }
      redeem_reward_tx:
        | {
            Args: { p_business_id: string; p_reward_code: string }
            Returns: Json
          }
        | {
            Args: {
              p_business_id: string
              p_location_id: string
              p_reward_code: string
            }
            Returns: Json
          }
      refresh_expired_business_contracts: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      request_setup_changes: {
        Args: { p_feedback: string; p_request_id: string }
        Returns: Json
      }
      resolve_stamp_issue_location: {
        Args: {
          p_business_id: string
          p_requested_location_id?: string
          p_staff_user_id: string
        }
        Returns: string
      }
      review_subscription_plan_change: {
        Args: { p_action: string; p_admin_notes?: string; p_payment_id: string }
        Returns: {
          business_id: string
          request_id: string
          requested_plan_id: string
          review_status: string
        }[]
      }
      search_business_customers:
        | {
            Args: { p_business_id: string; p_limit?: number; p_search?: string }
            Returns: {
              email: string
              id: string
              name: string
              phone: string
            }[]
          }
        | {
            Args: {
              p_business_id: string
              p_limit?: number
              p_loyalty_program_id?: string
              p_search?: string
            }
            Returns: {
              email: string
              id: string
              name: string
              phone: string
            }[]
          }
      set_business_user_presence_offline: {
        Args: Record<PropertyKey, never>
        Returns: {
          business_id: string
          created_at: string
          is_online: boolean
          last_seen_at: string
          role: string
          updated_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "business_user_presence"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      staff_can_issue_loyalty_program: {
        Args: {
          p_business_id: string
          p_loyalty_program_id: string
          p_staff_user_id: string
        }
        Returns: boolean
      }
      upsert_anti_fraud_security_alert_from_blocked_attempt: {
        Args: { p_attempt_id: string }
        Returns: undefined
      }
      upsert_business_anti_fraud_settings: {
        Args: {
          p_business_id: string
          p_cooldown_minutes: number
          p_enabled: boolean
          p_user_id?: string
        }
        Returns: {
          cooldown_minutes: number
          enabled: boolean
        }[]
      }
      upsert_business_user_presence: {
        Args: Record<PropertyKey, never>
        Returns: {
          business_id: string
          created_at: string
          is_online: boolean
          last_seen_at: string
          role: string
          updated_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "business_user_presence"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      user_can_access_business_location: {
        Args: {
          p_business_id: string
          p_location_id: string
          p_user_id: string
        }
        Returns: boolean
      }
      user_can_manage_business_location: {
        Args: {
          p_business_id: string
          p_location_id: string
          p_user_id: string
        }
        Returns: boolean
      }
      user_can_manage_setup_business: {
        Args: { p_business_id: string }
        Returns: boolean
      }
      user_can_search_send_stamp: {
        Args: { p_business_id: string; p_user_id: string }
        Returns: boolean
      }
      user_has_business_location_access: {
        Args: {
          target_business_id: string
          target_location_id: string
          target_user_id?: string
        }
        Returns: boolean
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
