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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      inventory_items: {
        Row: {
          archived_at: string | null
          created_at: string
          current_stock: number
          id: string
          low_stock_threshold: number
          name: string
          reset_stock: number | null
          restaurant_id: string
          unit: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          created_at?: string
          current_stock?: number
          id?: string
          low_stock_threshold?: number
          name: string
          reset_stock?: number | null
          restaurant_id: string
          unit?: string
          updated_at?: string
        }
        Update: {
          archived_at?: string | null
          created_at?: string
          current_stock?: number
          id?: string
          low_stock_threshold?: number
          name?: string
          reset_stock?: number | null
          restaurant_id?: string
          unit?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_items_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      menu_categories: {
        Row: {
          active: boolean
          created_at: string
          id: string
          name: string
          name_en: string | null
          name_fr: string | null
          restaurant_id: string
          sort_order: number
          station: Database["public"]["Enums"]["station"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          id?: string
          name: string
          name_en?: string | null
          name_fr?: string | null
          restaurant_id: string
          sort_order?: number
          station?: Database["public"]["Enums"]["station"]
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          name?: string
          name_en?: string | null
          name_fr?: string | null
          restaurant_id?: string
          sort_order?: number
          station?: Database["public"]["Enums"]["station"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "menu_categories_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      menu_item_options: {
        Row: {
          archived_at: string | null
          created_at: string
          group_name: string
          group_name_en: string | null
          group_name_fr: string | null
          id: string
          menu_item_id: string
          name: string
          name_en: string | null
          name_fr: string | null
          price_delta: number
          restaurant_id: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          created_at?: string
          group_name: string
          group_name_en?: string | null
          group_name_fr?: string | null
          id?: string
          menu_item_id: string
          name: string
          name_en?: string | null
          name_fr?: string | null
          price_delta?: number
          restaurant_id: string
          sort_order?: number
        }
        Update: {
          archived_at?: string | null
          created_at?: string
          group_name?: string
          group_name_en?: string | null
          group_name_fr?: string | null
          id?: string
          menu_item_id?: string
          name?: string
          name_en?: string | null
          name_fr?: string | null
          price_delta?: number
          restaurant_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "menu_item_options_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "menu_item_options_restaurant_id_menu_item_id_fkey"
            columns: ["restaurant_id", "menu_item_id"]
            isOneToOne: false
            referencedRelation: "menu_items"
            referencedColumns: ["restaurant_id", "id"]
          },
        ]
      }
      menu_items: {
        Row: {
          allergens: Database["public"]["Enums"]["allergen"][]
          archived_at: string | null
          available: boolean
          category_id: string
          created_at: string
          description: string | null
          description_en: string | null
          description_fr: string | null
          id: string
          image_url: string | null
          name: string
          name_en: string | null
          name_fr: string | null
          price: number
          restaurant_id: string
          sold_out: boolean
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          allergens?: Database["public"]["Enums"]["allergen"][]
          archived_at?: string | null
          available?: boolean
          category_id: string
          created_at?: string
          description?: string | null
          description_en?: string | null
          description_fr?: string | null
          id?: string
          image_url?: string | null
          name: string
          name_en?: string | null
          name_fr?: string | null
          price: number
          restaurant_id: string
          sold_out?: boolean
          sort_order?: number
          updated_at?: string
        }
        Update: {
          allergens?: Database["public"]["Enums"]["allergen"][]
          archived_at?: string | null
          available?: boolean
          category_id?: string
          created_at?: string
          description?: string | null
          description_en?: string | null
          description_fr?: string | null
          id?: string
          image_url?: string | null
          name?: string
          name_en?: string | null
          name_fr?: string | null
          price?: number
          restaurant_id?: string
          sold_out?: boolean
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "menu_items_restaurant_id_category_id_fkey"
            columns: ["restaurant_id", "category_id"]
            isOneToOne: false
            referencedRelation: "menu_categories"
            referencedColumns: ["restaurant_id", "id"]
          },
          {
            foreignKeyName: "menu_items_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          created_at: string
          id: string
          menu_item_id: string
          name_snapshot: string
          note: string | null
          options: NonNullable<Json>
          order_id: string
          quantity: number
          restaurant_id: string
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          menu_item_id: string
          name_snapshot: string
          note?: string | null
          options?: NonNullable<Json>
          order_id: string
          quantity: number
          restaurant_id: string
          unit_price: number
        }
        Update: {
          created_at?: string
          id?: string
          menu_item_id?: string
          name_snapshot?: string
          note?: string | null
          options?: NonNullable<Json>
          order_id?: string
          quantity?: number
          restaurant_id?: string
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_restaurant_id_menu_item_id_fkey"
            columns: ["restaurant_id", "menu_item_id"]
            isOneToOne: false
            referencedRelation: "menu_items"
            referencedColumns: ["restaurant_id", "id"]
          },
          {
            foreignKeyName: "order_items_restaurant_id_order_id_fkey"
            columns: ["restaurant_id", "order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["restaurant_id", "id"]
          },
        ]
      }
      orders: {
        Row: {
          cancel_reason: string | null
          cancelled_at: string | null
          client_request_id: string
          created_at: string
          id: string
          in_preparation_at: string | null
          needs_confirmation: boolean
          placed_by: string | null
          pos_booked_at: string | null
          pos_last_error: string | null
          pos_next_attempt_at: string | null
          pos_push_attempts: number
          pos_push_status: string | null
          ready_at: string | null
          restaurant_id: string
          round_number: number
          served_at: string | null
          session_id: string
          status: Database["public"]["Enums"]["order_status"]
          table_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cancel_reason?: string | null
          cancelled_at?: string | null
          client_request_id: string
          created_at?: string
          id?: string
          in_preparation_at?: string | null
          needs_confirmation?: boolean
          placed_by?: string | null
          pos_booked_at?: string | null
          pos_last_error?: string | null
          pos_next_attempt_at?: string | null
          pos_push_attempts?: number
          pos_push_status?: string | null
          ready_at?: string | null
          restaurant_id: string
          round_number: number
          served_at?: string | null
          session_id: string
          status?: Database["public"]["Enums"]["order_status"]
          table_id: string
          updated_at?: string
        }
        Update: {
          cancel_reason?: string | null
          cancelled_at?: string | null
          client_request_id?: string
          created_at?: string
          id?: string
          in_preparation_at?: string | null
          needs_confirmation?: boolean
          placed_by?: string | null
          pos_booked_at?: string | null
          pos_last_error?: string | null
          pos_next_attempt_at?: string | null
          pos_push_attempts?: number
          pos_push_status?: string | null
          ready_at?: string | null
          restaurant_id?: string
          round_number?: number
          served_at?: string | null
          session_id?: string
          status?: Database["public"]["Enums"]["order_status"]
          table_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_restaurant_id_session_id_fkey"
            columns: ["restaurant_id", "session_id"]
            isOneToOne: false
            referencedRelation: "table_sessions"
            referencedColumns: ["restaurant_id", "id"]
          },
          {
            foreignKeyName: "orders_restaurant_id_table_id_fkey"
            columns: ["restaurant_id", "table_id"]
            isOneToOne: false
            referencedRelation: "tables"
            referencedColumns: ["restaurant_id", "id"]
          },
        ]
      }
      platform_admins: {
        Row: {
          created_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      pos_connections: {
        Row: {
          config: NonNullable<Json>
          created_at: string
          id: string
          provider: string
          restaurant_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          config?: NonNullable<Json>
          created_at?: string
          id?: string
          provider?: string
          restaurant_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          config?: NonNullable<Json>
          created_at?: string
          id?: string
          provider?: string
          restaurant_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pos_connections_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: true
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      pos_sync_log: {
        Row: {
          action: string
          attempt: number
          connection_id: string
          created_at: string
          error: string | null
          id: string
          order_id: string | null
          payload: Json | null
          response: Json | null
          restaurant_id: string
          success: boolean
        }
        ComputedFields: never
        Insert: {
          action: string
          attempt?: number
          connection_id: string
          created_at?: string
          error?: string | null
          id?: string
          order_id?: string | null
          payload?: Json | null
          response?: Json | null
          restaurant_id: string
          success?: boolean
        }
        Update: {
          action?: string
          attempt?: number
          connection_id?: string
          created_at?: string
          error?: string | null
          id?: string
          order_id?: string | null
          payload?: Json | null
          response?: Json | null
          restaurant_id?: string
          success?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "pos_sync_log_restaurant_id_connection_id_fkey"
            columns: ["restaurant_id", "connection_id"]
            isOneToOne: false
            referencedRelation: "pos_connections"
            referencedColumns: ["restaurant_id", "id"]
          },
          {
            foreignKeyName: "pos_sync_log_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      recipe_lines: {
        Row: {
          created_at: string
          id: string
          inventory_item_id: string
          menu_item_id: string
          quantity_per_portion: number
          restaurant_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          inventory_item_id: string
          menu_item_id: string
          quantity_per_portion: number
          restaurant_id: string
        }
        Update: {
          created_at?: string
          id?: string
          inventory_item_id?: string
          menu_item_id?: string
          quantity_per_portion?: number
          restaurant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "recipe_lines_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipe_lines_restaurant_id_inventory_item_id_fkey"
            columns: ["restaurant_id", "inventory_item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["restaurant_id", "id"]
          },
          {
            foreignKeyName: "recipe_lines_restaurant_id_menu_item_id_fkey"
            columns: ["restaurant_id", "menu_item_id"]
            isOneToOne: false
            referencedRelation: "menu_items"
            referencedColumns: ["restaurant_id", "id"]
          },
        ]
      }
      restaurant_members: {
        Row: {
          created_at: string
          id: string
          restaurant_id: string
          role: Database["public"]["Enums"]["member_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          restaurant_id: string
          role: Database["public"]["Enums"]["member_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          restaurant_id?: string
          role?: Database["public"]["Enums"]["member_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "restaurant_members_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      restaurants: {
        Row: {
          account_status: string
          brand_color: string | null
          created_at: string
          id: string
          is_demo: boolean
          kitchen_alert_minutes: number
          kitchen_warn_minutes: number
          logo_url: string | null
          max_lines_per_order: number
          max_qty_per_line: number
          name: string
          opening_hours: NonNullable<Json>
          ordering_enabled: boolean
          require_first_order_confirmation: boolean
          slug: string | null
          timezone: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_status?: string
          brand_color?: string | null
          created_at?: string
          id?: string
          is_demo?: boolean
          kitchen_alert_minutes?: number
          kitchen_warn_minutes?: number
          logo_url?: string | null
          max_lines_per_order?: number
          max_qty_per_line?: number
          name: string
          opening_hours?: NonNullable<Json>
          ordering_enabled?: boolean
          require_first_order_confirmation?: boolean
          slug?: string | null
          timezone?: string
          updated_at?: string
        }
        Update: {
          account_status?: string
          brand_color?: string | null
          created_at?: string
          id?: string
          is_demo?: boolean
          kitchen_alert_minutes?: number
          kitchen_warn_minutes?: number
          logo_url?: string | null
          max_lines_per_order?: number
          max_qty_per_line?: number
          name?: string
          opening_hours?: NonNullable<Json>
          ordering_enabled?: boolean
          require_first_order_confirmation?: boolean
          slug?: string | null
          timezone?: string
          updated_at?: string
        }
        Relationships: []
      }
      service_requests: {
        Row: {
          created_at: string
          handled_at: string | null
          handled_by: string | null
          id: string
          payment_preference:
            | Database["public"]["Enums"]["payment_preference"]
            | null
          restaurant_id: string
          session_id: string | null
          status: Database["public"]["Enums"]["service_request_status"]
          table_id: string
          type: Database["public"]["Enums"]["service_request_type"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          handled_at?: string | null
          handled_by?: string | null
          id?: string
          payment_preference?:
            | Database["public"]["Enums"]["payment_preference"]
            | null
          restaurant_id: string
          session_id?: string | null
          status?: Database["public"]["Enums"]["service_request_status"]
          table_id: string
          type: Database["public"]["Enums"]["service_request_type"]
        }
        Update: {
          created_at?: string
          handled_at?: string | null
          handled_by?: string | null
          id?: string
          payment_preference?:
            | Database["public"]["Enums"]["payment_preference"]
            | null
          restaurant_id?: string
          session_id?: string | null
          status?: Database["public"]["Enums"]["service_request_status"]
          table_id?: string
          type?: Database["public"]["Enums"]["service_request_type"]
        }
        Relationships: [
          {
            foreignKeyName: "service_requests_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_requests_restaurant_id_session_id_fkey"
            columns: ["restaurant_id", "session_id"]
            isOneToOne: false
            referencedRelation: "table_sessions"
            referencedColumns: ["restaurant_id", "id"]
          },
          {
            foreignKeyName: "service_requests_restaurant_id_table_id_fkey"
            columns: ["restaurant_id", "table_id"]
            isOneToOne: false
            referencedRelation: "tables"
            referencedColumns: ["restaurant_id", "id"]
          },
        ]
      }
      stock_movements: {
        Row: {
          created_at: string
          created_by: string | null
          delta: number
          id: string
          inventory_item_id: string
          note: string | null
          order_id: string | null
          reason: Database["public"]["Enums"]["stock_reason"]
          restaurant_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          delta: number
          id?: string
          inventory_item_id: string
          note?: string | null
          order_id?: string | null
          reason: Database["public"]["Enums"]["stock_reason"]
          restaurant_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          delta?: number
          id?: string
          inventory_item_id?: string
          note?: string | null
          order_id?: string | null
          reason?: Database["public"]["Enums"]["stock_reason"]
          restaurant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_movements_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_restaurant_id_inventory_item_id_fkey"
            columns: ["restaurant_id", "inventory_item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["restaurant_id", "id"]
          },
        ]
      }
      table_sessions: {
        Row: {
          closed_at: string | null
          closed_by: string | null
          confirmed: boolean
          created_at: string
          id: string
          last_activity_at: string
          opened_at: string
          restaurant_id: string
          table_id: string
        }
        ComputedFields: never
        Insert: {
          closed_at?: string | null
          closed_by?: string | null
          confirmed?: boolean
          created_at?: string
          id?: string
          last_activity_at?: string
          opened_at?: string
          restaurant_id: string
          table_id: string
        }
        Update: {
          closed_at?: string | null
          closed_by?: string | null
          confirmed?: boolean
          created_at?: string
          id?: string
          last_activity_at?: string
          opened_at?: string
          restaurant_id?: string
          table_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "table_sessions_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "table_sessions_restaurant_id_table_id_fkey"
            columns: ["restaurant_id", "table_id"]
            isOneToOne: false
            referencedRelation: "tables"
            referencedColumns: ["restaurant_id", "id"]
          },
        ]
      }
      tables: {
        Row: {
          active: boolean
          area: string | null
          created_at: string
          id: string
          number: number
          qr_token: string
          restaurant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          area?: string | null
          created_at?: string
          id?: string
          number: number
          qr_token?: string
          restaurant_id: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          area?: string | null
          created_at?: string
          id?: string
          number?: number
          qr_token?: string
          restaurant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tables_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      _check_table_fields: {
        Args: { _area: string; _number: number }
        Returns: undefined
      }
      _current_session: {
        Args: { _table_id: string }
        Returns: {
          closed_at: string | null
          closed_by: string | null
          confirmed: boolean
          created_at: string
          id: string
          last_activity_at: string
          opened_at: string
          restaurant_id: string
          table_id: string
        }
        SetofOptions: {
          from: "*"
          to: "table_sessions"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      _is_open_at: {
        Args: { _at: string; _hours: Json; _tz: string }
        Returns: boolean
      }
      _media_restaurant: { Args: { _name: string }; Returns: string }
      _menu_text: {
        Args: { _key: string; _max: number; _required: boolean; _v: Json }
        Returns: string
      }
      _option_ordered: { Args: { _id: string }; Returns: boolean }
      _parse_allergens: {
        Args: { _v: Json }
        Returns: Database["public"]["Enums"]["allergen"][]
      }
      _place_order_core: {
        Args: {
          p_client_request_id: string
          p_items: Json
          p_placed_by: string
          p_table_id: string
        }
        Returns: Json
      }
      _recompute_sold_out: {
        Args: { _menu_item_id: string }
        Returns: undefined
      }
      _resolve_table: {
        Args: { _token: string }
        Returns: {
          active: boolean
          area: string | null
          created_at: string
          id: string
          number: number
          qr_token: string
          restaurant_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "tables"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      _restore_order_stock: {
        Args: { _order_id: string; _user: string }
        Returns: undefined
      }
      _valid_opening_hours: { Args: { _h: Json }; Returns: boolean }
      add_restaurant_member: {
        Args: {
          p_restaurant_id: string
          p_role: Database["public"]["Enums"]["member_role"]
          p_user_id: string
        }
        Returns: undefined
      }
      admin_create_restaurant: {
        Args: { p_name: string; p_owner_user_id: string }
        Returns: string
      }
      admin_find_user_id: { Args: { p_email: string }; Returns: string }
      admin_list_restaurants: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_list_tables: {
        Args: { p_restaurant_id: string }
        Returns: {
          area: string
          id: string
          number: number
          qr_token: string
        }[]
      }
      admin_set_account_status: {
        Args: { p_restaurant_id: string; p_status: string }
        Returns: undefined
      }
      archive_inventory_item: {
        Args: { p_archived: boolean; p_id: string }
        Returns: undefined
      }
      archive_menu_item: {
        Args: { p_archived: boolean; p_id: string }
        Returns: undefined
      }
      claim_pos_orders: {
        Args: { p_limit?: number; p_restaurant_id: string }
        Returns: Json
      }
      close_table_session: {
        Args: { p_confirm_unbooked?: boolean; p_session_id: string }
        Returns: undefined
      }
      confirm_session: { Args: { p_session_id: string }; Returns: undefined }
      create_restaurant: { Args: { p_name: string }; Returns: string }
      create_service_request: {
        Args: {
          p_payment_preference?: Database["public"]["Enums"]["payment_preference"]
          p_token: string
          p_type: Database["public"]["Enums"]["service_request_type"]
        }
        Returns: Json
      }
      create_table: {
        Args: { p_area?: string; p_number: number; p_restaurant_id: string }
        Returns: string
      }
      delete_category: { Args: { p_id: string }; Returns: undefined }
      delete_menu_item: { Args: { p_id: string }; Returns: undefined }
      delete_table: { Args: { p_table_id: string }; Returns: undefined }
      get_menu: { Args: { p_token: string }; Returns: Json }
      get_my_dashboard_restaurants: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_my_visit: { Args: { p_token: string }; Returns: Json }
      get_restaurant_members: {
        Args: { p_restaurant_id: string }
        Returns: Json
      }
      get_staff_floor: { Args: { p_restaurant_id: string }; Returns: Json }
      get_staff_table_detail: { Args: { p_table_id: string }; Returns: Json }
      get_table_context: { Args: { p_token: string }; Returns: Json }
      handle_service_request: {
        Args: { p_request_id: string }
        Returns: undefined
      }
      has_role: {
        Args: {
          _restaurant_id: string
          _roles: Database["public"]["Enums"]["member_role"][]
        }
        Returns: boolean
      }
      is_member: { Args: { _restaurant_id: string }; Returns: boolean }
      is_platform_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      join_demo_restaurant: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      mark_pos_booked: { Args: { p_order_id: string }; Returns: undefined }
      place_order: {
        Args: { p_client_request_id: string; p_items: Json; p_token: string }
        Returns: Json
      }
      record_stock_movement: {
        Args: {
          p_delta: number
          p_inventory_item_id: string
          p_note?: string
          p_reason: Database["public"]["Enums"]["stock_reason"]
        }
        Returns: undefined
      }
      regenerate_table_token: { Args: { p_table_id: string }; Returns: string }
      remove_restaurant_member: {
        Args: { p_member_id: string }
        Returns: undefined
      }
      reorder_categories: {
        Args: { p_ids: string[]; p_restaurant_id: string }
        Returns: undefined
      }
      reorder_menu_items: {
        Args: { p_category_id: string; p_ids: string[] }
        Returns: undefined
      }
      reset_demo: { Args: { p_restaurant_id: string }; Returns: undefined }
      save_category: {
        Args: { p_data: Json; p_id: string; p_restaurant_id: string }
        Returns: string
      }
      save_inventory_item: {
        Args: { p_data: Json; p_id: string; p_restaurant_id: string }
        Returns: string
      }
      save_item_options: {
        Args: { p_menu_item_id: string; p_options: Json }
        Returns: undefined
      }
      save_menu_item: { Args: { p_data: Json; p_id: string }; Returns: string }
      set_item_availability: {
        Args: { p_available: boolean; p_menu_item_id: string }
        Returns: undefined
      }
      set_member_role: {
        Args: {
          p_member_id: string
          p_role: Database["public"]["Enums"]["member_role"]
        }
        Returns: undefined
      }
      set_order_status: {
        Args: {
          p_cancel_reason?: string
          p_order_id: string
          p_status: Database["public"]["Enums"]["order_status"]
        }
        Returns: undefined
      }
      set_ordering_enabled: {
        Args: { p_enabled: boolean; p_restaurant_id: string }
        Returns: undefined
      }
      set_pos_connection: {
        Args: {
          p_active: boolean
          p_config: Json
          p_provider: string
          p_restaurant_id: string
        }
        Returns: undefined
      }
      set_recipe_lines: {
        Args: { p_lines: Json; p_menu_item_id: string }
        Returns: undefined
      }
      set_table_active: {
        Args: { p_active: boolean; p_table_id: string }
        Returns: undefined
      }
      staff_place_order: {
        Args: { p_client_request_id: string; p_items: Json; p_table_id: string }
        Returns: Json
      }
      unmark_pos_booked: { Args: { p_order_id: string }; Returns: undefined }
      update_restaurant_settings: {
        Args: { p_restaurant_id: string; p_settings: Json }
        Returns: undefined
      }
      update_table: {
        Args: { p_area?: string; p_number: number; p_table_id: string }
        Returns: undefined
      }
    }
    Enums: {
      allergen:
        | "gluten"
        | "crustaceans"
        | "eggs"
        | "fish"
        | "peanuts"
        | "soybeans"
        | "milk"
        | "nuts"
        | "celery"
        | "mustard"
        | "sesame"
        | "sulphites"
        | "lupin"
        | "molluscs"
      member_role: "owner" | "manager" | "waiter" | "kitchen"
      order_status: "new" | "in_preparation" | "ready" | "served" | "cancelled"
      payment_preference: "cash" | "card"
      service_request_status: "open" | "handled"
      service_request_type: "call_waiter" | "request_bill"
      station: "kitchen" | "bar"
      stock_reason:
        | "order"
        | "cancellation"
        | "delivery"
        | "manual_correction"
        | "pos_sync"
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
      allergen: [
        "gluten",
        "crustaceans",
        "eggs",
        "fish",
        "peanuts",
        "soybeans",
        "milk",
        "nuts",
        "celery",
        "mustard",
        "sesame",
        "sulphites",
        "lupin",
        "molluscs",
      ],
      member_role: ["owner", "manager", "waiter", "kitchen"],
      order_status: ["new", "in_preparation", "ready", "served", "cancelled"],
      payment_preference: ["cash", "card"],
      service_request_status: ["open", "handled"],
      service_request_type: ["call_waiter", "request_bill"],
      station: ["kitchen", "bar"],
      stock_reason: [
        "order",
        "cancellation",
        "delivery",
        "manual_correction",
        "pos_sync",
      ],
    },
  },
} as const
