import { z } from 'zod';

export const nameField = z
  .string()
  .min(2, 'Name must be at least 2 characters')
  .max(32, 'Name must be at most 32 characters')
  .refine((val) => /[a-zA-Z]/.test(val), { message: 'Name must contain at least one letter' })
  .refine((val) => !/^\s/.test(val), { message: 'Name should not start with a space' })
  .refine((val) => val.trim() !== '', { message: 'Name is required' })
  .refine((val) => /^[a-zA-Z0-9 ]*$/.test(val), {
    message: 'Name must not contain special characters',
  });

export const emailField = z
  .string()
  .min(1, 'Email is required')
  .max(32, 'Email must be at most 32 characters')
  .superRefine((val, ctx) => {
    if (/^[\s0-9\W]/.test(val)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Email should not start with space, number, or special character',
      });
      return;
    }

    if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(val)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Invalid email address',
      });
    }
  });

export const phoneField = z
  .string()
  .trim()
  .min(10, 'Contact number must be exactly 10 digits')
  .max(10, 'Contact number must be exactly 10 digits')
  .refine((val) => /^\d+$/.test(val), {
    message: 'Contact number must contain only digits',
  })
  .refine((val) => !val.startsWith('0'), {
    message: 'Contact number must not start with 0',
  })
  .refine((val) => /^[6-9]/.test(val), {
    message: 'Contact number must start with 6, 7, 8, or 9',
  });

export const passwordField = z.string().superRefine((val, ctx) => {
  if (val.trim() === '') {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Password is required' });
    return;
  }
  if (/^\s/.test(val)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Password should not start with space' });
    return;
  }
  if (/\s/.test(val)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Password should not contain spaces' });
    return;
  }
  if (val.length < 8) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Password must be at least 8 characters',
    });
  }

  if (val.length > 25) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Password must be at most 25 characters',
    });
    return;
  }

  const missing: string[] = [];
  if (!/[A-Z]/.test(val)) missing.push('one uppercase letter');
  if (!/[a-z]/.test(val)) missing.push('one lowercase letter');
  if (!/[0-9]/.test(val)) missing.push('one number');
  if (!/[\W_]/.test(val)) missing.push('one special character');

  if (missing.length > 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: `Password must contain at least ${missing.join(', ')}`,
    });
  }
});

export const addressField = z
  .string()
  .min(2, 'Address must have atleast 2 characters')
  .max(64, 'Address must be under 64 characters');

export const latitudeField = z
  .number({ invalid_type_error: 'Latitude must be a number' })
  .min(-90, 'Latitude must be >= -90')
  .max(90, 'Latitude must be <= 90')
  .nullable()
  .optional();

export const longitudeField = z
  .number({ invalid_type_error: 'Longitude must be a number' })
  .min(-180, 'Longitude must be >= -180')
  .max(180, 'Longitude must be <= 180')
  .nullable()
  .optional();

export const remarksField = z.string().max(500, 'Remarks must be under 500 characters').optional();

export const warehouseNameField = z
  .string()
  .min(1, 'Name is required')
  .min(2, 'Warehouse name must be at least 2 characters')
  .max(32, 'Warehouse name must be at most 32 characters')
  .refine((val) => !/^\s/.test(val), { message: 'Name should not start with space' })
  .refine((val) => /[a-zA-Z]/.test(val), { message: 'Name must contain at least one letter' })
  .refine((val) => val === '' || /^[a-zA-Z0-9\s]+$/.test(val), {
    message: 'Name must not contain special characters',
  });

export const warehouseCapacityField = z
  .union([
    z.literal(''),
    z.null(),
    z
      .string()
      .min(2, 'Capacity must be greater than 9m³')
      .max(8, 'Capacity must be less than 999999m³')
      .regex(/^[0-9]+$/, 'Capacity must contain only numbers'),
  ])
  .transform((val) => (val === '' ? undefined : val))
  .optional();

export const warehouseStatusField = z.boolean({
  required_error: 'Status is required',
  invalid_type_error: 'Status must be true or false',
});

export const districtField = z.string().min(1, 'District is required');

export const warehouseField = z.array(z.string()).optional();

export const userTypeField = z.number().optional();

export const warehouseId = z.number();

export const stateField = z.number().optional();

export const idField = z.number().optional();

export const inventoryManagerField = z.array(z.number()).optional();

export const warehouseIdField = z.union([z.string(), z.number()]).optional();

export const warehouseCodeField = z.string().optional();

export const requestRemarksField = z
  .string()
  .min(20, 'Remarks must have at least 20 characters')
  .max(500, 'Remarks must be under 500 characters');
