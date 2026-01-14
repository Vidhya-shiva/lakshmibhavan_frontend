import React, { useState } from 'react';

const OrderList = () => {
  // Mock data for demonstration
  const [orders, setOrders] = useState([
    {
      id: 'ORD001',
      customer: {
        name: 'John Smith',
        email: 'john.smith@example.com',
        address: '123 Main St, New York, NY 10001',
        phone: '+1 (555) 123-4567'
      },
      products: [
        { id: 'PRD001', name: 'Wireless Headphones', category: 'Electronics', quantity: 1, price: 129.99 },
        { id: 'PRD002', name: 'Phone Case', category: 'Accessories', quantity: 2, price: 19.99 }
      ],
      total: 169.97,
      date: '2023-05-15'
    },
    {
      id: 'ORD002',
      customer: {
        name: 'Sarah Johnson',
        email: 'sarah.j@example.com',
        address: '456 Oak Ave, Los Angeles, CA 90001',
        phone: '+1 (555) 987-6543'
      },
      products: [
        { id: 'PRD003', name: 'Running Shoes', category: 'Footwear', quantity: 1, price: 89.99 },
        { id: 'PRD004', name: 'Water Bottle', category: 'Sports', quantity: 3, price: 12.50 }
      ],
      total: 127.49,
      date: '2023-05-16'
    },
    {
      id: 'ORD003',
      customer: {
        name: 'Michael Brown',
        email: 'm.brown@example.com',
        address: '789 Pine Rd, Chicago, IL 60601',
        phone: '+1 (555) 456-7890'
      },
      products: [
        { id: 'PRD005', name: 'Coffee Maker', category: 'Appliances', quantity: 1, price: 79.99 },
        { id: 'PRD006', name: 'Coffee Beans', category: 'Groceries', quantity: 2, price: 14.99 }
      ],
      total: 109.97,
      date: '2023-05-17'
    }
  ]);

  const [expandedOrder, setExpandedOrder] = useState(null);

  const toggleOrderDetails = (orderId) => {
    setExpandedOrder(expandedOrder === orderId ? null : orderId);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Order Management</h1>
          <p className="text-gray-600 mt-2">View and manage customer orders</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900">Total Orders</h3>
            <p className="text-3xl font-bold text-indigo-600 mt-2">{orders.length}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900">Total Revenue</h3>
            <p className="text-3xl font-bold text-green-600 mt-2">
              ${orders.reduce((sum, order) => sum + order.total, 0).toFixed(2)}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900">Avg. Order Value</h3>
            <p className="text-3xl font-bold text-blue-600 mt-2">
              ${(orders.reduce((sum, order) => sum + order.total, 0) / orders.length).toFixed(2)}
            </p>
          </div>
        </div>

        {/* Orders Table */}
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-800">Recent Orders</h2>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order ID</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Items</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                  <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {orders.map((order) => (
                  <React.Fragment key={order.id}>
                    <tr className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-indigo-600">{order.id}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">{order.customer.name}</div>
                        <div className="text-sm text-gray-500">{order.customer.email}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {order.date}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {order.products.length} items
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        ${order.total.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button 
                          onClick={() => toggleOrderDetails(order.id)}
                          className="text-indigo-600 hover:text-indigo-900"
                        >
                          {expandedOrder === order.id ? 'Hide' : 'View'}
                        </button>
                      </td>
                    </tr>
                    
                    {/* Expanded Order Details */}
                    {expandedOrder === order.id && (
                      <tr>
                        <td colSpan="6" className="px-6 py-4 bg-gray-50">
                          <div className="border border-gray-200 rounded-lg p-4">
                            <h3 className="text-lg font-medium text-gray-900 mb-4">Order Details</h3>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                              {/* Customer Details */}
                              <div>
                                <h4 className="text-md font-medium text-gray-900 mb-2">Customer Information</h4>
                                <dl className="space-y-1">
                                  <div className="flex">
                                    <dt className="text-sm font-medium text-gray-500 w-24">Name:</dt>
                                    <dd className="text-sm text-gray-900">{order.customer.name}</dd>
                                  </div>
                                  <div className="flex">
                                    <dt className="text-sm font-medium text-gray-500 w-24">Email:</dt>
                                    <dd className="text-sm text-gray-900">{order.customer.email}</dd>
                                  </div>
                                  <div className="flex">
                                    <dt className="text-sm font-medium text-gray-500 w-24">Phone:</dt>
                                    <dd className="text-sm text-gray-900">{order.customer.phone}</dd>
                                  </div>
                                  <div className="flex">
                                    <dt className="text-sm font-medium text-gray-500 w-24">Address:</dt>
                                    <dd className="text-sm text-gray-900">{order.customer.address}</dd>
                                  </div>
                                </dl>
                              </div>
                              
                              {/* Order Summary */}
                              <div>
                                <h4 className="text-md font-medium text-gray-900 mb-2">Order Summary</h4>
                                <dl className="space-y-1">
                                  <div className="flex justify-between">
                                    <dt className="text-sm font-medium text-gray-500">Subtotal:</dt>
                                    <dd className="text-sm text-gray-900">
                                      ${order.products.reduce((sum, product) => sum + (product.price * product.quantity), 0).toFixed(2)}
                                    </dd>
                                  </div>
                                  <div className="flex justify-between">
                                    <dt className="text-sm font-medium text-gray-500">Shipping:</dt>
                                    <dd className="text-sm text-gray-900">$0.00</dd>
                                  </div>
                                  <div className="flex justify-between">
                                    <dt className="text-sm font-medium text-gray-500">Tax:</dt>
                                    <dd className="text-sm text-gray-900">$0.00</dd>
                                  </div>
                                  <div className="flex justify-between border-t border-gray-200 pt-1 mt-1">
                                    <dt className="text-sm font-medium text-gray-900">Total:</dt>
                                    <dd className="text-sm font-bold text-gray-900">${order.total.toFixed(2)}</dd>
                                  </div>
                                </dl>
                              </div>
                            </div>
                            
                            {/* Product Details */}
                            <div>
                              <h4 className="text-md font-medium text-gray-900 mb-2">Products</h4>
                              <div className="border border-gray-200 rounded-lg overflow-hidden">
                                <table className="min-w-full divide-y divide-gray-200">
                                  <thead className="bg-gray-100">
                                    <tr>
                                      <th scope="col" className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product ID</th>
                                      <th scope="col" className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                      <th scope="col" className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                                      <th scope="col" className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                                      <th scope="col" className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                                      <th scope="col" className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                                    </tr>
                                  </thead>
                                  <tbody className="bg-white divide-y divide-gray-200">
                                    {order.products.map((product) => (
                                      <tr key={product.id}>
                                        <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{product.id}</td>
                                        <td className="px-4 py-2 text-sm text-gray-900">{product.name}</td>
                                        <td className="px-4 py-2 text-sm text-gray-500">{product.category}</td>
                                        <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">{product.quantity}</td>
                                        <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">${product.price.toFixed(2)}</td>
                                        <td className="px-4 py-2 whitespace-nowrap text-sm font-medium text-gray-900">
                                          ${(product.price * product.quantity).toFixed(2)}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderList;