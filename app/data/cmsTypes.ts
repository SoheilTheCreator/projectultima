export interface ComponentSetting {
  XID: number;
  client_id: number;
  component_key: string;
  component_type: string;
  settings: Record<string, any>;
  is_active: boolean;
  display_order: number;
  created_by: number | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface CreateComponentData {
  client_id: number;
  component_key: string;
  component_type: string;
  settings: Record<string, any>;
  is_active?: boolean;
  display_order?: number;
  created_by?: number;
}