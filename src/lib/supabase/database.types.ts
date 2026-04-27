export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      organizations: {
        Row: {
          id: string;
          name: string;
          slug: string;
          owner_id: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          owner_id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["organizations"]["Insert"]>;
        Relationships: [];
      };
      organization_members: {
        Row: {
          id: string;
          organization_id: string;
          user_id: string;
          role: Database["public"]["Enums"]["organization_role"];
          display_name: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          user_id: string;
          role?: Database["public"]["Enums"]["organization_role"];
          display_name?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["organization_members"]["Insert"]>;
        Relationships: [];
      };
      stories: {
        Row: {
          id: string;
          organization_id: string;
          title: string;
          slug: string | null;
          dek: string | null;
          body: string | null;
          status: Database["public"]["Enums"]["story_status"];
          channel: string;
          publication_id: string | null;
          section_id: string | null;
          author_id: string | null;
          editor_id: string | null;
          due_at: string | null;
          publish_at: string | null;
          created_by: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          title: string;
          slug?: string | null;
          dek?: string | null;
          body?: string | null;
          status?: Database["public"]["Enums"]["story_status"];
          channel?: string;
          publication_id?: string | null;
          section_id?: string | null;
          author_id?: string | null;
          editor_id?: string | null;
          due_at?: string | null;
          publish_at?: string | null;
          created_by?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["stories"]["Insert"]>;
        Relationships: [];
      };
      style_guide_rules: {
        Row: {
          id: string;
          organization_id: string;
          name: string;
          category: string;
          rule_type: string;
          pattern: string | null;
          guidance: string;
          replacement: string | null;
          severity: Database["public"]["Enums"]["style_rule_severity"];
          enabled: boolean;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          name: string;
          category: string;
          rule_type?: string;
          pattern?: string | null;
          guidance: string;
          replacement?: string | null;
          severity?: Database["public"]["Enums"]["style_rule_severity"];
          enabled?: boolean;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["style_guide_rules"]["Insert"]>;
        Relationships: [];
      };
      proofreading_runs: {
        Row: {
          id: string;
          organization_id: string;
          story_id: string | null;
          story_version_id: string | null;
          requested_by: string;
          content_type: string;
          model: string;
          summary: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          story_id?: string | null;
          story_version_id?: string | null;
          requested_by?: string;
          content_type: string;
          model: string;
          summary?: Json;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["proofreading_runs"]["Insert"]>;
        Relationships: [];
      };
      proofreading_issues: {
        Row: {
          id: string;
          run_id: string;
          organization_id: string;
          rule_id: string | null;
          severity: Database["public"]["Enums"]["style_rule_severity"];
          original_text: string;
          suggestion: string;
          explanation: string;
          confidence: number;
          position: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          run_id: string;
          organization_id: string;
          rule_id?: string | null;
          severity: Database["public"]["Enums"]["style_rule_severity"];
          original_text: string;
          suggestion: string;
          explanation: string;
          confidence: number;
          position?: Json;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["proofreading_issues"]["Insert"]>;
        Relationships: [];
      };
      ai_usage_events: {
        Row: {
          id: string;
          organization_id: string;
          user_id: string;
          feature: string;
          model: string | null;
          input_tokens: number;
          output_tokens: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          user_id: string;
          feature: string;
          model?: string | null;
          input_tokens?: number;
          output_tokens?: number;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["ai_usage_events"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      organization_role:
        | "owner"
        | "admin"
        | "editor"
        | "reporter"
        | "designer"
        | "freelancer"
        | "advertiser"
        | "subscriber";
      story_status:
        | "pitch"
        | "assigned"
        | "draft"
        | "in_review"
        | "copy_edit"
        | "fact_check"
        | "ready"
        | "scheduled"
        | "published"
        | "archived";
      style_rule_severity: "critical" | "warning" | "suggestion";
    };
    CompositeTypes: Record<string, never>;
  };
};