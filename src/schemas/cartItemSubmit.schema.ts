import { z } from 'zod';

export const cartItemFormSchema = z.object({
  activityName: z
    .string()
    .min(4, 'Activity name must be at least 4 characters')
    .max(32, 'Activity name must be at most 32 characters')
    .refine((val) => /[a-zA-Z]/.test(val), {
      message: 'Activity name must contain at least one letter',
    })
    .refine((val) => !/^\s/.test(val), { message: 'Activity name should not start with a space' })
    .refine((val) => val.trim() !== '', { message: 'Activity name is required' })
    .refine((val) => /^[a-zA-Z0-9 ]*$/.test(val), {
      message: 'Activity name must not contain special characters',
    }),

  purpose: z.string().superRefine((val, ctx) => {
    if (!val.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Purpose is required' });
    }
  }),

  fromDate: z.string().superRefine((val, ctx) => {
    if (!val.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'From date is required' });
    }
  }),

  toDate: z.string().superRefine((val, ctx) => {
    if (!val.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'To date is required' });
    }
  }),

  // categoryId: z
  //   .number({
  //     required_error: 'Category is required',
  //     invalid_type_error: 'Category must be a number',
  //   })
  //   .min(1, 'Category is required'),

  // subCategoryId: z.number().optional(),

  // qtNeed: z
  //   .string()
  //   .nonempty({ message: 'Qty Needed is required' })
  //   .regex(/^\d+$/, { message: 'Qty must contain only digits (no letters or special characters)' })
  //   .transform((s) => Number(s)),
});

export type cartItemFields = z.infer<typeof cartItemFormSchema>;
