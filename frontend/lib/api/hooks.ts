import { useQuery, useMutation, useQueryClient, UseQueryOptions, UseMutationOptions } from "@tanstack/react-query";
import { apiClient } from "./client";
import { PaginatedResponse } from "@/types/tourism";

export interface ApiResponse<T> {
  data: T;
  message: string;
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
}

export function useApiQuery<T>(
  key: string[],
  url: string,
  params?: Record<string, unknown>,
  options?: Omit<UseQueryOptions<T, ApiError>, "queryKey" | "queryFn">
) {
  return useQuery<T, ApiError>({
    queryKey: [...key, params],
    queryFn: () => apiClient.get<T>(url, params).then((res) => res.data),
    ...options,
  });
}

export function useApiMutation<TData, TVariables>(
  url: string,
  method: "post" | "put" | "patch" | "delete" = "post",
  options?: UseMutationOptions<TData, ApiError, TVariables>
) {
  return useMutation<TData, ApiError, TVariables>({
    mutationFn: (variables) => {
      switch (method) {
        case "post":
          return apiClient.post<TData>(url, variables).then((res) => res.data);
        case "put":
          return apiClient.put<TData>(url, variables).then((res) => res.data);
        case "patch":
          return apiClient.patch<TData>(url, variables).then((res) => res.data);
        case "delete":
          return apiClient.delete<TData>(url).then((res) => res.data);
      }
    },
    ...options,
  });
}

export function usePaginatedQuery<T>(
  key: string[],
  url: string,
  params?: Record<string, unknown>,
  options?: Omit<UseQueryOptions<PaginatedResponse<T>, ApiError>, "queryKey" | "queryFn">
) {
  return useQuery<PaginatedResponse<T>, ApiError>({
    queryKey: [...key, params],
    queryFn: () => apiClient.get<PaginatedResponse<T>>(url, params).then((res) => res.data),
    placeholderData: (previousData) => previousData,
    ...options,
  });
}

export function useInvalidateQueries() {
  const queryClient = useQueryClient();
  return (key: string[]) => queryClient.invalidateQueries({ queryKey: key });
}