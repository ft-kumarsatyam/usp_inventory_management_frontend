import { z } from 'zod';

export const addChildCategoryFormSchema = z
  .object({
    id: z.number().optional(),
    parent_id: z.number().optional(),
    category_name: z
      .string()
      .min(2, 'Category name must be at least 2 characters')
      .max(32, 'Category name must be at most 32 characters')
      .refine((val) => /[a-zA-Z]/.test(val), {
        message: 'Category name must contain at least one letter',
      })
      .refine((val) => !/^\s/.test(val), { message: 'Category name should not start with a space' })
      .refine((val) => val.trim() !== '', { message: 'Category name is required' })
      .refine((val) => /^[a-zA-Z0-9 ]*$/.test(val), {
        message: 'Category name must not contain special characters',
      }),

    hsn_code: z
      .string()
      .optional()
      .refine((val) => !val || /^\d+$/.test(val), {
        message: 'HSN Code must be numeric',
      })
      .refine((val) => !val || (val.length >= 6 && val.length <= 8), {
        message: 'HSN Code must be between 6 and 8 digits',
      }),
    sport_name: z.string().optional(),
    consumable_type: z.enum(['Consumable', 'Non-Consumable']).optional(),
    item_label: z.enum(['Sport', 'Non-Sport']).optional(),
    sport_id: z.string().optional(),
    upload_image: z
      .any()
      .refine((file) => file !== undefined && file !== null && file !== '', {
        message: 'Image is required',
      })
      .refine(
        (file) => {
          if (!file || typeof file === 'string') return true; // Skip check for URL strings
          // Safe check for File instance
          const isFile = typeof window !== 'undefined' && window.File && file instanceof File;
          if (!isFile) return true; // If not a File in browser context, it's a string - skip validation
          const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
          return allowedTypes.includes(file.type);
        },
        {
          message: 'Only JPEG, PNG, and JPG files are allowed',
        }
      ),
    is_status: z
      .enum(['Active', 'Inactive'], {
        required_error: 'Status is required',
      })
      .default('Active'),
  })
  .superRefine((data, ctx) => {
    if (data.item_label === 'Sport' && (!data.sport_id || !data.sport_id.trim())) {
      ctx.addIssue({
        path: ['sport_id'],
        code: z.ZodIssueCode.custom,
        message: 'Sport Type is required',
      });
    }
  });

export type AddChildCategoryFormFields = z.infer<typeof addChildCategoryFormSchema>;
