import axios from "axios";
import type { APIErrorDetail, APIErrorResponse } from "../types/api";

export const apiClient = axios.create({
  baseURL: "/api/v1",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

export function extractApiError(err: unknown): APIErrorDetail {
  if (axios.isAxiosError<APIErrorResponse>(err)) {
    if (err.response?.data?.error) {
      return err.response.data.error;
    }
    return {
      code: "NETWORK_ERROR",
      message: err.message || "Không thể kết nối đến máy chủ API",
    };
  }
  return {
    code: "UNKNOWN_ERROR",
    message: "Đã xảy ra lỗi không xác định",
  };
}
