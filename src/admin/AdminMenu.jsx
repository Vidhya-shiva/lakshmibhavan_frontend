import React, { useState, useEffect } from "react";
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import {
  fetchItems,
  deleteItem,
  clearError,
  clearSuccess
} from '../redux/slices/itemsSlice';
import {
  Trash2,
  Pencil,
  Plus,
  Image as ImageIcon
} from "lucide-react";
import MenuForm from "./AdminMenuForm";

const AdminMenu = () => {
  const dispatch = useAppDispatch();
  const { items, loading, error, success } = useAppSelector((state) => state.items);
  
  const [activeForm, setActiveForm] = useState(false);
  const [editData, setEditData] = useState(null);
  const [imageErrors, setImageErrors] = useState({});

  // Load all items on component mount
  useEffect(() => {
    dispatch(fetchItems());
  }, [dispatch]);

  // Clear messages after a delay
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        dispatch(clearError());
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, dispatch]);

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => {
        dispatch(clearSuccess());
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [success, dispatch]);

  const handleImageError = (itemId) => {
    setImageErrors((prev) => ({ ...prev, [itemId]: true }));
  };

  // Save data handler (called from MenuForm)
  const handleSave = (formData, isEditMode) => {
    // The actual save is handled in the MenuForm component via Redux
    setActiveForm(false);
    setEditData(null);
    // Refresh the items list
    dispatch(fetchItems());
  };

  // Delete item
  const handleDeleteItem = (id) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      dispatch(deleteItem(id));
    }
  };

  const getValidImage = (img) => {
    if (!img) return null;
    if (img.startsWith("data:image")) return img;
    if (img.startsWith("http://") || img.startsWith("https://")) return img;
    return `data:image/jpeg;base64,${img}`;
  };

  return (
    <div className="p-6">
      {/* Success/Error Messages */}
      {error && (
        <div className="fixed top-4 right-4 z-50 bg-red-500 text-white p-4 rounded-lg shadow-lg">
          <div className="flex items-center justify-between">
            <span>{error}</span>
            <button onClick={() => dispatch(clearError())} className="ml-4">
              ×
            </button>
          </div>
        </div>
      )}

      {success && (
        <div className="fixed top-4 right-4 z-50 bg-green-500 text-white p-4 rounded-lg shadow-lg">
          <div className="flex items-center justify-between">
            <span>Operation completed successfully!</span>
            <button onClick={() => dispatch(clearSuccess())} className="ml-4">
              ×
            </button>
          </div>
        </div>
      )}

      {/* Form Section */}
      {activeForm && (
        <MenuForm
          editMode={!!editData}
          initialFormData={editData}
          onSave={handleSave}
          onCancel={() => {
            setActiveForm(false);
            setEditData(null);
          }}
        />
      )}

      {/* Header */}
      {!activeForm && (
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Manage Menu Items</h1>
          <button
            onClick={() => {
              setEditData(null);
              setActiveForm(true);
            }}
            className="bg-indigo-600 text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-indigo-700 transition-colors"
          >
            <Plus className="w-4 h-4" /> Add Item
          </button>
        </div>
      )}

      {/* Loading State */}
      {loading && !activeForm && (
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      )}

      {/* List as Cards */}
      {!activeForm && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mt-4">
          {!loading && items.length === 0 && (
            <div className="col-span-full text-center py-8">
              <ImageIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">No items found</p>
              <p className="text-gray-400 mt-2">Get started by adding your first menu item</p>
            </div>
          )}

          {items.map((item) => (
            <div
              key={item._id}
              className="border rounded-lg shadow-sm p-4 flex flex-col items-center hover:shadow-md transition-shadow"
            >
              {/* Enhanced Image Section */}
              <div className="w-32 h-32 rounded mb-3 flex items-center justify-center bg-gray-100 overflow-hidden">
                {item.image && !imageErrors[item._id] ? (
                  <img
                    src={getValidImage(item.image)}  
                    alt={item.name}
                    className="w-full h-full object-cover"
                    onError={() => handleImageError(item._id)}
                  />
                ) : (
                  <div className="flex flex-col items-center text-gray-400">
                    <ImageIcon className="w-8 h-8 mb-2" />
                    <span className="text-xs text-center">No Image</span>
                  </div>
                )}
              </div>

              <h3 className="font-bold text-lg mb-1 text-center">{item.name}</h3>
              <p className="text-gray-600 mb-1">Type: {item.type}</p>
              <p className="text-gray-600 mb-1">Variant: {item.variant || 'N/A'}</p>
              <p className="text-gray-600 mb-1">Price: ₹{item.price}</p>
              <p className="text-gray-600 mb-3">Stock: {item.stock}</p>
              <p className={`text-sm font-medium px-2 py-1 rounded ${
                item.stockStatus === 'In Stock' 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-red-100 text-red-800'
              }`}>
                {item.stockStatus}
              </p>

              <div className="flex gap-3 mt-3">
                <button
                  onClick={() => {
                    setEditData(item);
                    setActiveForm(true);
                  }}
                  className="text-blue-600 hover:text-blue-800 p-1 rounded hover:bg-blue-50 transition-colors"
                  title="Edit item"
                >
                  <Pencil className="w-5 h-5" />
                </button>

                <button
                  onClick={() => handleDeleteItem(item._id)}
                  className="text-red-600 hover:text-red-800 p-1 rounded hover:bg-red-50 transition-colors"
                  title="Delete item"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminMenu;