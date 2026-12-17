import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Save, X, Edit, Trash2, Package, Truck, CheckCircle, Clock } from 'lucide-react';

const apiURL = "http://localhost/OrderManagementSystem/BackEnd/AdminData/transaction.php";

const Tracking = () => {
    const [transactions, setTransactions] = useState([]);
    const [transactionData, setTransactionData] = useState({
        username: "",
        full_name: "",
        shipping_address: "",
        payment_method: "",
        total_amount: "",
        order_id: "",
        status: ""
    });
    const [editTransaction, setEditTransaction] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        fetchTransactions();
    }, []);

    const fetchTransactions = () => {
        axios.get(apiURL + "?action=read")
            .then(response => setTransactions(response.data))
            .catch(error => {
                console.error(error);
                setError("Failed to fetch transactions");
            });
    };

    const handleChange = (e) => {
        setTransactionData({ ...transactionData, [e.target.name]: e.target.value });
    };

    const resetForm = () => {
        setTransactionData({ 
            username: "", 
            full_name: "", 
            shipping_address: "", 
            payment_method: "", 
            total_amount: "", 
            order_id: "",
            status: "" 
        });
        setEditTransaction(null);
        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!transactionData.status) {
            setError("Please select a status.");
            return;
        }

        try {
            const response = await axios.put(apiURL + "?action=update", { 
                ...transactionData, 
                transaction_id: editTransaction.transaction_id 
            });

            if (response.data.type === 'success') {
                setTransactions(transactions.map(transaction =>
                    transaction.transaction_id === editTransaction.transaction_id
                        ? { ...transaction, status: transactionData.status }
                        : transaction
                ));
                resetForm();
            } else {
                setError(response.data.message || "Failed to update transaction");
            }
        } catch (error) {
            console.error(error);
            setError(error.response?.data?.message || "An error occurred");
        }
    };

    const handleEdit = (transaction) => {
        setTransactionData({
            username: transaction.username,
            full_name: transaction.full_name,
            shipping_address: transaction.shipping_address,
            payment_method: transaction.payment_method,
            total_amount: transaction.total_amount,
            order_id: transaction.order_id || "",
            status: transaction.status || ""
        });
        setEditTransaction(transaction);
        setError("");
    };

    const handleCancelEdit = () => {
        resetForm();
    };

    const handleDelete = async (transactionId, fullName) => {
        if (!window.confirm(`Are you sure you want to delete the transaction for "${fullName}"? This action cannot be undone.`)) return;

        try {
            const response = await axios.delete(apiURL + "?action=delete", { 
                data: { transaction_id: transactionId } 
            });

            if (response.data.type === 'success') {
                setTransactions(transactions.filter(transaction => transaction.transaction_id !== transactionId));
                if (editTransaction && editTransaction.transaction_id === transactionId) {
                    resetForm();
                }
            } else {
                setError(response.data.message || "Failed to delete transaction");
            }
        } catch (error) {
            console.error(error);
            setError(error.response?.data?.message || "An error occurred while deleting the transaction");
        }
    };

    const handleSearch = async (e) => {
        const value = e.target.value;
        setSearchTerm(value);

        try {
            if (value.trim() === '') {
                fetchTransactions();
            } else {
                const response = await axios.post(`${apiURL}?action=search`, { query: value });
                setTransactions(response.data);
            }
        } catch (error) {
            console.error(error);
            setError("Failed to search transactions");
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    };

    const getStatusIcon = (status) => {
        switch(status?.toLowerCase()) {
            case 'completed':
                return <CheckCircle className="w-4 h-4" />;
            case 'shipped':
                return <Truck className="w-4 h-4" />;
            case 'processing':
                return <Package className="w-4 h-4" />;
            default:
                return <Clock className="w-4 h-4" />;
        }
    };

    const stats = {
        total: transactions.length,
        completed: transactions.filter(t => t.status === 'completed').length,
        processing: transactions.filter(t => t.status === 'processing').length,
        pending: transactions.filter(t => t.status === 'pending').length
    };

    return (
        <div className="space-y-6">
            <div className="bg-gradient-to-r from-green-500 to-teal-500 -m-6 mb-6 px-6 py-6 rounded-t-md">
                <h1 className="text-4xl font-bold text-white text-center">
                    Transaction Tracking
                </h1>
                <p className="text-green-100 text-center mt-2">
                    Monitor and manage all customer transactions with comprehensive tracking
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-white rounded-lg p-6 shadow border border-gray-200 hover:shadow-lg transition-shadow duration-300">
                    <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                            <Package className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                            <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
                            <p className="text-sm font-medium text-gray-600">Total Transactions</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg p-6 shadow border border-gray-200 hover:shadow-lg transition-shadow duration-300">
                    <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                            <CheckCircle className="w-6 h-6 text-green-600" />
                        </div>
                        <div>
                            <div className="text-2xl font-bold text-gray-900">{stats.completed}</div>
                            <p className="text-sm font-medium text-gray-600">Completed</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg p-6 shadow border border-gray-200 hover:shadow-lg transition-shadow duration-300">
                    <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                            <Package className="w-6 h-6 text-yellow-600" />
                        </div>
                        <div>
                            <div className="text-2xl font-bold text-gray-900">{stats.processing}</div>
                            <p className="text-sm font-medium text-gray-600">Processing</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg p-6 shadow border border-gray-200 hover:shadow-lg transition-shadow duration-300">
                    <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                            <Clock className="w-6 h-6 text-red-600" />
                        </div>
                        <div>
                            <div className="text-2xl font-bold text-gray-900">{stats.pending}</div>
                            <p className="text-sm font-medium text-gray-600">Pending</p>
                        </div>
                    </div>
                </div>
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

            {editTransaction && (
                <div className="bg-gray-50 rounded-lg p-6">
                    <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                        Edit Transaction #{editTransaction.transaction_id}
                    </h2>
                    
                    <form className="space-y-4" onSubmit={handleSubmit}>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            <div className="space-y-1">
                                <label className="block text-sm font-medium text-gray-700">
                                    Username
                                </label>
                                <input
                                    type="text"
                                    name="username"
                                    value={transactionData.username}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-600 cursor-not-allowed"
                                    readOnly
                                />
                            </div>
                            
                            <div className="space-y-1">
                                <label className="block text-sm font-medium text-gray-700">
                                    Full Name
                                </label>
                                <input
                                    type="text"
                                    name="full_name"
                                    value={transactionData.full_name}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-600 cursor-not-allowed"
                                    readOnly
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="block text-sm font-medium text-gray-700">
                                    Order ID
                                </label>
                                <input
                                    type="text"
                                    name="order_id"
                                    value={transactionData.order_id ? `#${transactionData.order_id}` : 'N/A'}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-600 cursor-not-allowed"
                                    readOnly
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="block text-sm font-medium text-gray-700">
                                    Payment Method
                                </label>
                                <input
                                    type="text"
                                    name="payment_method"
                                    value={transactionData.payment_method?.replace('_', ' ').toUpperCase()}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-600 cursor-not-allowed"
                                    readOnly
                                />
                            </div>
                            
                            <div className="space-y-1">
                                <label className="block text-sm font-medium text-gray-700">
                                    Total Amount
                                </label>
                                <input
                                    type="text"
                                    name="total_amount"
                                    value={formatCurrency(transactionData.total_amount)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-600 cursor-not-allowed"
                                    readOnly
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="block text-sm font-medium text-gray-700">
                                    Status <span className="text-red-500">*</span>
                                </label>
                                <select
                                    name="status"
                                    value={transactionData.status}
                                    onChange={handleChange}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent transition duration-200 ease-in-out"
                                    required
                                >
                                    <option value="">Select status</option>
                                    <option value="pending">Pending</option>
                                    <option value="processing">Processing</option>
                                    <option value="completed">Completed</option>
                                    <option value="cancelled">Cancelled</option>
                                    <option value="refunded">Refunded</option>
                                </select>
                            </div>

                            <div className="space-y-1 md:col-span-2 lg:col-span-3">
                                <label className="block text-sm font-medium text-gray-700">
                                    Shipping Address
                                </label>
                                <textarea
                                    name="shipping_address"
                                    value={transactionData.shipping_address}
                                    rows="2"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-600 cursor-not-allowed resize-none"
                                    readOnly
                                />
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3 pt-2">
                            <button
                                type="submit"
                                className="cursor-pointer flex-1 sm:flex-none px-6 py-2 bg-gradient-to-r from-green-500 to-teal-500 text-white font-medium rounded-md shadow hover:from-green-600 hover:to-teal-600 focus:outline-none focus:ring-2 focus:ring-green-400 focus:ring-offset-2 transition duration-200 ease-in-out transform hover:scale-105 flex items-center justify-center"
                            >
                                <Save className="w-4 h-4 mr-2" />
                                Update Status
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
                        Transactions List
                    </h2>
                    <div className="relative max-w-md w-full sm:w-auto">
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={handleSearch}
                            placeholder="Search transactions..."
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
                                        Transaction ID
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Order ID
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Customer
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Amount
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Payment Method
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Date
                                    </th>
                                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {transactions.length > 0 ? (
                                    transactions.map((transaction, index) => (
                                        <tr key={transaction.transaction_id} className="hover:bg-gray-50 transition duration-200 ease-in-out">
                                            <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                                                #{transaction.transaction_id}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                                                {transaction.order_id ? (
                                                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                        #{transaction.order_id}
                                                    </span>
                                                ) : (
                                                    <span className="text-gray-400 text-xs">N/A</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                                                <div>
                                                    <div className="font-medium">{transaction.full_name}</div>
                                                    <div className="text-gray-500">@{transaction.username}</div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                                                <span className="font-semibold text-green-600">
                                                    {formatCurrency(transaction.total_amount)}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                                                <span className="capitalize">
                                                    {transaction.payment_method?.replace('_', ' ')}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                                    transaction.status === 'completed' ? 'bg-green-100 text-green-800' :
                                                    transaction.status === 'processing' ? 'bg-yellow-100 text-yellow-800' :
                                                    transaction.status === 'pending' ? 'bg-gray-100 text-gray-800' :
                                                    transaction.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                                                    transaction.status === 'refunded' ? 'bg-blue-100 text-blue-800' :
                                                    'bg-gray-100 text-gray-800'
                                                }`}>
                                                    {getStatusIcon(transaction.status)}
                                                    <span className="ml-1 capitalize">{transaction.status || 'N/A'}</span>
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                                                {formatDate(transaction.transaction_date)}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-center">
                                                <div className="flex items-center justify-center space-x-2">
                                                    <button
                                                        onClick={() => handleEdit(transaction)}
                                                        className="cursor-pointer inline-flex items-center px-2 py-1 text-xs font-medium text-yellow-700 bg-yellow-100 border border-yellow-300 rounded hover:bg-yellow-200 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 transition duration-200 ease-in-out"
                                                    >
                                                        <Edit className="w-3 h-3 mr-1" />
                                                        Edit Status
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(transaction.transaction_id, transaction.full_name)}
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
                                        <td colSpan="8" className="px-4 py-8 text-center">
                                            <div className="text-gray-500">
                                                <div className="text-base font-medium mb-1">
                                                    {searchTerm ? "No transactions found" : "No transactions available"}
                                                </div>
                                                <div className="text-sm">
                                                    {searchTerm 
                                                        ? "Try adjusting your search terms" 
                                                        : "No transactions to display"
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

export default Tracking;