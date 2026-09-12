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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      achievements: {
        Row: {
          achieved_on: string | null
          achievement_type: string | null
          created_at: string
          description: string | null
          id: string
          status: Database["public"]["Enums"]["content_status"]
          student_uuid: string
          title: string
          updated_at: string
        }
        Insert: {
          achieved_on?: string | null
          achievement_type?: string | null
          created_at?: string
          description?: string | null
          id?: string
          status?: Database["public"]["Enums"]["content_status"]
          student_uuid: string
          title: string
          updated_at?: string
        }
        Update: {
          achieved_on?: string | null
          achievement_type?: string | null
          created_at?: string
          description?: string | null
          id?: string
          status?: Database["public"]["Enums"]["content_status"]
          student_uuid?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "achievements_student_uuid_fkey"
            columns: ["student_uuid"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      attendance_records: {
        Row: {
          classes_attended: number | null
          created_at: string
          id: string
          percentage: number | null
          period_label: string
          student_uuid: string
          total_classes: number | null
        }
        Insert: {
          classes_attended?: number | null
          created_at?: string
          id?: string
          percentage?: number | null
          period_label?: string
          student_uuid: string
          total_classes?: number | null
        }
        Update: {
          classes_attended?: number | null
          created_at?: string
          id?: string
          percentage?: number | null
          period_label?: string
          student_uuid?: string
          total_classes?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "attendance_records_student_uuid_fkey"
            columns: ["student_uuid"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_log: {
        Row: {
          action: string
          created_at: string
          details: Json | null
          entity: string
          entity_id: string | null
          id: string
          user_email: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string
          details?: Json | null
          entity: string
          entity_id?: string | null
          id?: string
          user_email?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          details?: Json | null
          entity?: string
          entity_id?: string | null
          id?: string
          user_email?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      benefits: {
        Row: {
          category: string
          coupon_code: string | null
          created_at: string
          description: string | null
          id: string
          is_demo: boolean
          logo_url: string | null
          offer: string
          partner: string
          status: Database["public"]["Enums"]["content_status"]
          updated_at: string
          validity: string | null
        }
        Insert: {
          category: string
          coupon_code?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_demo?: boolean
          logo_url?: string | null
          offer: string
          partner: string
          status?: Database["public"]["Enums"]["content_status"]
          updated_at?: string
          validity?: string | null
        }
        Update: {
          category?: string
          coupon_code?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_demo?: boolean
          logo_url?: string | null
          offer?: string
          partner?: string
          status?: Database["public"]["Enums"]["content_status"]
          updated_at?: string
          validity?: string | null
        }
        Relationships: []
      }
      memories: {
        Row: {
          caption: string | null
          category: string
          created_at: string
          id: string
          image_url: string | null
          memory_date: string | null
          status: Database["public"]["Enums"]["content_status"]
          student_uuid: string
          submitted_by: string | null
          title: string
          updated_at: string
        }
        Insert: {
          caption?: string | null
          category?: string
          created_at?: string
          id?: string
          image_url?: string | null
          memory_date?: string | null
          status?: Database["public"]["Enums"]["content_status"]
          student_uuid: string
          submitted_by?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          caption?: string | null
          category?: string
          created_at?: string
          id?: string
          image_url?: string | null
          memory_date?: string | null
          status?: Database["public"]["Enums"]["content_status"]
          student_uuid?: string
          submitted_by?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "memories_student_uuid_fkey"
            columns: ["student_uuid"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string | null
          id: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
        }
        Relationships: []
      }
      question_bank_resources: {
        Row: {
          chapter: string
          class_name: string
          created_at: string
          description: string | null
          id: string
          is_demo: boolean
          level: string | null
          question_count: number | null
          resource_type: string
          resource_url: string | null
          status: Database["public"]["Enums"]["content_status"]
          subject: string
          title: string | null
          updated_at: string
        }
        Insert: {
          chapter: string
          class_name: string
          created_at?: string
          description?: string | null
          id?: string
          is_demo?: boolean
          level?: string | null
          question_count?: number | null
          resource_type?: string
          resource_url?: string | null
          status?: Database["public"]["Enums"]["content_status"]
          subject: string
          title?: string | null
          updated_at?: string
        }
        Update: {
          chapter?: string
          class_name?: string
          created_at?: string
          description?: string | null
          id?: string
          is_demo?: boolean
          level?: string | null
          question_count?: number | null
          resource_type?: string
          resource_url?: string | null
          status?: Database["public"]["Enums"]["content_status"]
          subject?: string
          title?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      student_access: {
        Row: {
          created_at: string
          id: string
          invited_email: string | null
          relationship: string
          status: Database["public"]["Enums"]["content_status"]
          student_uuid: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          invited_email?: string | null
          relationship?: string
          status?: Database["public"]["Enums"]["content_status"]
          student_uuid: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          invited_email?: string | null
          relationship?: string
          status?: Database["public"]["Enums"]["content_status"]
          student_uuid?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "student_access_student_uuid_fkey"
            columns: ["student_uuid"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      students: {
        Row: {
          attendance: number
          average_override: number | null
          batch: string
          class_name: string
          created_at: string
          created_by: string | null
          enrollment_date: string | null
          full_name: string
          highest_override: number | null
          house: string | null
          id: string
          improvement: number
          is_demo: boolean
          photo_url: string | null
          session: string
          status: Database["public"]["Enums"]["student_status"]
          student_id: string
          subjects: string[] | null
          teacher_note: string | null
          updated_at: string
        }
        Insert: {
          attendance?: number
          average_override?: number | null
          batch: string
          class_name: string
          created_at?: string
          created_by?: string | null
          enrollment_date?: string | null
          full_name: string
          highest_override?: number | null
          house?: string | null
          id?: string
          improvement?: number
          is_demo?: boolean
          photo_url?: string | null
          session?: string
          status?: Database["public"]["Enums"]["student_status"]
          student_id: string
          subjects?: string[] | null
          teacher_note?: string | null
          updated_at?: string
        }
        Update: {
          attendance?: number
          average_override?: number | null
          batch?: string
          class_name?: string
          created_at?: string
          created_by?: string | null
          enrollment_date?: string | null
          full_name?: string
          highest_override?: number | null
          house?: string | null
          id?: string
          improvement?: number
          is_demo?: boolean
          photo_url?: string | null
          session?: string
          status?: Database["public"]["Enums"]["student_status"]
          student_id?: string
          subjects?: string[] | null
          teacher_note?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      tests: {
        Row: {
          created_at: string
          id: string
          marks_obtained: number
          max_marks: number
          name: string
          percentage: number | null
          student_uuid: string
          subject: string
          test_date: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          marks_obtained: number
          max_marks: number
          name: string
          percentage?: number | null
          student_uuid: string
          subject: string
          test_date?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          marks_obtained?: number
          max_marks?: number
          name?: string
          percentage?: number | null
          student_uuid?: string
          subject?: string
          test_date?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tests_student_uuid_fkey"
            columns: ["student_uuid"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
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
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_view_student: {
        Args: { _student: string; _user_id: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: { Args: { _user_id: string }; Returns: boolean }
      is_staff: { Args: { _user_id: string }; Returns: boolean }
      public_student_identity: {
        Args: { _student_id: string }
        Returns: {
          batch: string
          class_name: string
          full_name: string
          is_demo: boolean
          photo_url: string
          session: string
          status: Database["public"]["Enums"]["student_status"]
          student_id: string
        }[]
      }
    }
    Enums: {
      app_role: "super_admin" | "admin" | "teacher"
      content_status: "active" | "inactive" | "pending" | "rejected"
      student_status: "active" | "inactive" | "archived"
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
      app_role: ["super_admin", "admin", "teacher"],
      content_status: ["active", "inactive", "pending", "rejected"],
      student_status: ["active", "inactive", "archived"],
    },
  },
} as const
