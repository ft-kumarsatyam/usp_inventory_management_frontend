import { Breadcrumb } from '@/components';
import { EditItemForm } from './EditItemForm';

export const metadata = {
  title: 'Edit Item',
  description: 'Edit inventory item in the system.',
};

const EditItem = () => {
  return (
    <>
      <Breadcrumb />
      <EditItemForm />
    </>
  );
};

export default EditItem;
