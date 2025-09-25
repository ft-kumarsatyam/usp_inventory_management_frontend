import { z } from 'zod';
import {
  idField,
  nameField,
  emailField,
  phoneField,
  passwordField,
  districtField,
  warehouseField,
  userTypeField,
  stateField,
} from './fieldSchemas';

export const userFormSchema = z.object({
  id: idField,
  name: nameField,
  email: emailField,
  phone: phoneField,
  password: passwordField,
  district_id: districtField,
  assigned_warehouse_ids: warehouseField,
  category_id: userTypeField,
  state_id: stateField,
});

export type UserFormFields = z.infer<typeof userFormSchema>;
