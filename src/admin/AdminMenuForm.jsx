import React, { useState, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../hooks/redux";
import {
  createItem,
  updateItem,
  uploadImage,
  clearUploadedImages,
} from "../redux/slices/itemsSlice";
import {
  Save,
  X,
  Upload,
  Image as ImageIcon,
  Trash2,
  RefreshCw,
  ArrowLeft,
} from "lucide-react";

const MenuForm = ({
  editMode = false,
  setActivePage,
  editMenuId = null,
  initialFormData = null,
  onSave,
  onCancel,
}) => {
  const dispatch = useAppDispatch();
  const { loading, uploadedImages } = useAppSelector((state) => state.items);

  // Form state
  const [formData, setFormData] = useState({
    id: "",
    name: "",
    image: "",
    weight: "",
    description: "",
    type: "",
    variant: "",
    price: "",
    stock: "",
    stockStatus: "In Stock",
    createdAt: "",
    updatedAt: "",
    itemType: "MenuItem",
  });

  // Image upload state
  const [imagePreview, setImagePreview] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [multipleImages, setMultipleImages] = useState([]);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load initial data if provided
  useEffect(() => {
    if (initialFormData) {
      setFormData(initialFormData);
      if (initialFormData.multipleImages) {
        setMultipleImages(initialFormData.multipleImages);
      }
    }
  }, [initialFormData]);

  // Set image preview when formData.image changes
  useEffect(() => {
    if (formData.image) {
      setImagePreview(formData.image);
    }
  }, [formData.image]);

  // Use uploaded images from Redux
  useEffect(() => {
    if (uploadedImages.length > 0) {
      setMultipleImages((prev) => {
        const updated = [...prev, ...uploadedImages];
        // Auto-set primary image from the first image if not already set
        if (!formData.image && updated.length > 0) {
          setFormData((fd) => ({ ...fd, image: updated[0] }));
          setImagePreview(updated[0]);
        }
        return updated;
      });
      dispatch(clearUploadedImages());
    }
  }, [uploadedImages, dispatch]);

  // Clear variant when Menu type changes from Cashew
  useEffect(() => {
    if (formData.type !== "Cashew" && formData.variant) {
      setFormData((prev) => ({
        ...prev,
        variant: "",
      }));
    }
  }, [formData.type]);

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle checkbox change for item type
  const handleItemTypeChange = (type) => {
    setFormData((prev) => ({
      ...prev,
      itemType: type,
    }));
  };

  // Compress image function
  const compressImage = (file, maxWidth = 1024, quality = 0.7) => {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      
      img.onload = () => {
        // Calculate new dimensions
        let width = img.width;
        let height = img.height;
        
        if (width > maxWidth) {
          height = (maxWidth / width) * height;
          width = maxWidth;
        }
        
        // Set canvas dimensions
        canvas.width = width;
        canvas.height = height;
        
        // Draw image on canvas
        ctx.drawImage(img, 0, 0, width, height);
        
        // Convert to blob with compression
        canvas.toBlob(
          (blob) => {
            // Create a new file with compressed image
            const compressedFile = new File([blob], file.name, {
              type: 'image/jpeg',
              lastModified: Date.now()
            });
            resolve(compressedFile);
          },
          'image/jpeg',
          quality
        );
      };
      
      img.src = URL.createObjectURL(file);
    });
  };

  // Handle multiple image upload with compression
  const handleMultipleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    // Filter only image files
    const imageFiles = files.filter((file) => file.type.startsWith('image/'));

    // Check for non-image files
    if (imageFiles.length !== files.length) {
      setError("Some files are not valid images and were skipped");
    }

    if (imageFiles.length === 0) return;

    setIsUploading(true);

    try {
      // Process each image
      for (const file of imageFiles) {
        let fileToUpload = file;
        
        // Compress if file is larger than 1MB
        if (file.size > 1 * 1024 * 1024) {
          fileToUpload = await compressImage(file);
        }
        
        // Upload the file (original or compressed)
        await dispatch(uploadImage(fileToUpload)).unwrap();
      }
    } catch (err) {
      setError("Failed to upload some images");
      console.error("Error uploading images:", err);
    } finally {
      setIsUploading(false);
      // Clear the file input
      e.target.value = "";
    }
  };

  // Remove multiple image by index
  const handleRemoveMultipleImage = (index) => {
    setMultipleImages((prev) => prev.filter((_, i) => i !== index));
  };

  // Clear all multiple images
  const handleClearAllMultipleImages = () => {
    setMultipleImages([]);
  };

  // Validate form data
  const validateForm = () => {
    if (!formData.name.trim()) {
      setError("Item name is required");
      return false;
    }
    if (!formData.type) {
      setError("Item type is required");
      return false;
    }
    if (formData.type === "Cashew" && !formData.variant) {
      setError("Variant is required for Cashew items");
      return false;
    }
    if (!formData.price || parseFloat(formData.price) <= 0) {
      setError("Valid price is required");
      return false;
    }
    if (!formData.stock || parseInt(formData.stock) < 0) {
      setError("Valid stock quantity is required");
      return false;
    }
    return true;
  };

  // Handle form submission - Modified to avoid payload size issues
  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      // Prepare data with multiple images
  const submitData = {
        ...formData,
        // Strip data URL prefix — store pure base64 strings in DB
        image: formData.image
          ? formData.image.replace(/^data:image\/\w+;base64,/, '')
          : '',
        multipleImages: multipleImages.map((img) =>
          img.replace(/^data:image\/\w+;base64,/, '')
        ),
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock),
      };

      if (editMode) {
        await dispatch(
          updateItem({ id: formData._id, ...submitData })
        ).unwrap();
        setSuccess("Item updated successfully!");
      } else {
        await dispatch(createItem(submitData)).unwrap();
        setSuccess("Item created successfully!");
      }

      // Call the parent onSave callback
      if (onSave) {
        onSave(submitData, editMode);
      }
    } catch (err) {
      setError(
        err || (editMode ? "Failed to update item" : "Failed to create item")
      );
      console.error("Error saving item:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle cancel
  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    }
  };

  // Handle back button click
  const handleBackToDashboard = () => {
    if (setActivePage && typeof setActivePage === "function") {
      setActivePage("admin");
    } else {
      // Fallback navigation methods
      console.warn("setActivePage is not available, using fallback navigation");
      window.history.back();
    }
  };

  // Clear messages
  const clearMessages = () => {
    setError("");
    setSuccess("");
  };

  // Menu type options
  const MenuTypes = ["Sweet", "Karam", "Cashew"];

  // Variant options - Only for Cashew Menus
  const variantOptions = [
    "Pepper Cashew",
    "Salted Cashew",
    "Masala Cashew",
    "Roasted Cashew",
    "Honey Cashew",
  ];

  // Stock status options
  const stockStatusOptions = ["In Stock", "Out of Stock"];

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Success/Error Messages */}
      {(success || error) && (
        <div
          className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg ${
            success ? "bg-green-500 text-white" : "bg-red-500 text-white"
          }`}
        >
          <div className="flex items-center justify-between">
            <span>{success || error}</span>
            <button onClick={clearMessages} className="ml-4">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Back Button */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 p-4">
        <button
          onClick={handleBackToDashboard}
          className="flex items-center text-gray-600 hover:text-gray-800 transition-colors duration-300 mr-4"
        >
          <ArrowLeft className="w-5 h-5 mr-1" />
          Back to Admin
        </button>
      </div>

      {/* Header */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between">
        <div className="flex items-center gap-2 mb-2 sm:mb-0">
          <div className="flex flex-col">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-800">
              {editMode ? "Edit Item" : "Add New Item"}
            </h1>
            <p className="text-sm text-gray-500">
              {editMode
                ? "Modify existing item details"
                : "Create a new item for your sweet shop"}
            </p>
          </div>
        </div>
      </div>

      {/* Main Form Content */}
      <div className="flex-1 overflow-auto p-4 sm:p-6">
        <div className="max-w-full mx-auto">
          <div className="bg-white shadow-md rounded-xl overflow-hidden">
            {/* Form Header */}
            <div className="bg-indigo-600 text-white p-6">
              <h2 className="text-2xl font-bold">
                {editMode ? "Edit Item Details" : "New Item Information"}
              </h2>
              <p className="text-indigo-100 mt-2">
                {editMode
                  ? "Update the item information below"
                  : "Fill in all required fields to add a new item"}
              </p>
            </div>

            {/* Menu Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Item Name */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Item Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Enter item name (e.g., Kaju Katli, Mysore Pak)"
                    required
                  />
                </div>

                {/* Item Type */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Item Type *
                  </label>
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleInputChange}
                    className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-indigo-500 focus:border-indigo-500"
                    required
                  >
                    <option value="">Select Item Type</option>
                    {MenuTypes.map((type, index) => (
                      <option key={index} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Conditional Variant Field - Only show for Cashew Items */}
                {formData.type === "Cashew" && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Variant *
                    </label>
                    <select
                      name="variant"
                      value={formData.variant}
                      onChange={handleInputChange}
                      className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-indigo-500 focus:border-indigo-500"
                      required
                    >
                      <option value="">Select Variant</option>
                      {variantOptions.map((variant, index) => (
                        <option key={index} value={variant}>
                          {variant}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Price */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>

                {/* Stock Quantity */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Stock Quantity *
                  </label>
                  <input
                    type="number"
                    name="stock"
                    value={formData.stock}
                    onChange={handleInputChange}
                    className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="0"
                    min="0"
                    required
                  />
                </div>

                {/* Stock Status */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Stock Status *
                  </label>
                  <select
                    name="stockStatus"
                    value={formData.stockStatus}
                    onChange={handleInputChange}
                    className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-indigo-500 focus:border-indigo-500"
                    required
                  >
                    {stockStatusOptions.map((status, index) => (
                      <option key={index} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Weight */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Weight
                  </label>
                  <input
                    type="text"
                    name="weight"
                    value={formData.weight}
                    onChange={handleInputChange}
                    className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="e.g., 500g, 1kg, 250g"
                  />
                </div>

                {/* Multiple Images Upload Section */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Item Images
                  </label>

                  {/* Multiple Images Preview */}
                  {multipleImages.length > 0 && (
                    <div className="mb-4">
                      <div className="flex justify-between items-center mb-2">
                        <p className="text-sm text-gray-600">
                          Images ({multipleImages.length})
                        </p>
                        <button
                          type="button"
                          onClick={handleClearAllMultipleImages}
                          className="text-sm text-red-600 hover:text-red-800 flex items-center gap-1"
                        >
                          <Trash2 className="w-4 h-4" />
                          Clear All
                        </button>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                        {multipleImages.map((image, index) => (
                          <div key={index} className="relative">
                            <img
                              src={image}
                              alt={`Additional preview ${index + 1}`}
                              className="w-full h-24 object-cover rounded-lg border border-gray-300"
                            />
                            <button
                              type="button"
                              onClick={() => handleRemoveMultipleImage(index)}
                              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition"
                            >
                              <X className="w-3 h-3" />
                            </button>
                            <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs text-center py-1">
                              {index + 1}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Upload Area for Multiple Images */}
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-indigo-400 transition-colors">
                    <input
                      type="file"
                      id="multiple-image-upload"
                      accept="image/*"
                      onChange={handleMultipleImageUpload}
                      className="hidden"
                      disabled={isUploading}
                      multiple
                    />
                    <label
                      htmlFor="multiple-image-upload"
                      className="cursor-pointer flex flex-col items-center justify-center"
                    >
                      {isUploading ? (
                        <div className="flex flex-col items-center">
                          <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin mb-2" />
                          <span className="text-sm text-gray-600">
                            Uploading and compressing images...
                          </span>
                        </div>
                      ) : (
                        <>
                          <Upload className="w-8 h-8 text-gray-400 mb-2" />
                          <span className="text-sm text-gray-600">
                            Upload Images
                          </span>
                          <span className="text-xs text-gray-500 mt-1">
                            Click to browse multiple images
                          </span>
                          <span className="text-xs text-gray-400 mt-1">
                            PNG, JPG, JPEG up to 5MB each (will be compressed)
                          </span>
                        </>
                      )}
                    </label>
                  </div>

                  {multipleImages.length === 0 && (
                    <div className="mt-3 flex items-center gap-2 text-sm text-gray-500">
                      <ImageIcon className="w-4 h-4" />
                      <span>No images selected</span>
                    </div>
                  )}
                </div>

                {/* Description */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Item Description
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows="4"
                    className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Describe the item, ingredients, taste, etc."
                  />
                </div>

                {/* Item Type Selection - Radio buttons */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-4">
                    Storage Type *
                  </label>
                  <div className="flex gap-6">
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        name="itemType"
                        value="MenuItem"
                        checked={formData.itemType === "MenuItem"}
                        onChange={() => handleItemTypeChange("MenuItem")}
                        className="hidden"
                      />
                      <div
                        className={`w-5 h-5 border-2 rounded-full mr-3 flex items-center justify-center ${
                          formData.itemType === "MenuItem"
                            ? "border-indigo-600 bg-indigo-600"
                            : "border-gray-300"
                        }`}
                      >
                        {formData.itemType === "MenuItem" && (
                          <div className="w-2 h-2 bg-white rounded-full"></div>
                        )}
                      </div>
                      <span className="text-sm font-medium text-gray-700">
                        Menu Item
                      </span>
                    </label>

                    <label className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        name="itemType"
                        value="ProductItem"
                        checked={formData.itemType === "ProductItem"}
                        onChange={() => handleItemTypeChange("ProductItem")}
                        className="hidden"
                      />
                      <div
                        className={`w-5 h-5 border-2 rounded-full mr-3 flex items-center justify-center ${
                          formData.itemType === "ProductItem"
                            ? "border-indigo-600 bg-indigo-600"
                            : "border-gray-300"
                        }`}
                      >
                        {formData.itemType === "ProductItem" && (
                          <div className="w-2 h-2 bg-white rounded-full"></div>
                        )}
                      </div>
                      <span className="text-sm font-medium text-gray-700">
                        Product Item
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Item ID Display (Edit Mode) */}
              {editMode && formData._id && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Item ID
                  </label>
                  <p className="text-sm text-gray-600 font-mono">
                    {formData._id}
                  </p>
                </div>
              )}

              {/* Timestamps (Edit Mode) */}
              {editMode && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-gray-500">
                  {formData.createdAt && (
                    <div>
                      <strong>Created:</strong>{" "}
                      {new Date(formData.createdAt).toLocaleString()}
                    </div>
                  )}
                  {formData.updatedAt && (
                    <div>
                      <strong>Last Updated:</strong>{" "}
                      {new Date(formData.updatedAt).toLocaleString()}
                    </div>
                  )}
                </div>
              )}
            </form>

            {/* Form Footer */}
            <div className="bg-gray-50 px-6 py-4 border-t">
              <div className="flex justify-between items-center">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="bg-gray-300 text-gray-700 px-6 py-2.5 rounded-lg font-medium hover:bg-gray-400 transition disabled:opacity-50"
                  disabled={loading || isUploading || isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="bg-indigo-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-indigo-700 transition flex items-center gap-2 disabled:opacity-50"
                  disabled={loading || isUploading || isSubmitting}
                >
                  <Save className="w-4 h-4" />
                  {isSubmitting
                    ? "Saving..."
                    : loading
                    ? "Processing..."
                    : editMode
                    ? "Update Item"
                    : "Add Item"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MenuForm;