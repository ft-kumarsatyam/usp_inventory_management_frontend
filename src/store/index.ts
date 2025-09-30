import { configureStore } from '@reduxjs/toolkit';
import profileSlice from './slices/profileSlice';
import createUserSlice from './slices/createUserSlice';
import createParentCategorySlice from './slices/createParentCategorySlice';
import getUserSlice from './slices/getUserSlice';
import getUserRequestUserSlice from './slices/getUserRequestUserSlice';
import getDistrictSlice from './slices/getDistrictSlice';
import deleteUserSlice from './slices/deleteUserSlice';
import updateUserSlice from './slices/updateUserSlice';
import getWarehouseSlice from './slices/getWarehouseSlice';
import getCategory from './slices/getCategorySlice';
import getInventorySlice from './slices/inventory';
import getSubCategoryItemIdSlice from './slices/getSubCategoryItemIdSlice';
import getProductDetailsSlice from './slices/getProductDetailsSlice';
import getSports from './slices/sportsSlice';
import getSubCategoryStatsSlice from './slices/getSubCategoryStatsSlice';
import addItemSlice from './slices/addItemSlice';
import barcodeSlice from './slices/barcodeSlice';
import deleteSubCategoryItemSlice from './slices/deleteSubCategoryItemIdSlice';
import updateItemSlice from './slices/editItemSlice';
import createChildCategorySlice from './slices/createChildCategorySlice';
import updateChildCategorySlice from './slices/updateChildCategorySlice';
import updateParentCategorySlice from './slices/updateParentCategorySlice';
import deleteParentCategorySlice from './slices/parentCategoryDeleteSlice';
import deleteSubCategorySlice from './slices/subCategoryDeleteSlice';
import getCategoryRequest from './slices/getCategoryRequestSlice';
import updateCategoryRequestSlice from './slices/updateCategoryRequestSlice';
import getWarehouseIdSlice from './slices/getWarehouseByIdSlice';
import getInventoryManager from './slices/getInventoryManagerSlice';
import getWarehouseRequestSlice from './slices/getWarehouseRequestSlice';
import updateWarehouseRequestSlice from './slices/updateWarehouseRequestSlice';
import updateUserRequestSlice from './slices/updateUserRequestSlice';
import warehouseItemStatReducer from './slices/getWarehouseItemIdStats';
import warehouseSubCategorySlice from './slices/getWarehouseSubCategoriesByIdSlice';
import getWarehouseSubCategoryStatsSlice from './slices/getWarehouseSubCategoryStatsSlice';
import warehouseSubCategoryItemsSlice from './slices/getWarehouseSubCategoryItemSlice';
import getProducts from './slices/productSlice';
import requestSlice from './slices/getAllRequest';
import reviewRequest from './slices/getReviewRequest';
import addToCart from './slices/cartSlice';
import getCartItem from './slices/getCartItemSlice';
import cartItemsRequest from './slices/cartRequestSlice';
import getMyRequest from './slices/getMyRequestSlice';
import requestIdSlice from './slices/getRequestDetailById';
import fetchCategoryTree from './slices/getCatgeoryTreeSlice';
import getQuantity from './slices/getQuantitySlice';
import editCartItemSlice from './slices/editCartItemSlice';
import issueItemRequestSlice from './slices/getIssueItemRequest';
import collectItemRequestSlice from './slices/getCollectItemRequest';
import issuedItemRequestSlice from './slices/getIssuedItemRequest';
import getAddIssueItems from './slices/getAddIssueItem';
import checkItemToAddSlice from './slices/checkItemToAddSlice';
import addNewItem from './slices/addNewItem';
import viewIssuedItem from './slices/getViewIssuedItemDetails';
import finalIssueSlice from './slices/finalIssueSlice';
import deleteAddedItem from './slices/removedAddedItemSlice';
import cancelRequest from './slices/cancelRequest';
import verifyCollectItemSlice from './slices/verifyCollectItemSlice';
import upcomingReturnSlice from './slices/upcomingReturnSlice';
import subCategoryReducer from './slices/getInventory';
import itemCountSlice from './slices/getItemCountSlice';
import districtWiseInventorySlice from './slices/getDistrictWiseInventory';

export const store = configureStore({
  reducer: {
    profile: profileSlice,
    user: createUserSlice,
    parentCategory: createParentCategorySlice,
    users: getUserSlice,
    request: requestSlice,
    requestId: requestIdSlice,
    reviewRequest: reviewRequest,
    requestUsers: getUserRequestUserSlice,
    deleteUser: deleteUserSlice,
    updateUser: updateUserSlice,
    districts: getDistrictSlice,
    warehouse: getWarehouseSlice,
    warehouseById: getWarehouseIdSlice,
    warehouseRequest: getWarehouseRequestSlice,
    sports: getSports,
    getCategory: getCategory,
    getCategoryRequest: getCategoryRequest,
    getInventory: subCategoryReducer,
    dsoInventory: getInventorySlice,
    inventoryManager: getInventoryManager,
    getSubCategoryItemId: getSubCategoryItemIdSlice,
    getProductDetail: getProductDetailsSlice,
    getSubCategoryStats: getSubCategoryStatsSlice,
    warehouseSubCategoryStats: getWarehouseSubCategoryStatsSlice,
    getWarehouseSubCategoryItem: warehouseSubCategoryItemsSlice,
    getWarehouseSubCategory: warehouseSubCategorySlice,
    warehouseItemStats: warehouseItemStatReducer,
    addInventory: addItemSlice,
    barcode: barcodeSlice,
    deleteSubCategoryItem: deleteSubCategoryItemSlice,
    updateItem: updateItemSlice,
    updateParentCategory: updateParentCategorySlice,
    deleteParentCategory: deleteParentCategorySlice,
    childCategory: createChildCategorySlice,
    updateChildCategory: updateChildCategorySlice,
    deleteSubCategory: deleteSubCategorySlice,
    updateCatgeoryRequest: updateCategoryRequestSlice,
    updateWarehouseRequest: updateWarehouseRequestSlice,
    updateUserRequest: updateUserRequestSlice,
    getProducts: getProducts,
    addToCart: addToCart,
    getCartItem: getCartItem,
    cartItemsRequest: cartItemsRequest,
    getMyRequest: getMyRequest,
    fetchCategoryTree: fetchCategoryTree,
    getQuantity: getQuantity,
    editCartItem: editCartItemSlice,
    getIssueItemRequest: issueItemRequestSlice,
    getCollectItemRequest: collectItemRequestSlice,
    getIssuedItemRequest: issuedItemRequestSlice,
    getAddIssueItems: getAddIssueItems,
    checkItemToAdd: checkItemToAddSlice,
    addNewItem: addNewItem,
    viewIssuedItem: viewIssuedItem,
    finalIssue: finalIssueSlice,
    removedAddedItemSlice: deleteAddedItem,
    verifyCollectItemSlice: verifyCollectItemSlice,
    cancelRequest: cancelRequest,
    upcomingReturnData: upcomingReturnSlice,
    itemCountData: itemCountSlice,
    districtWiseInventory: districtWiseInventorySlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }),
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
