import React, { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { fetchItems } from '../redux/slices/itemsSlice';
import { Package } from "lucide-react";

const Menu = ({
  setActivePage = () => {},
  setSelectedMenuId = () => {},
}) => {
  const dispatch = useAppDispatch();
  const { items, loading } = useAppSelector((state) => state.items);
  
  const [filteredItems, setFilteredItems] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);

  useEffect(() => {
    // Fetch only menu items
    dispatch(fetchItems({ itemType: 'MenuItem' }));
  }, [dispatch]);

  useEffect(() => {
    const menuOnlyItems = items.filter(item => item.itemType === "MenuItem");
    setFilteredItems(menuOnlyItems);
  }, [items]);

  const handleExplore = (item) => setSelectedItem(item);
  const handleCloseDetails = () => setSelectedItem(null);

  const handleAddNew = () => {
    setSelectedMenuId(null);
    if (setActivePage) {
      setActivePage("add-Menu");
    }
  };

  const getStockStatus = (stock) => {
    const stockNum = parseInt(stock, 10);
    if (stockNum > 10)
      return { text: "In Stock", color: "bg-green-100 text-green-800" };
    if (stockNum > 0)
      return { text: "Low Stock", color: "bg-yellow-100 text-yellow-800" };
    return { text: "Out of Stock", color: "bg-red-100 text-red-800" };
  };

  const getItemImage = (item) => {
    const raw =
      item.multipleImages && item.multipleImages.length > 0
        ? item.multipleImages[0]
        : item.image || null;
    if (!raw) return null;
    if (raw.startsWith("data:image") || raw.startsWith("http")) return raw;
    return `data:image/jpeg;base64,${raw}`;
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white border-b border-slate-100 p-4">
        <h1 className="text-3xl font-bold text-green-700 text-center">
          Menu Items
        </h1>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-2 border-amber-400 border-t-transparent mx-auto" />
            <p className="mt-4 text-slate-600">Loading menu items...</p>
          </div>
        </div>
      )}

      {/* Menu Item Grid with New Card Layout */}
      {!loading && (
        <div className="flex-1 overflow-auto p-4">
          {filteredItems.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredItems.map((item) => {
                const img = getItemImage(item);
                const stockStatus = getStockStatus(item.stock);
                return (
                  <div
                    key={item._id}
                    className="group relative bg-gradient-to-br from-white to-amber-50 border border-amber-100 rounded-3xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                  >
                    {/* Top Row: Price Tag */}
                    <div className="absolute -top-2 -right-2 bg-gradient-to-r from-amber-400 to-amber-500 text-white font-bold text-sm px-4 py-1.5 rounded-full shadow-lg z-10">
                      ₹{item.price}
                    </div>

                    {/* Image Section */}
                    <div className="flex items-center mb-4">
                      <div className="w-20 h-20 md:w-24 md:h-24 rounded-full overflow-hidden bg-gradient-to-br from-amber-100 to-orange-100 shadow-md mr-4 flex-shrink-0">
                        {img ? (
                          <img
                            src={img}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Package className="w-8 h-8 text-amber-400" />
                          </div>
                        )}
                      </div>
                      
                      {/* Name and Type */}
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-slate-900 truncate">
                          {item.name}
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          {item.type} {item.variant && `• ${item.variant}`}
                        </p>
                        {/* Stock Status */}
                        <div className={`mt-2 inline-block px-3 py-1 rounded-full text-xs font-medium ${stockStatus.color}`}>
                          {stockStatus.text}
                        </div>
                      </div>
                    </div>

                    {/* Bottom Section */}
                    <div className="flex items-center justify-between border-t border-amber-100 pt-4">
                      <div className="text-sm text-slate-600">
                        <span className="font-medium">Stock:</span> {item.stock} units
                      </div>
                      <button
                        onClick={() => handleExplore(item)}
                        className="bg-gradient-to-r from-amber-400 to-amber-500 text-white text-sm font-medium px-5 py-2 rounded-full shadow-md hover:shadow-lg transform hover:scale-105 transition-all duration-200"
                      >
                        Explore
                      </button>
                    </div>

                    {/* Hover Effect Border */}
                    <div className="absolute inset-0 border-2 border-transparent rounded-3xl group-hover:border-amber-200 transition-all duration-300 pointer-events-none" />
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-center">
              <Package className="w-16 h-16 text-gray-300 mb-4" />
              <h3 className="text-lg font-medium text-gray-500 mb-2">
                No menu items found
              </h3>
              <p className="text-gray-400 mb-6">
                Get started by adding your first menu item
              </p>
              <button
                onClick={handleAddNew}
                className="bg-gradient-to-r from-indigo-500 to-indigo-600 text-white px-6 py-3 rounded-full font-medium shadow-md hover:shadow-lg transition-all duration-200 hover:scale-105"
              >
                Add New Item
              </button>
            </div>
          )}
        </div>
      )}

      {/* EXPLORE MODAL */}
      {selectedItem && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-5xl w-full shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-8 pt-6 pb-3 border-b border-slate-100">
              <button
                onClick={handleCloseDetails}
                className="flex items-center gap-2 text-sm font-medium text-slate-700 hover:text-slate-900"
              >
                <span className="text-xl">&#8592;</span>
                <span>Back to Menu Items</span>
              </button>
              <button
                onClick={handleCloseDetails}
                className="text-2xl font-semibold text-slate-400 hover:text-slate-600"
              >
                ×
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 px-8 pb-8 pt-4 items-start">
              {/* IMAGE */}
              <div className="rounded-3xl overflow-hidden bg-gradient-to-br from-amber-50 to-orange-50 shadow-md aspect-[4/3]">
                <img
                  src={getItemImage(selectedItem)}
                  alt={selectedItem.name}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* DETAILS */}
              <div className="space-y-4">
                <p className="text-lg font-extrabold uppercase text-amber-600">
                  Item Type: {selectedItem.type || "Not specified"}
                </p>

                <h2 className="text-2xl font-bold text-slate-900">
                  {selectedItem.name}
                </h2>

                {selectedItem.variant && (
                  <p className="text-lg text-slate-700">
                    Variant: {selectedItem.variant}
                  </p>
                )}

                <div className="bg-gradient-to-r from-amber-400 to-amber-500 text-white font-bold text-xl px-6 py-2 rounded-full inline-block">
                  ₹{selectedItem.price}
                </div>
                
                <div className="space-y-2">
                  <p className="text-slate-700">
                    <span className="font-semibold">Stock:</span> {selectedItem.stock} units
                  </p>
                  <p className="text-slate-700">
                    <span className="font-semibold">Weight:</span> {selectedItem.weight || "Not specified"}
                  </p>
                  <p className="text-slate-700">
                    <span className="font-semibold">Status:</span>{" "}
                    <span className={`px-2 py-1 rounded-full text-sm font-medium ${
                      getStockStatus(selectedItem.stock).color
                    }`}>
                      {getStockStatus(selectedItem.stock).text}
                    </span>
                  </p>
                </div>

                <div>
                  <p className="font-semibold text-slate-700 mb-2">Description:</p>
                  <p className="text-slate-600">
                    {selectedItem.description || "No description available"}
                  </p>
                </div>

                {/* Additional Images */}
                {selectedItem.multipleImages && selectedItem.multipleImages.length > 1 && (
                  <div>
                    <p className="font-semibold text-slate-700 mb-3">More Images:</p>
                    <div className="grid grid-cols-3 gap-3">
                      {selectedItem.multipleImages.slice(1).map((image, index) => (
                        <img
                          key={index}
                          src={image}
                          alt={`${selectedItem.name} ${index + 2}`}
                          className="w-full h-20 object-cover rounded-lg border border-slate-200"
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Menu;