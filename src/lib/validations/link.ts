import { z } from "zod";

export const createLinkSchema = z.object({
  originalUrl: z
    .string()
    .min(1, "URL is required")
    .url("Please enter a valid URL")
    .refine(
      (url) => url.startsWith("http://") || url.startsWith("https://"),
      "URL must start with http:// or https://"
    ),
  title: z.string().trim().max(100, "Title must be at most 100 characters").optional(),
  description: z
    .string()
    .max(500, "Description must be at most 500 characters")
    .optional(),
  password: z
    .string()
    .min(4, "Password must be at least 4 characters")
    .max(100)
    .optional()
    .or(z.literal("")),
  expiresAt: z.string().optional().or(z.literal("")),
  isActive: z.boolean().optional(),
});

export const updateLinkSchema = createLinkSchema.partial().extend({
  id: z.string().uuid(),
});

export const linkPasswordSchema = z.object({
  password: z.string().min(1, "Password is required"),
});

export type CreateLinkInput = z.infer<typeof createLinkSchema>;
export type UpdateLinkInput = z.infer<typeof updateLinkSchema>;
export type LinkPasswordInput = z.infer<typeof linkPasswordSchema>;
