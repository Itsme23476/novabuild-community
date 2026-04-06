import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://jjoxdbrzwyxulglhfuhf.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Impqb3hkYnJ6d3l4dWxnbGhmdWhmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU0OTM3MjIsImV4cCI6MjA5MTA2OTcyMn0.bt2vM5st6EYIJaRazJZOgB8w1woY0T_1NqKPqCyU-Kw';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: { id: string; email: string; full_name: string | null; created_at: string };
      };
      projects: {
        Row: { id: string; user_id: string; name: string; created_at: string; updated_at: string };
        Insert: { id?: string; user_id: string; name?: string };
        Update: { name?: string; updated_at?: string };
      };
      messages: {
        Row: { id: string; project_id: string; user_id: string; role: 'user' | 'assistant'; content: string; files: unknown; created_at: string };
        Insert: { project_id: string; user_id: string; role: 'user' | 'assistant'; content: string; files?: unknown };
      };
      project_files: {
        Row: { id: string; project_id: string; file_path: string; content: string; updated_at: string };
        Insert: { project_id: string; file_path: string; content: string };
      };
      platform_config: {
        Row: { key: string; value: string; updated_at: string };
      };
    };
  };
};
