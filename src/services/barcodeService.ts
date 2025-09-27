import api from '@/lib/api';

export const getBarcode = async (category_id: number, sub_category_id: number) => {
  try {
    const res = await api.get(
      `/inventory/inventory-items/next-barcode?category_id=${category_id}&sub_category_id=${sub_category_id}`
    );
    console.log('get barcode number:', res.data);
    return res.data;
  } catch (err) {
    console.error('get barcode number error:', err);
    throw err;
  }
};
