export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      recommendations: {
        Row: {
          id: string;
          ticker: string;
          name: string;
          asset_type: string;
          recommended_price: number;
          recommended_at: string;
          notes: string | null;
          created_by: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          ticker: string;
          name: string;
          asset_type: string;
          recommended_price: number;
          recommended_at?: string;
          notes?: string | null;
          created_by: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          ticker?: string;
          name?: string;
          asset_type?: string;
          recommended_price?: number;
          recommended_at?: string;
          notes?: string | null;
          created_by?: string;
          created_at?: string;
        };
      };
      portfolio_items: {
        Row: {
          id: string;
          user_id: string;
          ticker: string;
          buy_date: string;
          buy_price: number;
          quantity: number;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          ticker: string;
          buy_date: string;
          buy_price: number;
          quantity: number;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          ticker?: string;
          buy_date?: string;
          buy_price?: number;
          quantity?: number;
          notes?: string | null;
          created_at?: string;
        };
      };
      suggestions: {
        Row: {
          id: string;
          portfolio_item_id: string;
          admin_id: string;
          suggestion: string;
          message: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          portfolio_item_id: string;
          admin_id: string;
          suggestion: string;
          message?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          portfolio_item_id?: string;
          admin_id?: string;
          suggestion?: string;
          message?: string | null;
          created_at?: string;
        };
      };
      users: {
        Row: {
          id: string;
          email: string;
          role: string;
          created_at: string;
        };
        Insert: {
          id: string;
          email: string;
          role?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          role?: string;
          created_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
  };
}
