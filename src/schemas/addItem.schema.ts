import { z } from 'zod';

export const addItemFormSchema = z.object({
  item_name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(32, 'Name must be at most 32 characters')
    .refine((val) => /[a-zA-Z]/.test(val), { message: 'Name must contain at least one letter' })
    .refine((val) => !/^\s/.test(val), { message: 'Name should not start with a space' })
    .refine((val) => val.trim() !== '', { message: 'Name is required' })
    .refine((val) => /^[a-zA-Z0-9 ]*$/.test(val), {
      message: 'Name must not contain special characters',
    }),

  hsn_code: z
    .union([
      z.literal(0),
      z
        .number({
          invalid_type_error: 'HSN Code must be a number',
        })
        .refine((val) => val.toString().length >= 6 && val.toString().length <= 8, {
          message: 'HSN Code must be between 6 and 8 digits',
        }),
    ])
    .optional(),

  serial_number: z
    .string()
    .max(32, 'Serial number must be at most 32 characters')
    .refine((val) => val === '' || /^[a-zA-Z0-9]+$/.test(val), {
      message: 'Serial number must be alphanumeric',
    })
    .optional(),

  warehouse_id: z.string().superRefine((val, ctx) => {
    if (!val.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Warehouse is required' });
    }
  }),

  category_id: z
    .number({
      required_error: 'Category is required',
      invalid_type_error: 'Category must be a number',
    })
    .min(1, 'Category is required'),

  sport_type: z.string().superRefine((val, ctx) => {
    if (!val.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Sport Type is required' });
    }
  }),

  item_label: z.string().superRefine((val, ctx) => {
    if (!val.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Item Label is required' });
    }
  }),

  item_type: z.string().superRefine((val, ctx) => {
    if (!val.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Item Type is required' });
    }
  }),

  condition: z.string().superRefine((val, ctx) => {
    if (!val.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Condition is required' });
    }
  }),

  purchase_date: z
    .string()
    .optional()
    .superRefine((val, ctx) => {
      if (!val) return; // Skip if undefined or empty
      if (!val.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Purchase Date cannot be blank if provided',
        });
      } else if (isNaN(Date.parse(val))) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Purchase Date must be a valid date',
        });
      }
    }),

  product_value: z
    .union([
      z.literal(0),
      z
        .number({
          invalid_type_error: 'Product value must be a number',
        })
        .refine((val) => val > 0, {
          message: 'Product value must be a positive number',
        })
        .refine((val) => val.toString().length >= 0 && val.toString().length <= 8, {
          message: 'Product value must be between 0 to 8 digits',
        }),
    ])
    .optional(),

  upload_invoice: z.any().optional(),

  upload_product_description_sheet_url: z.any().optional(),

  item_description: z.string().superRefine((val, ctx) => {
    if (!val.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Description is required' });
    } else if (/^\s/.test(val)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Description should not start with a space',
      });
    } else if (val.trim().length < 15) {
      ctx.addIssue({
        code: z.ZodIssueCode.too_small,
        type: 'string',
        minimum: 15,
        inclusive: true,
        message: 'Description must be at least 15 characters',
      });
    }
  }),

  product_specification: z.string(),

  product_id: z.string().superRefine((val, ctx) => {
    if (!val.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Barcode and Item ID is required' });
    }
  }),

  item_sub_image: z
    .array(z.any())
    .length(5, { message: 'All images are required' })
    .superRefine((arr, ctx) => {
      const allFilesValid =
        arr.length === 5 &&
        arr.every((file) =>
          typeof window !== 'undefined'
            ? file instanceof File
            : typeof file === 'object' && file !== null
        );
      if (!allFilesValid) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'All images are required',
          path: ['item_sub_image'],
        });
      }
    }),

  main_category_id: z.number().optional(),
  sub_category_id: z.number().optional(),
});
