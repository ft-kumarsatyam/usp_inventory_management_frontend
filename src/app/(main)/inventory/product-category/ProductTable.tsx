'use client';

import {
  Button,
  CardWrapper,
  CategoryTable,
  Loader,
  NoContent,
  NotificationModal,
  Pagination,
  Row,
  SearchBar,
} from '@/components';
import { Column } from '@/components/organisms/CategoryTable';
import Image from 'next/image';
import debounce from 'lodash/debounce';
import { buildImageUrl } from '@/lib/buildImageUrl';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { getCategory } from '@/store/slices/getCategorySlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import dynamic from 'next/dynamic';
import { AddChildCategoryFormFields } from '@/schemas/addChildCategory.schema';
import { AddParentCategoryFormFields } from '@/schemas';
import { deleteParentCategorySlice } from '@/store/slices/parentCategoryDeleteSlice';
import { deleteSubCategorySlice } from '@/store/slices/subCategoryDeleteSlice';
import { getSports } from '@/store/slices/sportsSlice';
import { getCategoryRequest } from '@/store/slices/getCategoryRequestSlice';

// Dynamically import to avoid SSR issues with File references
const CreateUpdateParentCategory = dynamic(() => import('./CreateUpdateParentCategory'), {
  ssr: false,
});
const CreateUpdateSubCategory = dynamic(() => import('./CreateUpdateSubCategory'), { ssr: false });

type Product = {
  id: number;
  categoryName: string;
  image: string;
  itemType?: string;
  itemLabel?: string;
  sport?: string;
  sport_name?: string;
  hsnCode?: string;
  status: string | boolean;
  parentId?: number;
  subcategories?: Product[];
};

