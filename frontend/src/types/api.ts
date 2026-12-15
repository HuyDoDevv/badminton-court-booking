export interface Pagination {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

export interface APIResponse<T> {
  status: string;
  message?: string;
  data: T;
  pagination?: Pagination;
}

export interface APIErrorDetail {
  code: string;
  message: string;
  path?: string;
  trace_id?: string;
  detail?: string;
  details?: Record<string, string> | Record<string, unknown>;
}

export interface APIErrorResponse {
  error: APIErrorDetail;
}

export interface HealthStatus {
  status: string;
  database: string;
}

export interface CourtResponse {
  id: number;
  code: string;
  name: string;
  description?: string;
  image_url?: string;
  status: "ACTIVE" | "INACTIVE";
  created_at: string;
  updated_at: string;
}
