import { z } from "zod";

/** Standard error response shape. §10.5 */
export interface ApiError {
  error: {
    code: string;
    message: string;
    field?: string;
    details?: Array<{ field: string; message: string }>;
  };
}

/** Offset pagination query (default limit 12 to match the 12-per-page UI). §12.1 / §17.2 */
export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(12),
});
export type PaginationQuery = z.infer<typeof paginationQuerySchema>;

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
