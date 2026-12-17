import React, { useState, useEffect } from "react";

const Card = ({ children, className = "", ...props }) => (
  <div className={`bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-lg transition-all duration-300 ${className}`} {...props}>
    {children}
  </div>
);

const CardContent = ({ children, className = "", ...props }) => (
  <div className={`p-6 ${className}`} {...props}>
    {children}
  </div>
);

const UserOrders = () => {
  const [activeView, setActiveView] = useState("history");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [userHistory, setUserHistory] = useState({ transactions: [], orders: [] });
  const [userStats, setUserStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [transactionDetails, setTransactionDetails] = useState(null);
  const [user, setUser] = useState(null);
  const [username, setUsername] = useState("");

  const apiURL = "http://localhost/OrderManagementSystem/BackEnd/UserData/userhistory.php";

  useEffect(() => {
    try {
      const userData = localStorage.getItem('user');
      if (userData) {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
        const currentUsername = parsedUser.username || parsedUser.email;
        setUsername(currentUsername);
        console.log('Loaded user data:', parsedUser);
        
        if (currentUsername) {
          fetchUserHistory(currentUsername);
          fetchUserStats(currentUsername);
        }
      } else {
        console.log('No user data found in localStorage');
      }
    } catch (error) {
      console.error('Error parsing user data:', error);
      localStorage.removeItem('user');
    }
  }, []);

  const fetchUserHistory = async (user) => {
    try {
      setLoading(true);
      const response = await fetch(`${apiURL}?action=getUserHistory&username=${encodeURIComponent(user)}`);
      const data = await response.json();
      
      if (data.type === 'success') {
        setUserHistory(data.data);
        setError(null);
      } else {
        setError(data.message || 'Failed to fetch user history');
      }
    } catch (err) {
      setError('Network error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserStats = async (user) => {
    try {
      const response = await fetch(`${apiURL}?action=getUserOrderStats&username=${encodeURIComponent(user)}`);
      const data = await response.json();
      
      if (data.type === 'success') {
        setUserStats(data.data);
      }
    } catch (err) {
      console.error('Failed to fetch user stats:', err);
    }
  };

  const fetchTransactionDetails = async (transactionId) => {
    try {
      setLoading(true);
      const response = await fetch(`${apiURL}?action=getTransactionDetails&transaction_id=${transactionId}`);
      const data = await response.json();
      
      if (data.type === 'success') {
        setTransactionDetails(data.data);
        setError(null);
      } else {
        setError(data.message || 'Failed to fetch transaction details');
      }
    } catch (err) {
      setError('Network error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let filtered = userHistory.transactions || [];

    if (searchTerm.trim() !== "") {
      filtered = filtered.filter(transaction => 
        transaction.transaction_id.toString().includes(searchTerm) ||
        transaction.status.toLowerCase().includes(searchTerm.toLowerCase()) ||
        transaction.transaction_date.includes(searchTerm) ||
        (transaction.items_summary && transaction.items_summary.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter(transaction => transaction.status.toLowerCase() === statusFilter.toLowerCase());
    }

    setFilteredOrders(filtered);
  }, [searchTerm, statusFilter, userHistory.transactions]);

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "completed": return "bg-green-100 text-green-800 border-green-200";
      case "delivered": return "bg-green-100 text-green-800 border-green-200";
      case "shipped": return "bg-blue-100 text-blue-800 border-blue-200";
      case "processing": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "pending": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "cancelled": return "bg-red-100 text-red-800 border-red-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const statusCounts = {
    all: userHistory.transactions?.length || 0,
    completed: userHistory.transactions?.filter(t => t.status?.toLowerCase() === "completed").length || 0,
    delivered: userHistory.transactions?.filter(t => t.status?.toLowerCase() === "delivered").length || 0,
    shipped: userHistory.transactions?.filter(t => t.status?.toLowerCase() === "shipped").length || 0,
    processing: userHistory.transactions?.filter(t => t.status?.toLowerCase() === "processing").length || 0,
    pending: userHistory.transactions?.filter(t => t.status?.toLowerCase() === "pending").length || 0,
    cancelled: userHistory.transactions?.filter(t => t.status?.toLowerCase() === "cancelled").length || 0,
  };

  const handleOrderClick = async (transaction) => {
    setSelectedOrder(transaction);
    if (transaction.transaction_id) {
      await fetchTransactionDetails(transaction.transaction_id);
    }
  };

  const renderOrderHistory = () => {
    if (loading) {
      return (
        <div className="flex justify-center items-center py-24">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
        </div>
      );
    }

    if (error) {
      return (
        <Card>
          <CardContent className="text-center py-24">
            <div className="w-20 h-20 mx-auto bg-red-100 rounded-full flex items-center justify-center mb-6">
              <svg className="w-10 h-10 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Orders</h3>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={() => fetchUserHistory(username)}
              className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              Try Again
            </button>
          </CardContent>
        </Card>
      );
    }

    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardContent>
              <div className="space-y-4">
                <div className="relative">
                  <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <input
                    type="text"
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="Search orders..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                
                <div className="flex flex-wrap gap-2">
                  {["all", "completed", "pending", "processing", "cancelled"].map((status) => (
                    <button
                      key={status}
                      onClick={() => setStatusFilter(status)}
                      className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                        statusFilter === status ? "bg-green-600 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      {status.charAt(0).toUpperCase() + status.slice(1)} ({statusCounts[status]})
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {userStats && (
            <Card>
              <CardContent>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Statistics</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Orders:</span>
                    <span className="font-semibold">{userStats.stats.total_transactions}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Spent:</span>
                    <span className="font-semibold">₱{userStats.stats.total_spent.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Avg Order Value:</span>
                    <span className="font-semibold">₱{userStats.stats.average_order_value.toFixed(2)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="space-y-4 max-h-96 overflow-y-auto">
            {filteredOrders.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No Orders Found</h3>
                  <p className="text-gray-600">No orders match your current filters.</p>
                </CardContent>
              </Card>
            ) : (
              filteredOrders.map((transaction) => (
                <Card
                  key={transaction.transaction_id}
                  className={`cursor-pointer transform hover:-translate-y-1 ${
                    selectedOrder?.transaction_id === transaction.transaction_id ? "ring-2 ring-green-500 shadow-lg" : ""
                  }`}
                  onClick={() => handleOrderClick(transaction)}
                >
                  <CardContent>
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-bold text-lg text-gray-900">Order #{transaction.transaction_id}</h3>
                        <p className="text-sm text-gray-600">{formatDate(transaction.transaction_date)}</p>
                      </div>
                      <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium border ${getStatusColor(transaction.status)}`}>
                        {transaction.status}
                      </span>
                    </div>
                    
                    <div className="mb-3">
                      <p className="text-sm text-gray-600 truncate">{transaction.items_summary}</p>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-sm text-gray-600">{transaction.item_count} item{transaction.item_count !== 1 ? 's' : ''}</p>
                        <p className="text-xl font-bold text-gray-900">₱{transaction.total_amount.toFixed(2)}</p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOrderClick(transaction);
                          setActiveView("tracking");
                        }}
                        className="px-3 py-1 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors"
                      >
                        Track
                      </button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>

        <div className="lg:col-span-2">
          {selectedOrder ? (
            <Card>
              <CardContent>
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Order #{selectedOrder.transaction_id}</h2>
                    <p className="text-gray-600">Placed on {formatDate(selectedOrder.transaction_date)}</p>
                    <p className="text-sm text-gray-500">Customer: {selectedOrder.full_name}</p>
                  </div>
                  <span className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium border ${getStatusColor(selectedOrder.status)}`}>
                    {selectedOrder.status}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Details</h3>
                    <div className="space-y-4">
                      <div className="p-4 bg-gray-50 rounded-lg">
                        <h4 className="font-medium text-gray-900 mb-2">Items Summary</h4>
                        <p className="text-sm text-gray-700">{selectedOrder.items_summary}</p>
                      </div>
                      
                      <div className="p-4 bg-gray-50 rounded-lg">
                        <h4 className="font-medium text-gray-900 mb-2">Shipping Information</h4>
                        <p className="text-sm text-gray-700">{selectedOrder.shipping_address}</p>
                      </div>
                      
                      <div className="p-4 bg-gray-50 rounded-lg">
                        <h4 className="font-medium text-gray-900 mb-2">Payment Method</h4>
                        <p className="text-sm text-gray-700">{selectedOrder.payment_method}</p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h3>
                    <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                      <div className="flex justify-between">
                        <span>Items ({selectedOrder.item_count}):</span>
                        <span>₱{selectedOrder.total_amount.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Shipping:</span>
                        <span className="text-green-600">FREE</span>
                      </div>
                      <div className="border-t pt-3">
                        <div className="flex justify-between items-center">
                          <span className="text-lg font-bold">Total:</span>
                          <span className="text-xl font-bold text-green-600">₱{selectedOrder.total_amount.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="text-center py-24">
                <div className="w-20 h-20 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-6">
                  <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Select an Order</h3>
                <p className="text-gray-600">Choose an order from the list to view details.</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    );
  };

  const renderOrderTracking = () => {
    if (!selectedOrder) {
      return (
        <Card>
          <CardContent className="text-center py-24">
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Order Selected</h3>
            <p className="text-gray-600">Go back to order history to select an order to track.</p>
            <button
              onClick={() => setActiveView("history")}
              className="mt-4 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              View Order History
            </button>
          </CardContent>
        </Card>
      );
    }

    return (
      <div className="space-y-8">
        <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
          <CardContent>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-gray-900">Order #{selectedOrder.transaction_id}</h2>
                <p className="text-gray-600">Placed on {formatDate(selectedOrder.transaction_date)}</p>
                <p className="text-sm text-gray-500">Customer: {selectedOrder.full_name}</p>
              </div>
              <span className={`mt-4 md:mt-0 px-6 py-3 rounded-full text-lg font-semibold shadow-sm ${getStatusColor(selectedOrder.status)}`}>
                {selectedOrder.status}
              </span>
            </div>
          </CardContent>
        </Card>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card>
              <CardContent>
                <h2 className="text-xl font-bold text-gray-900 mb-6">Order Items</h2>
                
                {transactionDetails && transactionDetails.orders ? (
                  <div className="space-y-6">
                    {transactionDetails.orders.map((item, index) => (
                      <div key={item.order_id || index} className="flex items-center p-4 bg-gray-50 rounded-xl">
                        <div className="w-20 h-20 rounded-lg bg-gray-200 mr-6 flex items-center justify-center">
                          {item.product_image ? (
                            <img src={item.product_image} alt={item.product_name} className="w-full h-full rounded-lg object-cover" />
                          ) : (
                            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                            </svg>
                          )}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg text-gray-900">{item.product_name}</h3>
                          <p className="text-gray-600">Quantity: {item.quantity}</p>
                          {item.category && <p className="text-sm text-gray-500">Category: {item.category}</p>}
                          {item.brand && <p className="text-sm text-gray-500">Brand: {item.brand}</p>}
                        </div>
                        <div className="text-right">
                          {item.unit_price && (
                            <>
                              <p className="text-lg font-bold text-gray-900">₱{item.unit_price.toFixed(2)}</p>
                              <p className="text-sm text-gray-500">Total: ₱{(item.unit_price * item.quantity).toFixed(2)}</p>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 bg-gray-50 rounded-xl">
                    <p className="text-gray-600">{selectedOrder.items_summary}</p>
                  </div>
                )}
                
                <div className="mt-8 pt-6 border-t border-gray-200">
                  <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-6">
                    <div className="flex justify-between text-xl font-bold text-gray-900">
                      <span>Total</span>
                      <span>₱{selectedOrder.total_amount.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div>
            <Card>
              <CardContent>
                <h2 className="text-xl font-bold text-gray-900 mb-6">Delivery Details</h2>
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-xl">
                  <h3 className="font-semibold text-gray-900 mb-3">Shipping Address</h3>
                  <div className="text-gray-700 space-y-1 text-sm">
                    <p className="font-medium">{selectedOrder.full_name}</p>
                    <p>{selectedOrder.shipping_address}</p>
                  </div>
                </div>
                
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-xl mt-4">
                  <h3 className="font-semibold text-gray-900 mb-3">Payment Method</h3>
                  <p className="text-gray-700 font-medium">{selectedOrder.payment_method}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">
                {activeView === "history" ? "Order History" : "Order Tracking"}
              </h1>
              <p className="text-lg text-gray-600">
                {activeView === "history" ? "Track and manage your orders" : `Tracking order ${selectedOrder?.transaction_id || ""}`}
              </p>
              {user && (
                <p className="text-sm text-green-600 mt-2">
                  Welcome back, <span className="font-semibold">{user.username || user.email}</span>!
                </p>
              )}
            </div>
            <div className="flex gap-4">
              <button
                onClick={() => setActiveView("history")}
                className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                  activeView === "history" ? "bg-green-600 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                Order History
              </button>
              <button
                onClick={() => setActiveView("tracking")}
                className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                  activeView === "tracking" ? "bg-green-600 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
                disabled={!selectedOrder}
              >
                Track Order
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {activeView === "history" ? renderOrderHistory() : renderOrderTracking()}
      </div>
    </div>
  );
};

export default UserOrders;