const ProductTable = () => {
  const dispatch = useAppDispatch();
  const {
    category,
    totalPages,
    totalItems,
    fetched: categoryFetched,
  } = useAppSelector((state) => state.getCategory);
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage, setRecordsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectParentCategoryData, setSelectParentCategoryData] = useState<
    Partial<AddParentCategoryFormFields>
  >({});
  const [selectSubCategoryData, setSelectSubCategoryData] = useState<
    Partial<AddChildCategoryFormFields>
  >({});
  const [selectedItem, setSelectedItem] = useState<Product | null>(null);
  const [selectedSubItem, setSelectedSubItem] = useState<Product | null>(null);
  const [deleteModalState, setDeleteModalState] = useState<{
    show: boolean;
    type: 'parent' | 'sub' | null;
  }>({ show: false, type: null });
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const { user } = useAppSelector((state) => state.profile);

  const [parentCategoryMode, setParentCategoryMode] = useState<'add' | 'edit'>('add');
  const [subCategoryMode, setSubCategoryMode] = useState<'add' | 'edit'>('add');
  const [showAddParentCategoryModal, setShowAddParentCategoryModal] = useState<boolean>(false);
  const [showAddSubCategoryModal, setShowSubCategoryModal] = useState<boolean>(false);

  const fetchCategories = useCallback(() => {
    dispatch(getCategory({ page: currentPage, size: recordsPerPage, search: searchQuery }));
  }, [currentPage, dispatch, recordsPerPage, searchQuery]);

  const debouncedSearch = useMemo(
    () =>
      debounce((query: string) => {
        setCurrentPage(1);
        setSearchQuery(query);
      }, 500),
    []
  );

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const { data: sports, fetched, loading } = useAppSelector((state) => state.sports);

  useEffect(() => {
    if (!fetched && !loading && sports.length === 0) {
      dispatch(getSports());
    }
  }, [fetched, loading, sports.length, dispatch]);

  const products: Product[] = useMemo(() => {
    if (!category) return [];

    return category.map((cat) => ({
      id: cat.id,
      categoryName: cat.category_name || '',
      image: cat.upload_image || '/placeholder.png',
      status: cat.is_status === 'Active',
      subcategories: cat.subcategories?.map((sub) => ({
        id: sub.id,
        categoryName: sub.category_name || '',
        image: sub.upload_image || '/placeholder.png',
        itemType: sub.consumable_type || '',
        itemLabel: sub.item_label || '',
        sport: sports.find((sport) => sport.id === sub.sport_id)?.name || '-',
        hsnCode: sub.hsn_code || '-',
        status: sub.is_status === 'Active',
        parentId: cat.id,
      })),
    }));
  }, [category, sports]);

  const columns: Column<Product>[] = [
    {
      header: 'Category Name',
      accessor: 'categoryName',
      render: (value, row) => (
        <Row className="justify-start gap-2">
          {row.image && (
            <CardWrapper className="flex justify-center bg-mist border border-fog p-0.5 rounded h-8 w-8">
              <Image
                src={buildImageUrl(row.image)}
                alt={String(value)}
                height={24}
                width={24}
                unoptimized
                className="max-w-full max-h-full object-contain"
              />
            </CardWrapper>
          )}
          <span>{String(value)}</span>
        </Row>
      ),
    },
    { header: 'Item Type', accessor: 'itemType' },
    { header: 'Item Label', accessor: 'itemLabel' },
    { header: 'Sport', accessor: 'sport' },
    { header: 'HSN Code', accessor: 'hsnCode' },
    { header: 'Status', accessor: 'status' },
  ];

  const handleEdit = (row: Product) => {
    setSelectParentCategoryData({
      id: row.id,
      category_name: row.categoryName,
      upload_image: row.image,
      is_status: row.status === 'Active' || row.status === true ? 'Active' : 'Inactive',
    });
    setParentCategoryMode('edit');
    setShowAddParentCategoryModal(true);
  };

  const handleEditSubcategory = (row: Product) => {
    setSelectSubCategoryData({
      parent_id: row.parentId,
      id: row.id,
      category_name: row.categoryName,
      upload_image: row.image,
      consumable_type: row.itemType as 'Consumable' | 'Non-Consumable',
      item_label: row.itemLabel as 'Sport' | 'Non-Sport',
      sport_id: String(sports.find((s) => s.name === row.sport)?.id ?? ''),
      hsn_code: row.hsnCode,
      is_status: row.status === 'Active' || row.status === true ? 'Active' : 'Inactive',
    });
    setSubCategoryMode('edit');
    setShowSubCategoryModal(true);
  };

  const handleParentCategory = () => {
    setSelectParentCategoryData({});
    setParentCategoryMode('add');
    setShowAddParentCategoryModal(true);
  };

  const handleAddSubcategory = (parent: Product) => {
    setSelectSubCategoryData({ parent_id: parent.id });
    setSubCategoryMode('add');
    setShowSubCategoryModal(true);
  };

  const handleDeleteSubcategory = async (sub: Product) => {
    try {
      await dispatch(deleteSubCategorySlice(sub.id)).unwrap();
      fetchCategories();
      await dispatch(getCategoryRequest());
      const message =
        user?.user_level === 2
          ? 'Sub-Category deleted successfully!'
          : 'Sub-Category delete request sent successfully!';
      setSuccessMessage(message);
      setShowSuccessModal(true);
    } catch (err) {
      const error = err as {
        message?: string;
        error?: string;
        response?: { data?: { error?: string } };
      };

      const apiMessage =
        error?.response?.data?.error ||
        error?.error ||
        error?.message ||
        'Something went wrong while deleting';

      setDeleteError(apiMessage);
    } finally {
      setDeleteModalState({ show: false, type: null });
      setSelectedSubItem(null);
    }
  };

  const handleDelete = async (sub: Product) => {
    try {
      await dispatch(deleteParentCategorySlice(sub.id)).unwrap();
      fetchCategories();
      await dispatch(getCategoryRequest());
      const message =
        user?.user_level === 2
          ? 'Parent Category deleted successfully!'
          : 'Parent Category delete request sent successfully!';
      setSuccessMessage(message);
      setShowSuccessModal(true);
    } catch (err) {
      const error = err as {
        message?: string;
        error?: string;
        response?: { data?: { error?: string } };
      };

      const apiMessage =
        error?.response?.data?.error ||
        error?.error ||
        error?.message ||
        'Something went wrong while deleting';

      setDeleteError(apiMessage);
    } finally {
      setDeleteModalState({ show: false, type: null });
      setSelectedItem(null);
    }
  };

  const handleDeletePop = (item: Product) => {
    setSelectedItem(item);
    setDeleteModalState({ show: true, type: 'parent' });
  };

  const handleDeleteSubPop = (item: Product) => {
    setSelectedSubItem(item);
    setDeleteModalState({ show: true, type: 'sub' });
  };

  const clearSearch = () => {
    setSearchQuery('');
  };

  return (
    <>
      {showAddParentCategoryModal && (
        <CreateUpdateParentCategory
          mode={parentCategoryMode}
          visible={showAddParentCategoryModal}
          initialValues={selectParentCategoryData}
          onClose={() => setShowAddParentCategoryModal(false)}
          onSubmit={() => {
            setShowAddParentCategoryModal(false);
            if (parentCategoryMode === 'add') {
              setSuccessMessage('Parent Category created successfully!');
            } else {
              setSuccessMessage('Parent Category updated successfully!');
            }
            setShowSuccessModal(true);
            clearSearch();
            fetchCategories();
          }}
        />
      )}

      {showAddSubCategoryModal && (
        <CreateUpdateSubCategory
          mode={subCategoryMode}
          visible={showAddSubCategoryModal}
          initialValues={selectSubCategoryData}
          onClose={() => setShowSubCategoryModal(false)}
          onSubmit={() => {
            setShowSubCategoryModal(false);
            if (subCategoryMode === 'add') {
              setSuccessMessage('Sub-Category Created successfully!');
            } else {
              setSuccessMessage('Sub-Category Update successfully!');
            }
            setShowSuccessModal(true);
            clearSearch();
            fetchCategories();
          }}
        />
      )}

      {deleteModalState.show && (
        <NotificationModal
          type="delete"
          show={deleteModalState.show}
          onClose={() => {
            setDeleteModalState({ show: false, type: null });
            setSelectedItem(null);
            setSelectedSubItem(null);
          }}
          onCancel={() => {
            setDeleteModalState({ show: false, type: null });
            setSelectedItem(null);
            setSelectedSubItem(null);
          }}
          onConfirm={() => {
            if (deleteModalState.type === 'parent' && selectedItem) {
              handleDelete(selectedItem);
            }
            if (deleteModalState.type === 'sub' && selectedSubItem) {
              handleDeleteSubcategory(selectedSubItem);
            }
          }}
        />
      )}

      {showSuccessModal && (
        <NotificationModal
          type="success"
          show={showSuccessModal}
          message={successMessage}
          onClose={() => setShowSuccessModal(false)}
        />
      )}

      <Row className="justify-start gap-2 w-full">
        <SearchBar className="w-full lg:flex-1" onChange={debouncedSearch} value={searchQuery} />
        <Button
          text="Add New"
          variant="primary"
          icon="AddSquareIcon"
          onClick={handleParentCategory}
        />
      </Row>

      {!categoryFetched ? (
        <Row className="justify-center min-h-80">
          <Loader />
        </Row>
      ) : (
        <>
          <CategoryTable
            showActions
            columns={columns}
            data={products}
            onEdit={handleEdit}
            onDelete={handleDeletePop}
            onAddSubcategory={handleAddSubcategory}
            onEditSubcategory={handleEditSubcategory}
            onDeleteSubcategory={handleDeleteSubPop}
            className="my-3"
          />
        </>
      )}

      <Pagination
        totalPages={totalPages}
        currentPage={currentPage}
        onPageChange={(page) => setCurrentPage(page)}
        onRecordsPerPageChange={(value) => {
          setRecordsPerPage(value);
          setCurrentPage(1);
        }}
        recordsPerPage={totalItems}
      />

      {categoryFetched && !products.length && (
        <NoContent
          icon="ArrangeIcon"
          title="No Category found"
          subtitle="No Category match with current search. You can adjust the search or add a new Catgeory."
        />
      )}

      {deleteError && (
        <NotificationModal
          show={true}
          title="Failed to delete"
          type="wrong"
          message={deleteError}
          onClose={() => setDeleteError(null)}
        />
      )}
    </>
  );
};

export default ProductTable;
