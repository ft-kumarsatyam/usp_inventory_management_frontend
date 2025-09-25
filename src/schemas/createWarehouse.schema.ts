import { z } from 'zod';
import {
  addressField,
  districtField,
  latitudeField,
  longitudeField,
  remarksField,
  warehouseCapacityField,
  warehouseStatusField,
  inventoryManagerField,
  warehouseCodeField,
  warehouseIdField,
  warehouseNameField,
} from './fieldSchemas';
export const warehouseFormSchema = z.object({
  id: warehouseIdField,
  code: warehouseCodeField,
  name: warehouseNameField,
  capacity: warehouseCapacityField,
  district_id: districtField.optional(),
  address: addressField,
  lat: latitudeField,
  long: longitudeField,
  is_status: warehouseStatusField,
  remarks: remarksField,
  assigned_to_inventory_manager: inventoryManagerField,
});
export type warehouseFormSchemaFields = z.infer<typeof warehouseFormSchema>;
