export type CatalogDetails = {
    personal?: boolean;
    english_name: string;
    muscle_group: string;
    aliases?: string[];
    source_id?: string;
    equipment?: string;
    primary_muscles?: string[];
    secondary_muscles?: string[];
    difficulty?: 'beginner' | 'intermediate' | 'expert';
    mechanic?: 'compound' | 'isolation';
    pattern?: string;
    unilateral?: boolean;
    measure?: 'reps' | 'seconds';
};
export type Json = string | number | boolean | null | {
    [key: string]: Json | undefined;
} | Json[];
export type Database = {
    "public": {
        Tables: {
            routine_changes: { Row:{owner:string;seq:number;entity:string;version:number;operation:string;value:Json}; Insert:never;Update:never;Relationships:[] };
            training_changes: { Row:{owner:string;seq:number;entity:string;version:number;operation:string;record:Json}; Insert:never;Update:never;Relationships:[] };
            exercise_photos: { Row:{exercise_id:string;webp:string}; Insert:never;Update:never;Relationships:[] };
            plan_edits: { Row: {owner:string; seq:number; id:string; change:Json}; Insert:never; Update:never; Relationships:[] };
            workout_feed: {
                Row: { owner: string; seq: number; operation_id: string; session_id: string; operation: Json };
                Insert: never; Update: never; Relationships: [];
            };
            "exercises": {
                Row: {
                    catalog_details: CatalogDetails | null;
                    "common_errors": string;
                    "id": string;
                    "muscles": string;
                    "name": string;
                    "source_page": number | null;
                    "source_position": number | null;
                    "technique": string;
                    "weight_convention": string;
                };
                ComputedFields: never;
                Insert: {
                    catalog_details?: CatalogDetails | null;
                    "common_errors": string;
                    "id": string;
                    "muscles": string;
                    "name": string;
                    "source_page"?: number | null;
                    "source_position"?: number | null;
                    "technique": string;
                    "weight_convention": string;
                };
                Update: {
                    catalog_details?: CatalogDetails | null;
                    "common_errors"?: string;
                    "id"?: string;
                    "muscles"?: string;
                    "name"?: string;
                    "source_page"?: number | null;
                    "source_position"?: number | null;
                    "technique"?: string;
                    "weight_convention"?: string;
                };
                Relationships: [
                ];
            };
            "routine_days": {
                Row: {
                    "id": string;
                    "name": string;
                    "position": number;
                    "routine_id": string;
                    "user_id": string;
                };
                ComputedFields: never;
                Insert: {
                    "id"?: string;
                    "name": string;
                    "position": number;
                    "routine_id": string;
                    "user_id": string;
                };
                Update: {
                    "id"?: string;
                    "name"?: string;
                    "position"?: number;
                    "routine_id"?: string;
                    "user_id"?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "routine_days_user_id_routine_id_fkey";
                        columns: [
                            "user_id",
                            "routine_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "routines";
                        referencedColumns: [
                            "user_id",
                            "id"
                        ];
                    }
                ];
            };
            "routine_exercises": {
                Row: {
                    "day_id": string;
                    "exercise_id": string;
                    "id": string;
                    "max_reps": number | null;
                    "max_rest": number;
                    "max_seconds": number | null;
                    "max_sets": number;
                    "min_reps": number | null;
                    "min_rest": number;
                    "min_seconds": number | null;
                    "min_sets": number;
                    "per_side": string;
                    "position": number;
                    "rir_max": number;
                    "rir_min": number;
                    "user_id": string;
                };
                ComputedFields: never;
                Insert: {
                    "day_id": string;
                    "exercise_id": string;
                    "id"?: string;
                    "max_reps"?: number | null;
                    "max_rest": number;
                    "max_seconds"?: number | null;
                    "max_sets": number;
                    "min_reps"?: number | null;
                    "min_rest": number;
                    "min_seconds"?: number | null;
                    "min_sets": number;
                    "per_side": string;
                    "position": number;
                    "rir_max"?: number;
                    "rir_min"?: number;
                    "user_id": string;
                };
                Update: {
                    "day_id"?: string;
                    "exercise_id"?: string;
                    "id"?: string;
                    "max_reps"?: number | null;
                    "max_rest"?: number;
                    "max_seconds"?: number | null;
                    "max_sets"?: number;
                    "min_reps"?: number | null;
                    "min_rest"?: number;
                    "min_seconds"?: number | null;
                    "min_sets"?: number;
                    "per_side"?: string;
                    "position"?: number;
                    "rir_max"?: number;
                    "rir_min"?: number;
                    "user_id"?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "routine_exercises_exercise_id_fkey";
                        columns: [
                            "exercise_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "exercises";
                        referencedColumns: [
                            "id"
                        ];
                    },
                    {
                        foreignKeyName: "routine_exercises_user_id_day_id_fkey";
                        columns: [
                            "user_id",
                            "day_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "routine_days";
                        referencedColumns: [
                            "user_id",
                            "id"
                        ];
                    }
                ];
            };
            "routines": {
                Row: {
                    "id": string;
                    "name": string;
                    "template_key": string;
                    "user_id": string;
                };
                ComputedFields: never;
                Insert: {
                    "id"?: string;
                    "name": string;
                    "template_key": string;
                    "user_id": string;
                };
                Update: {
                    "id"?: string;
                    "name"?: string;
                    "template_key"?: string;
                    "user_id"?: string;
                };
                Relationships: [
                ];
            };
            "user_preferences": {
                Row: {
                    "created_at": string;
                    "default_rest_seconds": number;
                    "language": string;
                    "notifications_enabled": boolean;
                    "profile_id": string;
                    "sound_enabled": boolean;
                    "theme": string;
                    "updated_at": string;
                    "user_id": string;
                    "vibration_enabled": boolean;
                    "weight_unit": string;
                };
                ComputedFields: never;
                Insert: {
                    "created_at"?: string;
                    "default_rest_seconds"?: number;
                    "language"?: string;
                    "notifications_enabled"?: boolean;
                    "profile_id": string;
                    "sound_enabled"?: boolean;
                    "theme"?: string;
                    "updated_at"?: string;
                    "user_id": string;
                    "vibration_enabled"?: boolean;
                    "weight_unit"?: string;
                };
                Update: {
                    "created_at"?: string;
                    "default_rest_seconds"?: number;
                    "language"?: string;
                    "notifications_enabled"?: boolean;
                    "profile_id"?: string;
                    "sound_enabled"?: boolean;
                    "theme"?: string;
                    "updated_at"?: string;
                    "user_id"?: string;
                    "vibration_enabled"?: boolean;
                    "weight_unit"?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "user_preferences_user_id_profile_id_fkey";
                        columns: [
                            "user_id",
                            "profile_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "user_profiles";
                        referencedColumns: [
                            "user_id",
                            "id"
                        ];
                    }
                ];
            };
            "user_profiles": {
                Row: {
                    "created_at": string;
                    "display_name": string;
                    "goals": string;
                    "id": string;
                    "updated_at": string;
                    "user_id": string;
                    "version": number;
                };
                ComputedFields: never;
                Insert: {
                    "created_at"?: string;
                    "display_name"?: string;
                    "goals"?: string;
                    "id"?: string;
                    "updated_at"?: string;
                    "user_id": string;
                    "version"?: number;
                };
                Update: {
                    "created_at"?: string;
                    "display_name"?: string;
                    "goals"?: string;
                    "id"?: string;
                    "updated_at"?: string;
                    "user_id"?: string;
                    "version"?: number;
                };
                Relationships: [
                ];
            };
            "weekly_plan": {
                Row: {
                    "activity": string;
                    "day_id": string | null;
                    "detail": string;
                    "id": string;
                    "position": number;
                    "user_id": string;
                    "weekday": number;
                };
                ComputedFields: never;
                Insert: {
                    "activity": string;
                    "day_id"?: string | null;
                    "detail": string;
                    "id"?: string;
                    "position": number;
                    "user_id": string;
                    "weekday": number;
                };
                Update: {
                    "activity"?: string;
                    "day_id"?: string | null;
                    "detail"?: string;
                    "id"?: string;
                    "position"?: number;
                    "user_id"?: string;
                    "weekday"?: number;
                };
                Relationships: [
                    {
                        foreignKeyName: "weekly_plan_user_id_day_id_fkey";
                        columns: [
                            "user_id",
                            "day_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "routine_days";
                        referencedColumns: [
                            "user_id",
                            "id"
                        ];
                    }
                ];
            };
        };
        Views: {
            [_ in never]: never;
        };
        Functions: {
            list_routine_shares:{Args:{routine_id:string};Returns:{token:string;revision:number;with_week:boolean;created_at:string;revoked_at:string|null}[]};
            create_routine_share:{Args:{routine_id:string;expected:number;include_week:boolean};Returns:string};
            revoke_routine_share:{Args:{link:string};Returns:undefined};
            preview_routine_share:{Args:{link:string};Returns:Json};
            import_routine_share:{Args:{link:string;request_id:string;include_week:boolean;another:boolean};Returns:string};
            write_routine_batch:{Args:{changes:Json};Returns:undefined};
            write_routine_change:{Args:{entity_id:string;expected:number;operation_id:string;body:Json};Returns:number};
            write_training:{Args:{operation:string;record:Json};Returns:number};
            edit_plan: { Args: {operation:string; change:Json}; Returns:number };
            plan_snapshot: { Args: Record<string,never>; Returns:Json };
            erase_workout: { Args: { target: string }; Returns: boolean };
            push_workout: { Args: { op: Json }; Returns: number };
            "save_account": {
                Args: {
                    "expected_version": number;
                    "new_goals": string;
                    "new_name": string;
                    "new_unit": string;
                };
                Returns: undefined;
            };
            "seed_routine_v1": {
                Args: {
                    "owner_id": string;
                };
                Returns: undefined;
            };
        };
        Enums: {
            [_ in never]: never;
        };
        CompositeTypes: {
            [_ in never]: never;
        };
    };
};
type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;
type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];
export type Tables<DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"]) | {
    schema: keyof DatabaseWithoutInternals;
}, TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
} ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] & DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"]) : never = never> = DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
} ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] & DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
    Row: infer R;
} ? R : never : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"]) ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
    Row: infer R;
} ? R : never : never;
export type TablesInsert<DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"] | {
    schema: keyof DatabaseWithoutInternals;
}, TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
} ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] : never = never> = DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
} ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
    Insert: infer I;
} ? I : never : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"] ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
    Insert: infer I;
} ? I : never : never;
export type TablesUpdate<DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"] | {
    schema: keyof DatabaseWithoutInternals;
}, TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
} ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] : never = never> = DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
} ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
    Update: infer U;
} ? U : never : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"] ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
    Update: infer U;
} ? U : never : never;
export type Enums<DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"] | {
    schema: keyof DatabaseWithoutInternals;
}, EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
} ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"] : never = never> = DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
} ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName] : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"] ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions] : never;
export type CompositeTypes<PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"] | {
    schema: keyof DatabaseWithoutInternals;
}, CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
} ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"] : never = never> = PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
} ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName] : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"] ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions] : never;
export const Constants = {
    "public": {
        Enums: {}
    }
} as const;
