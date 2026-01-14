import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { fetchOrders, updateOrderStatus } from '../redux/slices/orderSlice';

const AdminOrders = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { orders, loading, error } = useSelector((state) => state.orders);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterId, setFilterId] = useState('');
  const [filterCustomer, setFilterCustomer] = useState('');

  // Fetch orders on component mount
  useEffect(() => {
    dispatch(fetchOrders());
  }, [dispatch]);

  const handleViewOrder = (order) => {
    setSelectedOrder(order);
  };

  const handleCloseModal = () => {
    setSelectedOrder(null);
  };

  // Enhanced status update function
  const handleStatusChange = async (orderId, newStatus) => {
    try {
      console.log(`🔄 Updating order ${orderId} to ${newStatus}`);
      
      // Find the order to get customer email
      const orderToUpdate = orders.find(order => order.id === orderId);
      if (!orderToUpdate) {
        console.error('Order not found');
        return;
      }

      // Dispatch the update to Redux
      const resultAction = await dispatch(updateOrderStatus({ orderId, status: newStatus }));
      
      if (updateOrderStatus.fulfilled.match(resultAction)) {
        const updatedOrder = resultAction.payload;
        
        // Update selected order if it's the one being viewed
        if (selectedOrder && selectedOrder.id === orderId) {
          setSelectedOrder(updatedOrder);
        }
        
        console.log(`✅ Order ${orderId} status updated to ${newStatus}`);
        
        // Update user's orders in localStorage for real-time sync
        if (orderToUpdate.customer?.email) {
          updateUserOrdersInLocalStorage(orderToUpdate.customer.email, orderId, newStatus);
        }
        
      } else {
        console.error('❌ Failed to update order status');
      }
    } catch (error) {
      console.error('Error updating order status:', error);
    }
  };

  // Function to update user orders in localStorage
  const updateUserOrdersInLocalStorage = (userEmail, orderId, newStatus) => {
    try {
      const userEmailKey = userEmail.toLowerCase();
      const userOrdersKey = `userOrders_${userEmailKey}`;
      const savedUserOrders = localStorage.getItem(userOrdersKey);
      
      if (savedUserOrders) {
        const userOrders = JSON.parse(savedUserOrders);
        const orderIndex = userOrders.findIndex(order => order.id === orderId);
        
        if (orderIndex !== -1) {
          // Update the order status
          userOrders[orderIndex] = {
            ...userOrders[orderIndex],
            status: newStatus
          };
          
          // Save back to localStorage
          localStorage.setItem(userOrdersKey, JSON.stringify(userOrders));
          console.log(`✅ Updated user order in localStorage for ${userEmail}`);
          
          // Trigger storage event for real-time updates in user dashboard
          window.dispatchEvent(new StorageEvent('storage', {
            key: userOrdersKey,
            newValue: JSON.stringify(userOrders)
          }));
          
          // Also trigger a custom event for better cross-tab communication
          window.dispatchEvent(new CustomEvent('orderStatusUpdated', {
            detail: { userEmail: userEmailKey, orderId, newStatus }
          }));
        } else {
          console.log('Order not found in user orders');
        }
      } else {
        console.log('No user orders found in localStorage');
      }
    } catch (error) {
      console.error('Error updating user orders in localStorage:', error);
    }
  };

  const handleBackToDashboard = () => {
    navigate('/admin');
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount || 0);
  };

  // Filter orders based on selected criteria
  const filteredOrders = orders.filter(order => {
    if (filterStatus !== 'All' && order.status !== filterStatus) {
      return false;
    }
    if (filterId && !order.id.toLowerCase().includes(filterId.toLowerCase())) {
      return false;
    }
    if (filterCustomer) {
      const searchTerm = filterCustomer.toLowerCase();
      const customerName = order.customer?.name?.toLowerCase() || '';
      const customerEmail = order.customer?.email?.toLowerCase() || '';
      if (!customerName.includes(searchTerm) && !customerEmail.includes(searchTerm)) {
        return false;
      }
    }
    return true;
  });

  const processingOrders = orders.filter(order => order.status === 'Processing').length;
  const shippedOrders = orders.filter(order => order.status === 'Shipped').length;
  const deliveredOrders = orders.filter(order => order.status === 'Delivered').length;

  const clearFilters = () => {
    setFilterStatus('All');
    setFilterId('');
    setFilterCustomer('');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 md:p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading orders...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 md:p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-5xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Error</h2>
          <p className="text-gray-600">{error}</p>
          <button
            onClick={() => dispatch(fetchOrders())}
            className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center mb-6 sm:mb-8">
          <button
            onClick={handleBackToDashboard}
            className="flex items-center text-gray-600 hover:text-gray-800 transition-colors duration-300 mb-4 sm:mb-0 sm:mr-4"
          >
            <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6 mr-1 sm:mr-2" />
            <span className="text-sm sm:text-base font-medium">Back</span>
          </button>
          
          <div className="text-center sm:text-left flex-1">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1 sm:mb-2">Order Management</h1>
            <p className="text-sm sm:text-base text-gray-600 max-w-2xl mx-auto sm:mx-0">
              View and manage customer orders - Updates sync in real-time to user dashboard
            </p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
          <div className="bg-white rounded-lg shadow p-4 sm:p-6 border border-gray-200">
            <h3 className="text-base sm:text-lg font-medium text-gray-900">Total Orders</h3>
            <p className="text-2xl sm:text-3xl font-bold text-indigo-600 mt-2">{orders.length}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4 sm:p-6 border border-gray-200">
            <h3 className="text-base sm:text-lg font-medium text-gray-900">Processing</h3>
            <p className="text-2xl sm:text-3xl font-bold text-yellow-600 mt-2">{processingOrders}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4 sm:p-6 border border-gray-200">
            <h3 className="text-base sm:text-lg font-medium text-gray-900">Shipped</h3>
            <p className="text-2xl sm:text-3xl font-bold text-blue-600 mt-2">{shippedOrders}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4 sm:p-6 border border-gray-200">
            <h3 className="text-base sm:text-lg font-medium text-gray-900">Delivered</h3>
            <p className="text-2xl sm:text-3xl font-bold text-green-600 mt-2">{deliveredOrders}</p>
          </div>
        </div>

        {/* Orders Table */}
        <div className="bg-white shadow rounded-lg overflow-hidden border border-gray-200">
          <div className="px-4 sm:px-6 py-4 border-b border-gray-200">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
              <h2 className="text-lg sm:text-xl font-semibold text-gray-800 mb-4 md:mb-0">Recent Orders</h2>
              <button
                onClick={clearFilters}
                className="px-3 py-1 text-sm bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition border border-gray-300"
              >
                Clear Filters
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label htmlFor="status-filter" className="block text-sm font-medium text-gray-700 mb-1">Filter by status:</label>
                <select
                  id="status-filter"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="All">All Orders</option>
                  <option value="Paid">Paid</option>
                  <option value="Processing">Processing</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Delivered">Delivered</option>
                </select>
              </div>

              <div>
                <label htmlFor="id-filter" className="block text-sm font-medium text-gray-700 mb-1">Filter by Order ID:</label>
                <input
                  type="text"
                  id="id-filter"
                  value={filterId}
                  onChange={(e) => setFilterId(e.target.value)}
                  placeholder="Enter Order ID"
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label htmlFor="customer-filter" className="block text-sm font-medium text-gray-700 mb-1">Filter by Customer:</label>
                <input
                  type="text"
                  id="customer-filter"
                  value={filterCustomer}
                  onChange={(e) => setFilterCustomer(e.target.value)}
                  placeholder="Name or Email"
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="p-6 sm:p-8 text-center text-gray-500">
              <p className="text-base sm:text-lg">
                {filterStatus === 'All' && !filterId && !filterCustomer
                  ? 'No orders yet'
                  : 'No orders match your filters'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order ID</th>
                    <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                    <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Items</th>
                    <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                    <th className="px-4 sm:px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-indigo-600">{order.id}</div>
                      </td>
                      <td className="px-4 sm:px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">{order.customer?.name || 'N/A'}</div>
                        <div className="text-sm text-gray-500">{order.customer?.email || 'N/A'}</div>
                      </td>
                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {order.date}
                      </td>
                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full
                          ${order.status === 'Delivered' ? 'bg-green-100 text-green-800 border border-green-200' :
                            order.status === 'Processing' ? 'bg-yellow-100 text-yellow-800 border border-yellow-200' :
                            order.status === 'Shipped' ? 'bg-blue-100 text-blue-800 border border-blue-200' :
                            'bg-indigo-100 text-indigo-800 border border-indigo-200'}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {order.products?.length || 0} items
                      </td>
                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {formatCurrency(order.total)}
                      </td>
                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button
                          onClick={() => handleViewOrder(order)}
                          className="text-indigo-600 hover:text-indigo-900 mr-3 font-medium"
                        >
                          View
                        </button>
                        <select
                          value={order.status}
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                          className="text-sm border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                          <option value="Paid">Paid</option>
                          <option value="Processing">Processing</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-gray-300">
            <div className="px-4 sm:px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
              <h3 className="text-lg sm:text-xl font-semibold text-gray-900">Order Details - {selectedOrder.id}</h3>
              <button
                onClick={handleCloseModal}
                className="text-gray-400 hover:text-gray-500"
              >
                <svg className="h-5 w-5 sm:h-6 sm:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-4 sm:p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mb-6">
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <h4 className="text-sm sm:text-md font-medium text-gray-900 mb-3">Customer Information</h4>
                  <dl className="space-y-2">
                    <div className="flex">
                      <dt className="text-sm font-medium text-gray-500 w-20 sm:w-24">Name:</dt>
                      <dd className="text-sm text-gray-900">{selectedOrder.customer?.name || 'N/A'}</dd>
                    </div>
                    <div className="flex">
                      <dt className="text-sm font-medium text-gray-500 w-20 sm:w-24">Email:</dt>
                      <dd className="text-sm text-gray-900">{selectedOrder.customer?.email || 'N/A'}</dd>
                    </div>
                    <div className="flex">
                      <dt className="text-sm font-medium text-gray-500 w-20 sm:w-24">Phone:</dt>
                      <dd className="text-sm text-gray-900">{selectedOrder.customer?.phone || 'N/A'}</dd>
                    </div>
                    <div className="flex">
                      <dt className="text-sm font-medium text-gray-500 w-20 sm:w-24">Address:</dt>
                      <dd className="text-sm text-gray-900">{selectedOrder.customer?.address || 'N/A'}</dd>
                    </div>
                  </dl>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <h4 className="text-sm sm:text-md font-medium text-gray-900 mb-3">Order Summary</h4>
                  <dl className="space-y-2">
                    <div className="flex justify-between">
                      <dt className="text-sm font-medium text-gray-500">Subtotal:</dt>
                      <dd className="text-sm text-gray-900">
                        {formatCurrency(selectedOrder.subtotal || selectedOrder.products?.reduce((sum, product) => sum + (product.price || 0) * (product.quantity || 0), 0) || 0)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-sm font-medium text-gray-500">Shipping:</dt>
                      <dd className="text-sm text-gray-900">{formatCurrency(selectedOrder.shipping || 0)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-sm font-medium text-gray-500">Discount:</dt>
                      <dd className="text-sm text-green-600">-{formatCurrency(selectedOrder.discount || 0)}</dd>
                    </div>
                    <div className="flex justify-between border-t border-gray-200 pt-2 mt-2">
                      <dt className="text-sm font-medium text-gray-900">Total:</dt>
                      <dd className="text-sm font-bold text-gray-900">{formatCurrency(selectedOrder.total)}</dd>
                    </div>
                  </dl>
                </div>
              </div>

              {/* Status Update Section */}
              <div className="mb-6">
                <h4 className="text-sm sm:text-md font-medium text-gray-900 mb-3">Update Order Status</h4>
                <div className="flex flex-wrap gap-2">
                  {['Processing', 'Shipped', 'Delivered'].map((status) => (
                    <button
                      key={status}
                      onClick={() => handleStatusChange(selectedOrder.id, status)}
                      disabled={selectedOrder.status === status}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                        selectedOrder.status === status
                          ? status === 'Processing'
                            ? 'bg-yellow-500 text-white cursor-not-allowed'
                            : status === 'Shipped'
                            ? 'bg-blue-600 text-white cursor-not-allowed'
                            : 'bg-green-600 text-white cursor-not-allowed'
                          : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300 hover:border-gray-400'
                      } ${selectedOrder.status === status ? 'ring-2 ring-offset-2 ' + 
                        (status === 'Processing' ? 'ring-yellow-300' : 
                         status === 'Shipped' ? 'ring-blue-300' : 'ring-green-300') : ''}`}
                    >
                      {status}
                      {selectedOrder.status === status && ' ✓'}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Status updates will sync to user dashboard in real-time
                </p>
              </div>
            </div>

            <div className="px-4 sm:px-6 py-4 border-t border-gray-200 flex justify-end bg-gray-50">
              <button
                onClick={handleCloseModal}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition border border-gray-300"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;