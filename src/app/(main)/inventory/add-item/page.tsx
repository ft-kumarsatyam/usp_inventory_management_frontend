import { Breadcrumb } from '@/components';
import { AddItemForm } from './AddItemForm';

export const metadata = {
  title: 'Add Item',
  description: 'Add inventory item in the system.',
};

const AddItem = () => {
  return (
    <>
      <Breadcrumb />
      <AddItemForm />
    </>
  );
};

export default AddItem;
