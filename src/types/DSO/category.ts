import { z } from 'zod';

// Zod validation fields
export const categoryNameField = z
  .string()
  .min(1, 'Category name is required')
  .max(100, 'Category name must be less than 100 characters');

export const hsnCodeField = z
  .string()
  .optional()
  .refine((val) => !val || val.length >= 4, {
    message: 'HSN code must be at least 4 characters if provided',
  });

export const categoryTypeField = z.enum(['Consumable', 'Non-Consumable']).optional();

export const itemLabelField = z.enum(['Sport', 'Non-Sport']).optional();

export const sportField = z
  .string()
  .optional()
  .refine((val) => !val || val.length >= 2, {
    message: 'Sport name must be at least 2 characters if provided',
  });

export const parentIdField = z.string().optional();

export const imageField = z
  .any()
  .optional()
  .refine(
    (file) => {
      if (!file) return true;
      // Safe check for File instance
      const isFile = typeof window !== 'undefined' && window.File && file instanceof File;
      if (!isFile) return true;
      const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
      return allowedTypes.includes(file.type);
    },
    {
      message: 'Only JPEG, PNG, and JPG files are allowed',
    }
  )
  .refine(
    (file) => {
      if (!file) return true;
      const isFile = typeof window !== 'undefined' && window.File && file instanceof File;
      if (!isFile) return true;
      const maxSize = 5 * 1024 * 1024;
      return file.size <= maxSize;
    },
    {
      message: 'File size must be less than 5MB',
    }
  );

// Zod schemas
export const baseCategorySchema = z.object({
  name: categoryNameField,
  hsn_code: hsnCodeField,
  type: categoryTypeField,
  item_label: itemLabelField,
  sport: sportField,
  parent_id: parentIdField,
  image: imageField,
  is_status: z.enum(['Active', 'Inactive']).default('Active'),
});

export const categoryFormSchema = baseCategorySchema.superRefine((data, ctx) => {
  if (data.parent_id) {
    if (!data.type) {
      ctx.addIssue({
        path: ['type'],
        code: z.ZodIssueCode.custom,
        message: 'Type is required for sub-categories',
      });
    }
    if (!data.item_label) {
      ctx.addIssue({
        path: ['item_label'],
        code: z.ZodIssueCode.custom,
        message: 'Item label is required for sub-categories',
      });
    }
    if (data.item_label === 'Sport' && !data.sport) {
      ctx.addIssue({
        path: ['sport'],
        code: z.ZodIssueCode.custom,
        message: 'Sport is required when item label is Sport',
      });
    }
  }
});

export const updateCategorySchema = baseCategorySchema.extend({
  id: z.string().min(1, 'Category ID is required'),
});

export const mainCategorySchema = z.object({
  name: categoryNameField,
  hsn_code: hsnCodeField,
  image: imageField,
});

export const subCategorySchema = z
  .object({
    name: categoryNameField,
    hsn_code: hsnCodeField,
    type: categoryTypeField.refine((val) => val !== undefined, {
      message: 'Type is required for sub-categories',
    }),
    item_label: itemLabelField.refine((val) => val !== undefined, {
      message: 'Item label is required for sub-categories',
    }),
    sport: sportField,
    parent_id: z.string().min(1, 'Parent ID is required for sub-categories'),
    image: imageField,
    is_status: z.enum(['Active', 'Inactive']).default('Active'),
  })
  .superRefine((data, ctx) => {
    if (data.item_label === 'Sport' && !data.sport) {
      ctx.addIssue({
        path: ['sport'],
        code: z.ZodIssueCode.custom,
        message: 'Sport is required when item label is Sport',
      });
    }
  });

// Infer types from schemas
export type CategoryFormFields = z.infer<typeof categoryFormSchema>;
export type UpdateCategoryFields = z.infer<typeof updateCategorySchema>;
export type MainCategoryFields = z.infer<typeof mainCategorySchema>;
export type SubCategoryFields = z.infer<typeof subCategorySchema>;

// Main transformed interface
export interface CategoryItem {
  category_name: string;
  upload_image: string | undefined;
  id: string;
  name: string;
  image_url?: string;
  hsn_code?: string;
  type?: 'Consumable' | 'Non-Consumable';
  item_label?: 'Sport' | 'Non-Sport';
  sport_id?: string;
  status: 'Active' | 'Inactive';
  level: number;
  parent_id?: string;
  created_at?: string;
  updated_at?: string;
  sub_categories?: CategoryItem[];
}
// API → UI response structure
export interface CategoryTreeResponse {
  data: CategoryItem[];
  total: number;
  total_pages: number;
  current_page: number;
}

export interface FetchCategoriesParams {
  page?: number;
  size?: number;
  search?: string;
  status?: 'Active' | 'Inactive';
  type?: 'Consumable' | 'Non-Consumable';
  item_label?: 'Sport' | 'Non-Sport';
}

// API Raw item format
export interface ApiCategoryItem {
  id: number;
  category_name: string;
  upload_image?: string;
  hsn_code?: string;
  consumable_type?: string;
  item_label?: string;
  sport_id?: number;
  is_status: boolean;
  parent_id?: number;
  created_at: string;
  updated_at: string;
  subcategories?: ApiCategoryItem[];
}

export interface ApiCategoryResponse {
  data: ApiCategoryItem[];
  total: number;
  totalPages: number;
  currentPage: number;
}

// Request payloads
// export interface CreateCategoryRequest {
//   name: string;
//   hsn_code?: string;
//   image?: File | string;
//   parent_id?: string;
//   type?: 'Consumable' | 'Non-Consumable';
//   item_label?: 'Sport' | 'Non-Sport';
//   sport?: string;
//   is_status?: 'Active' | 'Inactive';
// }

// export interface UpdateCategoryRequest extends CreateCategoryRequest {
//   id: string;
// }

// API Response for create category
export interface CreateCategoryResponse {
  message: string;
  data: {
    id: number;
    category_name: string;
    upload_image?: string;
    hsn_code?: string;
    is_status: boolean;
    is_deleted: boolean;
    created_at: string;
    updated_at: string;
  };
}

// API Response for update category
export interface UpdateCategoryResponse {
  message: string;
  updatedCategory: {
    id: number;
    parent_id: number | null;
    category_name: string;
    item_number: string | null;
    hsn_code: string;
    consumable_type: string | null;
    item_label: string | null;
    sport_id: number | null;
    remarks: string | null;
    upload_image: string;
    is_status: boolean;
    is_deleted: boolean;
    deleted_by: number | null;
    deleted_at: string | null;
    created_by: number | null;
    updated_by: number | null;
    created_at: string;
    updated_at: string;
  };
}

// API Response for create sub-category
export interface CreateSubCategoryResponse {
  message: string;
  data: {
    id: number;
    category_name: string;
    parent_id: number;
    hsn_code: string;
    sport_id: string;
    consumable_type: string;
    item_label: string;
    upload_image: string;
    is_status: boolean;
    is_deleted: boolean;
    created_at: string;
    updated_at: string;
  };
}

// Sports
export interface SportItem {
  id: number;
  name: string;
  status: boolean;
  created_at: string;
  updated_at: string;
}

export interface SportResponse {
  data: SportItem[];
  message: string;
  status: boolean;
}
