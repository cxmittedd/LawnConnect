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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      admin_audit_logs: {
        Row: {
          action: string
          admin_id: string
          created_at: string
          details: Json | null
          entity_id: string
          entity_type: string
          id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          admin_id: string
          created_at?: string
          details?: Json | null
          entity_id: string
          entity_type: string
          id?: string
        }
        Update: {
          action?: string
          admin_id?: string
          created_at?: string
          details?: Json | null
          entity_id?: string
          entity_type?: string
          id?: string
        }
        Relationships: []
      }
      autopay_payment_methods: {
        Row: {
          card_brand: string | null
          created_at: string
          customer_id: string
          exp_month: number | null
          exp_year: number | null
          id: string
          is_default: boolean
          last_four: string | null
          provider: string
          provider_token: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          card_brand?: string | null
          created_at?: string
          customer_id: string
          exp_month?: number | null
          exp_year?: number | null
          id?: string
          is_default?: boolean
          last_four?: string | null
          provider?: string
          provider_token?: string | null
          updated_at?: string
        }
        Update: {
          card_brand?: string | null
          created_at?: string
          customer_id?: string
          exp_month?: number | null
          exp_year?: number | null
          id?: string
          is_default?: boolean
          last_four?: string | null
          provider?: string
          provider_token?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      autopay_schedules: {
        Row: {
          active: boolean
          community: string | null
          consented_at: string
          created_at: string
          custom_price: number | null
          customer_id: string
          day_of_month: number
          description: string | null
          ezeepay_status: string | null
          ezeepay_subscription_id: string | null
          ezeepay_transaction_number: string | null
          failure_count: number
          frequency: string
          id: string
          last_error: string | null
          last_job_id: string | null
          last_run_date: string | null
          lawn_size: string | null
          location: string
          next_run_date: string
          parish: string
          payment_method_id: string | null
          preferred_time: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          community?: string | null
          consented_at?: string
          created_at?: string
          custom_price?: number | null
          customer_id: string
          day_of_month?: number
          description?: string | null
          ezeepay_status?: string | null
          ezeepay_subscription_id?: string | null
          ezeepay_transaction_number?: string | null
          failure_count?: number
          frequency?: string
          id?: string
          last_error?: string | null
          last_job_id?: string | null
          last_run_date?: string | null
          lawn_size?: string | null
          location: string
          next_run_date: string
          parish: string
          payment_method_id?: string | null
          preferred_time?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          community?: string | null
          consented_at?: string
          created_at?: string
          custom_price?: number | null
          customer_id?: string
          day_of_month?: number
          description?: string | null
          ezeepay_status?: string | null
          ezeepay_subscription_id?: string | null
          ezeepay_transaction_number?: string | null
          failure_count?: number
          frequency?: string
          id?: string
          last_error?: string | null
          last_job_id?: string | null
          last_run_date?: string | null
          lawn_size?: string | null
          location?: string
          next_run_date?: string
          parish?: string
          payment_method_id?: string | null
          preferred_time?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "autopay_schedules_payment_method_id_fkey"
            columns: ["payment_method_id"]
            isOneToOne: false
            referencedRelation: "autopay_payment_methods"
            referencedColumns: ["id"]
          },
        ]
      }
      custom_quotes: {
        Row: {
          autopay_price: number | null
          claimed_at: string | null
          claimed_by: string | null
          community: string | null
          created_at: string
          created_by: string
          customer_name: string | null
          customer_phone: string | null
          description: string | null
          id: string
          job_id: string | null
          lawn_size: string | null
          location: string
          parish: string
          preferred_date: string | null
          price: number
          status: string
          title: string
          token: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          autopay_price?: number | null
          claimed_at?: string | null
          claimed_by?: string | null
          community?: string | null
          created_at?: string
          created_by: string
          customer_name?: string | null
          customer_phone?: string | null
          description?: string | null
          id?: string
          job_id?: string | null
          lawn_size?: string | null
          location: string
          parish: string
          preferred_date?: string | null
          price: number
          status?: string
          title?: string
          token: string
          updated_at?: string
        }
        Update: {
          autopay_price?: number | null
          claimed_at?: string | null
          claimed_by?: string | null
          community?: string | null
          created_at?: string
          created_by?: string
          customer_name?: string | null
          customer_phone?: string | null
          description?: string | null
          id?: string
          job_id?: string | null
          lawn_size?: string | null
          location?: string
          parish?: string
          preferred_date?: string | null
          price?: number
          status?: string
          title?: string
          token?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "custom_quotes_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_discounts: {
        Row: {
          active: boolean
          code: string
          created_at: string
          created_by: string
          customer_id: string
          discount_percentage: number
          id: string
          label: string
          updated_at: string
          used: boolean
          used_at: string | null
          used_on_job_id: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          code?: string
          created_at?: string
          created_by: string
          customer_id: string
          discount_percentage: number
          id?: string
          label?: string
          updated_at?: string
          used?: boolean
          used_at?: string | null
          used_on_job_id?: string | null
        }
        Update: {
          active?: boolean
          code?: string
          created_at?: string
          created_by?: string
          customer_id?: string
          discount_percentage?: number
          id?: string
          label?: string
          updated_at?: string
          used?: boolean
          used_at?: string | null
          used_on_job_id?: string | null
        }
        Relationships: []
      }
      customer_preferences: {
        Row: {
          additional_requirements: string | null
          created_at: string
          customer_id: string
          id: string
          job_type: string | null
          lawn_size: string | null
          location: string | null
          parish: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          additional_requirements?: string | null
          created_at?: string
          customer_id: string
          id?: string
          job_type?: string | null
          lawn_size?: string | null
          location?: string | null
          parish?: string | null
          updated_at?: string
        }
        Update: {
          additional_requirements?: string | null
          created_at?: string
          customer_id?: string
          id?: string
          job_type?: string | null
          lawn_size?: string | null
          location?: string | null
          parish?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      customer_rebook_reminders: {
        Row: {
          created_at: string
          customer_id: string
          id: string
          last_completed_job_id: string | null
          last_reminder_sent_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_id: string
          id?: string
          last_completed_job_id?: string | null
          last_reminder_sent_at?: string
        }
        Update: {
          created_at?: string
          customer_id?: string
          id?: string
          last_completed_job_id?: string | null
          last_reminder_sent_at?: string
        }
        Relationships: []
      }
      dispute_messages: {
        Row: {
          created_at: string
          dispute_id: string
          id: string
          message: string
          sender_id: string
          sender_type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dispute_id: string
          id?: string
          message: string
          sender_id: string
          sender_type: string
        }
        Update: {
          created_at?: string
          dispute_id?: string
          id?: string
          message?: string
          sender_id?: string
          sender_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "dispute_messages_dispute_id_fkey"
            columns: ["dispute_id"]
            isOneToOne: false
            referencedRelation: "job_disputes"
            referencedColumns: ["id"]
          },
        ]
      }
      dispute_photos: {
        Row: {
          created_at: string
          dispute_id: string
          id: string
          photo_url: string
          uploaded_by: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dispute_id: string
          id?: string
          photo_url: string
          uploaded_by: string
        }
        Update: {
          created_at?: string
          dispute_id?: string
          id?: string
          photo_url?: string
          uploaded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "dispute_photos_dispute_id_fkey"
            columns: ["dispute_id"]
            isOneToOne: false
            referencedRelation: "job_disputes"
            referencedColumns: ["id"]
          },
        ]
      }
      dispute_response_photos: {
        Row: {
          created_at: string
          id: string
          photo_url: string
          response_id: string
          uploaded_by: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          photo_url: string
          response_id: string
          uploaded_by: string
        }
        Update: {
          created_at?: string
          id?: string
          photo_url?: string
          response_id?: string
          uploaded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "dispute_response_photos_response_id_fkey"
            columns: ["response_id"]
            isOneToOne: false
            referencedRelation: "dispute_responses"
            referencedColumns: ["id"]
          },
        ]
      }
      dispute_responses: {
        Row: {
          created_at: string
          dispute_id: string
          id: string
          provider_id: string
          response_text: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dispute_id: string
          id?: string
          provider_id: string
          response_text: string
        }
        Update: {
          created_at?: string
          dispute_id?: string
          id?: string
          provider_id?: string
          response_text?: string
        }
        Relationships: [
          {
            foreignKeyName: "dispute_responses_dispute_id_fkey"
            columns: ["dispute_id"]
            isOneToOne: false
            referencedRelation: "job_disputes"
            referencedColumns: ["id"]
          },
        ]
      }
      homepage_communities: {
        Row: {
          active: boolean
          created_at: string
          id: string
          image_url: string | null
          name: string
          parish: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          id?: string
          image_url?: string | null
          name: string
          parish?: string
          sort_order?: number
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          image_url?: string | null
          name?: string
          parish?: string
          sort_order?: number
        }
        Relationships: []
      }
      homepage_promos: {
        Row: {
          active: boolean
          body: string | null
          created_at: string
          cta_label: string | null
          cta_link: string | null
          id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          body?: string | null
          created_at?: string
          cta_label?: string | null
          cta_link?: string | null
          id?: string
          title: string
        }
        Update: {
          active?: boolean
          body?: string | null
          created_at?: string
          cta_label?: string | null
          cta_link?: string | null
          id?: string
          title?: string
        }
        Relationships: []
      }
      invoices: {
        Row: {
          amount: number
          created_at: string
          customer_id: string
          id: string
          invoice_number: string
          job_id: string
          job_location: string
          job_title: string
          lawn_size: string | null
          parish: string
          payment_date: string
          payment_reference: string
          pdf_url: string | null
          platform_fee: number
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          customer_id: string
          id?: string
          invoice_number: string
          job_id: string
          job_location: string
          job_title: string
          lawn_size?: string | null
          parish: string
          payment_date: string
          payment_reference: string
          pdf_url?: string | null
          platform_fee: number
        }
        Update: {
          amount?: number
          created_at?: string
          customer_id?: string
          id?: string
          invoice_number?: string
          job_id?: string
          job_location?: string
          job_title?: string
          lawn_size?: string | null
          parish?: string
          payment_date?: string
          payment_reference?: string
          pdf_url?: string | null
          platform_fee?: number
        }
        Relationships: [
          {
            foreignKeyName: "invoices_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      job_completion_photos: {
        Row: {
          created_at: string
          id: string
          job_id: string
          photo_type: string
          photo_url: string
          uploaded_by: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          job_id: string
          photo_type?: string
          photo_url: string
          uploaded_by: string
        }
        Update: {
          created_at?: string
          id?: string
          job_id?: string
          photo_type?: string
          photo_url?: string
          uploaded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_completion_photos_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      job_disputes: {
        Row: {
          created_at: string
          customer_id: string
          id: string
          job_id: string
          reason: string
          resolved_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_id: string
          id?: string
          job_id: string
          reason: string
          resolved_at?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          customer_id?: string
          id?: string
          job_id?: string
          reason?: string
          resolved_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_disputes_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      job_photos: {
        Row: {
          created_at: string | null
          id: string
          job_id: string
          photo_url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          job_id: string
          photo_url: string
        }
        Update: {
          created_at?: string | null
          id?: string
          job_id?: string
          photo_url?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_photos_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      job_proposals: {
        Row: {
          created_at: string | null
          id: string
          job_id: string
          message: string | null
          proposed_price: number
          provider_id: string
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          job_id: string
          message?: string | null
          proposed_price: number
          provider_id: string
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          job_id?: string
          message?: string | null
          proposed_price?: number
          provider_id?: string
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "job_proposals_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      job_requests: {
        Row: {
          accepted_at: string | null
          accepted_provider_id: string | null
          additional_requirements: string | null
          base_price: number
          community: string | null
          completed_at: string | null
          created_at: string | null
          customer_id: string
          customer_offer: number | null
          description: string | null
          final_price: number | null
          id: string
          is_late_completion: boolean | null
          lawn_size: string | null
          location: string
          parish: string
          payment_confirmed_at: string | null
          payment_confirmed_by: string | null
          payment_reference: string | null
          payment_status: string | null
          platform_fee: number | null
          preferred_date: string | null
          preferred_time: string | null
          provider_completed_at: string | null
          provider_payout: number | null
          status: string | null
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          accepted_provider_id?: string | null
          additional_requirements?: string | null
          base_price?: number
          community?: string | null
          completed_at?: string | null
          created_at?: string | null
          customer_id: string
          customer_offer?: number | null
          description?: string | null
          final_price?: number | null
          id?: string
          is_late_completion?: boolean | null
          lawn_size?: string | null
          location: string
          parish?: string
          payment_confirmed_at?: string | null
          payment_confirmed_by?: string | null
          payment_reference?: string | null
          payment_status?: string | null
          platform_fee?: number | null
          preferred_date?: string | null
          preferred_time?: string | null
          provider_completed_at?: string | null
          provider_payout?: number | null
          status?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          accepted_at?: string | null
          accepted_provider_id?: string | null
          additional_requirements?: string | null
          base_price?: number
          community?: string | null
          completed_at?: string | null
          created_at?: string | null
          customer_id?: string
          customer_offer?: number | null
          description?: string | null
          final_price?: number | null
          id?: string
          is_late_completion?: boolean | null
          lawn_size?: string | null
          location?: string
          parish?: string
          payment_confirmed_at?: string | null
          payment_confirmed_by?: string | null
          payment_reference?: string | null
          payment_status?: string | null
          platform_fee?: number | null
          preferred_date?: string | null
          preferred_time?: string | null
          provider_completed_at?: string | null
          provider_payout?: number | null
          status?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      messages: {
        Row: {
          content: string
          created_at: string
          id: string
          job_id: string
          read_at: string | null
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          job_id: string
          read_at?: string | null
          sender_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          job_id?: string
          read_at?: string | null
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          address: string | null
          avatar_url: string | null
          bio: string | null
          company_name: string | null
          created_at: string | null
          first_name: string | null
          full_name: string | null
          id: string
          last_name: string | null
          phone_number: string | null
          updated_at: string | null
          user_role: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          avatar_url?: string | null
          bio?: string | null
          company_name?: string | null
          created_at?: string | null
          first_name?: string | null
          full_name?: string | null
          id: string
          last_name?: string | null
          phone_number?: string | null
          updated_at?: string | null
          user_role?: string
        }
        Update: {
          address?: string | null
          avatar_url?: string | null
          bio?: string | null
          company_name?: string | null
          created_at?: string | null
          first_name?: string | null
          full_name?: string | null
          id?: string
          last_name?: string | null
          phone_number?: string | null
          updated_at?: string | null
          user_role?: string
        }
        Relationships: []
      }
      provider_banking_details: {
        Row: {
          account_number: string
          account_type: Database["public"]["Enums"]["account_type"]
          admin_notes: string | null
          bank_name: Database["public"]["Enums"]["supported_bank"]
          branch_name: string
          branch_number: string | null
          created_at: string
          full_legal_name: string
          id: string
          provider_id: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["banking_status"]
          trn: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_number: string
          account_type: Database["public"]["Enums"]["account_type"]
          admin_notes?: string | null
          bank_name: Database["public"]["Enums"]["supported_bank"]
          branch_name: string
          branch_number?: string | null
          created_at?: string
          full_legal_name: string
          id?: string
          provider_id: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["banking_status"]
          trn: string
          updated_at?: string
        }
        Update: {
          account_number?: string
          account_type?: Database["public"]["Enums"]["account_type"]
          admin_notes?: string | null
          bank_name?: Database["public"]["Enums"]["supported_bank"]
          branch_name?: string
          branch_number?: string | null
          created_at?: string
          full_legal_name?: string
          id?: string
          provider_id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["banking_status"]
          trn?: string
          updated_at?: string
        }
        Relationships: []
      }
      provider_community_assignments: {
        Row: {
          assigned_by: string
          community: string
          created_at: string
          id: string
          provider_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_by: string
          community: string
          created_at?: string
          id?: string
          provider_id: string
        }
        Update: {
          assigned_by?: string
          community?: string
          created_at?: string
          id?: string
          provider_id?: string
        }
        Relationships: []
      }
      provider_payouts: {
        Row: {
          amount: number
          created_at: string
          id: string
          job_ids: string[]
          jobs_count: number
          payout_date: string
          provider_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          id?: string
          job_ids?: string[]
          jobs_count?: number
          payout_date?: string
          provider_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          job_ids?: string[]
          jobs_count?: number
          payout_date?: string
          provider_id?: string
        }
        Relationships: []
      }
      provider_verifications: {
        Row: {
          created_at: string
          document_back_url: string | null
          document_type: Database["public"]["Enums"]["id_document_type"]
          document_url: string
          id: string
          provider_id: string
          rejection_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          selfie_url: string | null
          status: Database["public"]["Enums"]["verification_status"]
          submitted_at: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          document_back_url?: string | null
          document_type: Database["public"]["Enums"]["id_document_type"]
          document_url: string
          id?: string
          provider_id: string
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          selfie_url?: string | null
          status?: Database["public"]["Enums"]["verification_status"]
          submitted_at?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          document_back_url?: string | null
          document_type?: Database["public"]["Enums"]["id_document_type"]
          document_url?: string
          id?: string
          provider_id?: string
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          selfie_url?: string | null
          status?: Database["public"]["Enums"]["verification_status"]
          submitted_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      proxy_sessions: {
        Row: {
          created_at: string
          customer_id: string
          expires_at: string
          id: string
          job_id: string
          provider_id: string
          status: string
          twilio_proxy_number: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_id: string
          expires_at?: string
          id?: string
          job_id: string
          provider_id: string
          status?: string
          twilio_proxy_number: string
        }
        Update: {
          created_at?: string
          customer_id?: string
          expires_at?: string
          id?: string
          job_id?: string
          provider_id?: string
          status?: string
          twilio_proxy_number?: string
        }
        Relationships: [
          {
            foreignKeyName: "proxy_sessions_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: true
            referencedRelation: "job_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          p256dh: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          p256dh: string
          updated_at?: string
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          p256dh?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      referral_codes: {
        Row: {
          code: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      referral_credits: {
        Row: {
          amount: number
          created_at: string
          id: string
          referral_id: string | null
          source: string
          used: boolean
          used_at: string | null
          used_on_job_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string
          id?: string
          referral_id?: string | null
          source: string
          used?: boolean
          used_at?: string | null
          used_on_job_id?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          referral_id?: string | null
          source?: string
          used?: boolean
          used_at?: string | null
          used_on_job_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "referral_credits_referral_id_fkey"
            columns: ["referral_id"]
            isOneToOne: false
            referencedRelation: "referrals"
            referencedColumns: ["id"]
          },
        ]
      }
      referrals: {
        Row: {
          created_at: string
          id: string
          qualified_at: string | null
          qualifying_job_id: string | null
          referred_id: string
          referrer_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          qualified_at?: string | null
          qualifying_job_id?: string | null
          referred_id: string
          referrer_id: string
          status?: string
        }
        Update: {
          created_at?: string
          id?: string
          qualified_at?: string | null
          qualifying_job_id?: string | null
          referred_id?: string
          referrer_id?: string
          status?: string
        }
        Relationships: []
      }
      refund_requests: {
        Row: {
          admin_notes: string | null
          created_at: string
          customer_id: string
          id: string
          job_id: string
          reason: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          created_at?: string
          customer_id: string
          id?: string
          job_id: string
          reason: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          created_at?: string
          customer_id?: string
          id?: string
          job_id?: string
          reason?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "refund_requests_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          created_at: string | null
          id: string
          job_id: string
          rating: number
          reviewee_id: string
          reviewer_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          job_id: string
          rating: number
          reviewee_id: string
          reviewer_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          job_id?: string
          rating?: number
          reviewee_id?: string
          reviewer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      sensitive_data_access_logs: {
        Row: {
          accessed_at: string
          action: string
          admin_id: string
          id: string
          ip_address: string | null
          record_id: string
          table_name: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          accessed_at?: string
          action?: string
          admin_id: string
          id?: string
          ip_address?: string | null
          record_id: string
          table_name: string
          user_agent?: string | null
        }
        Update: {
          accessed_at?: string
          action?: string
          admin_id?: string
          id?: string
          ip_address?: string | null
          record_id?: string
          table_name?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      signup_analytics: {
        Row: {
          created_at: string
          id: string
          user_id: string
          user_role: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          user_id: string
          user_role: string
        }
        Update: {
          created_at?: string
          id?: string
          user_id?: string
          user_role?: string
        }
        Relationships: []
      }
      user_consents: {
        Row: {
          consent_type: string
          consent_version: string
          consented_at: string
          id: string
          ip_address: string | null
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          consent_type: string
          consent_version: string
          consented_at?: string
          id?: string
          ip_address?: string | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          consent_type?: string
          consent_version?: string
          consented_at?: string
          id?: string
          ip_address?: string | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      welcome_email_sent: {
        Row: {
          sent_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          sent_at?: string
          user_id: string
        }
        Update: {
          sent_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      provider_public_profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          company_name: string | null
          first_name: string | null
          full_name: string | null
          id: string | null
          user_role: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          company_name?: string | null
          first_name?: string | null
          full_name?: string | null
          id?: string | null
          user_role?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          company_name?: string | null
          first_name?: string | null
          full_name?: string | null
          id?: string | null
          user_role?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      apply_referral_credits: {
        Args: { _credit_count: number; _job_id: string }
        Returns: number
      }
      generate_referral_code: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_customer_id_by_email: {
        Args: { email_input: string }
        Returns: string
      }
      get_profile_safe: {
        Args: { target_user_id: string }
        Returns: {
          address: string
          avatar_url: string
          bio: string
          company_name: string
          first_name: string
          id: string
          last_name: string
          phone_number: string
          user_role: string
        }[]
      }
      get_provider_completed_jobs_count: {
        Args: { provider_id: string }
        Returns: number
      }
      get_provider_disputes_this_month: {
        Args: { provider_id: string }
        Returns: number
      }
      get_provider_job_listings: {
        Args: Record<PropertyKey, never>
        Returns: {
          additional_requirements: string
          base_price: number
          created_at: string
          customer_offer: number
          description: string
          final_price: number
          id: string
          lawn_size: string
          location: string
          parish: string
          preferred_date: string
          preferred_time: string
          provider_payout: number
          status: string
          title: string
        }[]
      }
      get_provider_late_jobs_this_month: {
        Args: { provider_id: string }
        Returns: number
      }
      get_public_provider_profile: {
        Args: { provider_id: string }
        Returns: {
          avatar_url: string
          bio: string
          company_name: string
          first_name: string
          full_name: string
          id: string
          user_role: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      has_verified_banking: { Args: { provider_id: string }; Returns: boolean }
      is_provider: { Args: { _user_id: string }; Returns: boolean }
      refund_referral_credits: { Args: { _job_id: string }; Returns: number }
      resolve_referral_code: { Args: { _code: string }; Returns: string }
    }
    Enums: {
      account_type: "savings" | "chequing"
      app_role: "admin" | "user"
      banking_status: "pending" | "verified" | "rejected"
      id_document_type: "drivers_license" | "passport" | "national_id"
      supported_bank: "scotiabank_jamaica" | "ncb_jamaica"
      verification_status: "pending" | "approved" | "rejected"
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
    Enums: {
      account_type: ["savings", "chequing"],
      app_role: ["admin", "user"],
      banking_status: ["pending", "verified", "rejected"],
      id_document_type: ["drivers_license", "passport", "national_id"],
      supported_bank: ["scotiabank_jamaica", "ncb_jamaica"],
      verification_status: ["pending", "approved", "rejected"],
    },
  },
} as const
