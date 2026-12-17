import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Save, X, Edit, Trash2 } from 'lucide-react';

const apiURL = "http://localhost/OrderManagementSystem/BackEnd/AdminData/order.php";

const Orders = () => {
    const [orders, setOrders] = useState([]);
    const [orderData, setOrderData] = useState({
        username: "", 
        product_name: "", 
        quantity: ""
    });
    const [editOrder, setEditOrder] = useState(null);
    const [orderSearchTerm, setOrderSearchTerm] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = () => {
        axios.get(apiURL + "?action=read")
            .then(response => setOrders(response.data))
            .catch(error => {
                console.error(error);
                setError("Failed to fetch orders");
            });
    };

    const handleChange = (e) => {
        setOrderData({ ...orderData, [e.target.name]: e.target.value });
    };

    const resetForm = () => {
        setOrderData({ username: "", product_name: "", quantity: "" });
        setEditOrder(null);
        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!orderData.username || !orderData.product_name || !orderData.quantity) {
            setError("Please fill in all fields.");
            return;
        }

        try {
            if (editOrder) {
                const response = await axios.put(apiURL + "?action=update", { 
                    ...orderData, 
                    order_id: editOrder.order_id 
                });

                if (response.data.type === 'success') {
                    setOrders(orders.map(order =>
                        order.order_id === editOrder.order_id
                            ? { ...order, ...orderData }
                            : order
                    ));
                    resetForm();
                } else {
                    setError(response.data.message || "Failed to update order");
                }
            }
        } catch (error) {
            console.error(error);
            setError(error.response?.data?.message || "An error occurred");
        }
    };

    const handleEdit = (order) => {
        setOrderData({
            username: order.username,
            product_name: order.product_name,
            quantity: order.quantity
        });
        setEditOrder(order);
        setError("");
    };

    const handleCancelEdit = () => {
        resetForm();
    };

    const handleDelete = async (orderId, username) => {
        if (!window.confirm(`Are you sure you want to delete the order for "${username}"? This action cannot be undone.`)) return;

        try {
            const response = await axios.delete(apiURL + "?action=delete", { 
                data: { order_id: orderId } 
            });

            if (response.data.type === 'success') {
                setOrders(orders.filter(order => order.order_id !== orderId));
                if (editOrder && editOrder.order_id === orderId) {
                    resetForm();
                }
            } else {
                setError(response.data.message || "Failed to delete order");
            }
        } catch (error) {
            console.error(error);
            setError(error.response?.data?.message || "An error occurred while deleting the order");
        }
    };

    const handleSearchOrders = async (e) => {
        const value = e.target.value;
        setOrderSearchTerm(value);

        try {
            if (value.trim() === '') {
                fetchOrders();
            } else {
                const response = await axios.post(`${apiURL}?action=search`, { query: value });
                setOrders(response.data);
            }
        } catch (error) {
            console.error(error);
            setError("Failed to search orders");
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
    };

    return (
        <div className="space-y-6">
            <div className="bg-gradient-to-r from-green-500 to-teal-500 -m-6 mb-6 px-6 py-6 rounded-t-md">
                <h1 className="text-4xl font-bold text-white text-center">
                    Order Management
                </h1>
                <p className="text-green-100 text-center mt-2">
                    Manage your orders efficiently and effectively
                </p>
            </div>

            {error && (
                <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-md">
                    <div className="flex">
                        <div className="ml-3">
                            <p className="text-sm text-red-700">{error}</p>
                        </div>
                    </div>
                </div>
            )}

            {editOrder && (
                <div className="bg-gray-50 rounded-lg p-6">
                    <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                        Edit Order #{editOrder.order_id}
                    </h2>
                    
                    <form className="space-y-4" onSubmit={handleSubmit}>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-1">
                                <label className="block text-sm font-medium text-gray-700">
                                    Username
                                </label>
                                <input
                                    type="text"
                                    name="username"
                                    value={orderData.username}
                                    onChange={handleChange}
                                    placeholder="Enter username"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent transition duration-200 ease-in-out"
                                    required
                                />
                            </div>
                            
                            <div className="space-y-1">
                                <label className="block text-sm font-medium text-gray-700">
                                    Product Name
                                </label>
                                <input
                                    type="text"
                                    name="product_name"
                                    value={orderData.product_name}
                                    onChange={handleChange}
                                    placeholder="Enter product name"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent transition duration-200 ease-in-out"
                                    required
                                />
                            </div>
                            
                            <div className="space-y-1">
                                <label className="block text-sm font-medium text-gray-700">
                                    Quantity
                                </label>
                                <input
                                    type="number"
                                    name="quantity"
                                    value={orderData.quantity}
                                    onChange={handleChange}
                                    placeholder="Enter quantity"
                                    min="1"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent transition duration-200 ease-in-out"
                                    required
                                />
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3 pt-2">
                            <button
                                type="submit"
                                className="cursor-pointer flex-1 sm:flex-none px-6 py-2 bg-gradient-to-r from-green-500 to-teal-500 text-white font-medium rounded-md shadow hover:from-green-600 hover:to-teal-600 focus:outline-none focus:ring-2 focus:ring-green-400 focus:ring-offset-2 transition duration-200 ease-in-out transform hover:scale-105 flex items-center justify-center"
                            >
                                <Save className="w-4 h-4 mr-2" />
                                Save Changes
                            </button>
                            
                            <button
                                type="button"
                                onClick={handleCancelEdit}
                                className="cursor-pointer flex-1 sm:flex-none px-6 py-2 bg-gray-500 text-white font-medium rounded-md shadow hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 transition duration-200 ease-in-out flex items-center justify-center"
                            >
                                <X className="w-4 h-4 mr-2" />
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <h2 className="text-xl font-semibold text-gray-800">
                        Orders List
                    </h2>
                    <div className="relative max-w-md w-full sm:w-auto">
                        <input
                            type="text"
                            value={orderSearchTerm}
                            onChange={handleSearchOrders}
                            placeholder="Search orders..."
                            className="w-full pl-4 pr-10 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent transition duration-200 ease-in-out"
                        />
                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                            <Search className="w-4 h-4 text-gray-400" />
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg overflow-hidden shadow border border-gray-200">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Order ID
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Username
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Product Name
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Quantity
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Order Date
                                    </th>
                                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {orders.length > 0 ? (
                                    orders.map((order, index) => (
                                        <tr key={order.order_id} className="hover:bg-gray-50 transition duration-200 ease-in-out">
                                            <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                                                #{order.order_id}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                                                {order.username}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                                                {order.product_name}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                    {order.quantity}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                                                {formatDate(order.order_date)}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-center">
                                                <div className="flex items-center justify-center space-x-2">
                                                    <button
                                                        onClick={() => handleEdit(order)}
                                                        className="cursor-pointer inline-flex items-center px-2 py-1 text-xs font-medium text-yellow-700 bg-yellow-100 border border-yellow-300 rounded hover:bg-yellow-200 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 transition duration-200 ease-in-out"
                                                    >
                                                        <Edit className="w-3 h-3 mr-1" />
                                                        Edit
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(order.order_id, order.username)}
                                                        className="cursor-pointer inline-flex items-center px-2 py-1 text-xs font-medium text-red-700 bg-red-100 border border-red-300 rounded hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition duration-200 ease-in-out"
                                                    >
                                                        <Trash2 className="w-3 h-3 mr-1" />
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="6" className="px-4 py-8 text-center">
                                            <div className="text-gray-500">
                                                <div className="text-base font-medium mb-1">
                                                    {orderSearchTerm ? "No orders found" : "No orders available"}
                                                </div>
                                                <div className="text-sm">
                                                    {orderSearchTerm 
                                                        ? "Try adjusting your search terms" 
                                                        : "No orders to display"
                                                    }
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Orders;