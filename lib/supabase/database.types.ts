// Generated from the public schema in supabase/migrations.
// Regenerate after schema changes with:
//   npx supabase gen types typescript --schema public --remote > lib/supabase/database.types.ts

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      club_profiles: {
        Row: {
          created_at: string;
          description: string;
          name: string;
          representative_email: string;
          representative_full_name: string;
          role: Database["public"]["Enums"]["app_role"];
          university: string;
          updated_at: string;
          user_id: string;
          website: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          description: string;
          name: string;
          representative_email: string;
          representative_full_name: string;
          role?: Database["public"]["Enums"]["app_role"];
          university: string;
          updated_at?: string;
          user_id: string;
          website?: string | null;
        };
        Update: {
          created_at?: string;
          description?: string;
          name?: string;
          representative_email?: string;
          representative_full_name?: string;
          role?: Database["public"]["Enums"]["app_role"];
          university?: string;
          updated_at?: string;
          user_id?: string;
          website?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "club_profiles_user_role_fkey";
            columns: ["user_id", "role"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id", "role"];
          },
        ];
      };
      club_requests: {
        Row: {
          id: string;
          reviewed_at: string | null;
          reviewed_by: string | null;
          status: Database["public"]["Enums"]["request_status"];
          submitted_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          id?: string;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          status?: Database["public"]["Enums"]["request_status"];
          submitted_at?: string;
          user_id: string;
        };
        Update: {
          id?: string;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          status?: Database["public"]["Enums"]["request_status"];
          submitted_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "club_requests_reviewed_by_fkey";
            columns: ["reviewed_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "club_requests_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "club_profiles";
            referencedColumns: ["user_id"];
          },
        ];
      };
      event_registrations: {
        Row: {
          event_id: string;
          id: string;
          registered_at: string;
          student_id: string;
        };
        ComputedFields: never;
        Insert: {
          event_id: string;
          id?: string;
          registered_at?: string;
          student_id: string;
        };
        Update: {
          event_id?: string;
          id?: string;
          registered_at?: string;
          student_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "event_registrations_event_id_fkey";
            columns: ["event_id"];
            isOneToOne: false;
            referencedRelation: "events";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "event_registrations_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: false;
            referencedRelation: "student_profiles";
            referencedColumns: ["user_id"];
          },
        ];
      };
      event_requests: {
        Row: {
          club_id: string;
          event_id: string;
          id: string;
          reviewed_at: string | null;
          reviewed_by: string | null;
          status: Database["public"]["Enums"]["request_status"];
          submitted_at: string;
        };
        ComputedFields: never;
        Insert: {
          club_id: string;
          event_id: string;
          id?: string;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          status?: Database["public"]["Enums"]["request_status"];
          submitted_at?: string;
        };
        Update: {
          club_id?: string;
          event_id?: string;
          id?: string;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          status?: Database["public"]["Enums"]["request_status"];
          submitted_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "event_requests_club_id_fkey";
            columns: ["club_id"];
            isOneToOne: false;
            referencedRelation: "club_profiles";
            referencedColumns: ["user_id"];
          },
          {
            foreignKeyName: "event_requests_event_club_fkey";
            columns: ["event_id", "club_id"];
            isOneToOne: false;
            referencedRelation: "events";
            referencedColumns: ["id", "club_id"];
          },
          {
            foreignKeyName: "event_requests_reviewed_by_fkey";
            columns: ["reviewed_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      events: {
        Row: {
          banner_url: string | null;
          category: string;
          club_id: string;
          contact_email: string;
          created_at: string;
          description: string;
          eligibility: string;
          end_date: string;
          format: Database["public"]["Enums"]["event_format"];
          id: string;
          max_participants: number | null;
          published_at: string | null;
          registration_deadline: string;
          registration_link: string;
          rules_url: string | null;
          start_date: string;
          team_max_size: number;
          team_min_size: number;
          title: string;
          updated_at: string;
          venue: string | null;
        };
        ComputedFields: never;
        Insert: {
          banner_url?: string | null;
          category: string;
          club_id: string;
          contact_email: string;
          created_at?: string;
          description: string;
          eligibility: string;
          end_date: string;
          format: Database["public"]["Enums"]["event_format"];
          id?: string;
          max_participants?: number | null;
          published_at?: string | null;
          registration_deadline: string;
          registration_link: string;
          rules_url?: string | null;
          start_date: string;
          team_max_size: number;
          team_min_size: number;
          title: string;
          updated_at?: string;
          venue?: string | null;
        };
        Update: {
          banner_url?: string | null;
          category?: string;
          club_id?: string;
          contact_email?: string;
          created_at?: string;
          description?: string;
          eligibility?: string;
          end_date?: string;
          format?: Database["public"]["Enums"]["event_format"];
          id?: string;
          max_participants?: number | null;
          published_at?: string | null;
          registration_deadline?: string;
          registration_link?: string;
          rules_url?: string | null;
          start_date?: string;
          team_max_size?: number;
          team_min_size?: number;
          title?: string;
          updated_at?: string;
          venue?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "events_club_id_fkey";
            columns: ["club_id"];
            isOneToOne: false;
            referencedRelation: "club_profiles";
            referencedColumns: ["user_id"];
          },
        ];
      };
      profiles: {
        Row: {
          auth_user_id: string;
          created_at: string;
          id: string;
          role: Database["public"]["Enums"]["app_role"];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          auth_user_id: string;
          created_at?: string;
          id?: string;
          role: Database["public"]["Enums"]["app_role"];
          updated_at?: string;
        };
        Update: {
          auth_user_id?: string;
          created_at?: string;
          id?: string;
          role: Database["public"]["Enums"]["app_role"];
          updated_at?: string;
        };
        Relationships: [];
      };
      student_profiles: {
        Row: {
          academic_year: string;
          created_at: string;
          field_of_study: string;
          full_name: string;
          personal_email: string;
          role: Database["public"]["Enums"]["app_role"];
          skills: string[];
          university: string;
          university_email: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          academic_year: string;
          created_at?: string;
          field_of_study: string;
          full_name: string;
          personal_email: string;
          role?: Database["public"]["Enums"]["app_role"];
          skills?: string[];
          university: string;
          university_email: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          academic_year?: string;
          created_at?: string;
          field_of_study?: string;
          full_name?: string;
          personal_email?: string;
          role?: Database["public"]["Enums"]["app_role"];
          skills?: string[];
          university?: string;
          university_email?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "student_profiles_user_role_fkey";
            columns: ["user_id", "role"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id", "role"];
          },
        ];
      };
      student_requests: {
        Row: {
          id: string;
          reviewed_at: string | null;
          reviewed_by: string | null;
          status: Database["public"]["Enums"]["request_status"];
          submitted_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          id?: string;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          status?: Database["public"]["Enums"]["request_status"];
          submitted_at?: string;
          user_id: string;
        };
        Update: {
          id?: string;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          status?: Database["public"]["Enums"]["request_status"];
          submitted_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "student_requests_reviewed_by_fkey";
            columns: ["reviewed_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "student_requests_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "student_profiles";
            referencedColumns: ["user_id"];
          },
        ];
      };
      team_members: {
        Row: {
          id: string;
          joined_at: string;
          role: Database["public"]["Enums"]["team_member_role"];
          status: Database["public"]["Enums"]["team_member_status"];
          student_id: string;
          team_id: string;
        };
        ComputedFields: never;
        Insert: {
          id?: string;
          joined_at?: string;
          role?: Database["public"]["Enums"]["team_member_role"];
          status?: Database["public"]["Enums"]["team_member_status"];
          student_id: string;
          team_id: string;
        };
        Update: {
          id?: string;
          joined_at?: string;
          role?: Database["public"]["Enums"]["team_member_role"];
          status?: Database["public"]["Enums"]["team_member_status"];
          student_id?: string;
          team_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "team_members_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: false;
            referencedRelation: "student_profiles";
            referencedColumns: ["user_id"];
          },
          {
            foreignKeyName: "team_members_team_id_fkey";
            columns: ["team_id"];
            isOneToOne: false;
            referencedRelation: "teams";
            referencedColumns: ["id"];
          },
        ];
      };
      teams: {
        Row: {
          created_at: string;
          created_by: string;
          event_id: string;
          id: string;
          is_open: boolean;
          looking_for: string[];
          max_members: number;
          name: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          created_by: string;
          event_id: string;
          id?: string;
          is_open?: boolean;
          looking_for?: string[];
          max_members: number;
          name: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          created_by?: string;
          event_id?: string;
          id?: string;
          is_open?: boolean;
          looking_for?: string[];
          max_members?: number;
          name?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "teams_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "student_profiles";
            referencedColumns: ["user_id"];
          },
          {
            foreignKeyName: "teams_event_id_fkey";
            columns: ["event_id"];
            isOneToOne: false;
            referencedRelation: "events";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      register_student_account: {
        Args: {
          p_auth_user_id: string;
          p_full_name: string;
          p_personal_email: string;
          p_university: string;
          p_university_email: string;
          p_field_of_study: string;
          p_academic_year: string;
          p_skills: string[];
        };
        Returns: string;
      };
      register_club_account: {
        Args: {
          p_auth_user_id: string;
          p_name: string;
          p_university: string;
          p_description: string;
          p_website: string | null;
          p_representative_full_name: string;
          p_representative_email: string;
        };
        Returns: string;
      };
      review_student_request: {
        Args: {
          p_admin_profile_id: string;
          p_request_id: string;
          p_decision: Database["public"]["Enums"]["request_status"];
        };
        Returns: Database["public"]["Tables"]["student_requests"]["Row"];
      };
      review_club_request: {
        Args: {
          p_admin_profile_id: string;
          p_request_id: string;
          p_decision: Database["public"]["Enums"]["request_status"];
        };
        Returns: Database["public"]["Tables"]["club_requests"]["Row"];
      };
      review_event_request: {
        Args: {
          p_admin_profile_id: string;
          p_request_id: string;
          p_decision: Database["public"]["Enums"]["request_status"];
        };
        Returns: Database["public"]["Tables"]["event_requests"]["Row"];
      };
      submit_event_request: {
        Args: {
          p_club_id: string;
          p_title: string;
          p_description: string;
          p_category: string;
          p_start_date: string;
          p_end_date: string;
          p_format: Database["public"]["Enums"]["event_format"];
          p_venue: string | null;
          p_registration_deadline: string;
          p_registration_link: string;
          p_team_min_size: number;
          p_team_max_size: number;
          p_eligibility: string;
          p_contact_email: string;
          p_rules_url: string | null;
          p_max_participants: number | null;
        };
        Returns: string;
      };
    };
    Enums: {
      app_role: "admin" | "student" | "club";
      event_format: "in_person" | "online" | "hybrid";
      request_status: "pending" | "approved" | "rejected";
      team_member_role: "lead" | "member";
      team_member_status: "joined";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "student", "club"],
      event_format: ["in_person", "online", "hybrid"],
      request_status: ["pending", "approved", "rejected"],
      team_member_role: ["lead", "member"],
      team_member_status: ["joined"],
    },
  },
} as const;
