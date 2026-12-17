import React, { useState, useEffect } from 'react';
import { Search, Edit, Trash2, Save, X } from 'lucide-react';

const apiURL = "http://localhost/OrderManagementSystem/BackEnd/AdminData/product.php";

const Products = () => {
    const [products, setProducts] = useState([]);
    const [productData, setProductData] = useState({
        category: "", brand: "", name: "", description: "", price: "", stock: "", product_image: null
    });
    const [editProduct, setEditProduct] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [categories, setCategories] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchProducts();
        fetchCategories();
    }, []);

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${apiURL}?action=read`);
            const data = await response.json();
            
            if (Array.isArray(data)) {
                setProducts(data);
                setError("");
            } else {
                setError("Failed to fetch products");
            }
        } catch (error) {
            console.error("Error fetching products:", error);
            setError("Failed to fetch products. Please check your connection.");
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = () => {
        const categoryList = ["Electronics", "Clothing", "Furniture", "Toys", "Books"];
        setCategories(categoryList);
    };

    const handleChange = (e) => {
        setProductData({ ...productData, [e.target.name]: e.target.value });
    };

    const resetForm = () => {
        setProductData({
            category: "", brand: "", name: "", description: "", price: "", stock: "", product_image: null
        });
        setEditProduct(null);
        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        if (!productData.category || !productData.brand || !productData.name || !productData.description || !productData.price || !productData.stock) {
            setError("Please fill in all fields.");
            setLoading(false);
            return;
        }

        try {
            const action = editProduct ? 'update' : 'insert';
            const formData = new FormData();

            Object.entries(productData).forEach(([key, value]) => {
                if (value !== null && value !== undefined) {
                    formData.append(key, value);
                }
            });

            if (e.target.product_image.files[0]) {
                formData.append('product_image', e.target.product_image.files[0]);
            }

            if (editProduct) {
                formData.append('product_id', editProduct.product_id);
                formData.append('existing_image', editProduct.product_image || '');
            }

            const response = await fetch(`${apiURL}?action=${action}`, {
                method: 'POST',
                body: formData
            });

            const result = await response.json();

            if (result.type === "success") {
                await fetchProducts();
                resetForm();
            } else {
                setError(result.message || `Failed to ${editProduct ? 'update' : 'create'} product`);
            }
        } catch (error) {
            console.error("Error submitting product:", error);
            setError("An error occurred while processing your request");
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (product) => {
        setProductData({
            category: product.category,
            brand: product.brand,
            name: product.name,
            description: product.description,
            price: product.price,
            stock: product.stock,
            product_image: null
        });
        setEditProduct(product);
        setError("");
    };

    const handleCancelEdit = () => {
        resetForm();
    };

    const handleDelete = async (productId, productName) => {
        if (!window.confirm(`Are you sure you want to delete product "${productName}"? This action cannot be undone.`)) return;

        setLoading(true);
        try {
            const response = await fetch(`${apiURL}?action=delete`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ product_id: productId }),
            });

            const result = await response.json();

            if (result.type === "success") {
                setProducts(products.filter(product => product.product_id !== productId));
                if (editProduct && editProduct.product_id === productId) {
                    resetForm();
                }
            } else {
                setError(result.message || "Failed to delete product");
            }
        } catch (error) {
            console.error("Error deleting product:", error);
            setError("An error occurred while deleting the product");
        } finally {
            setLoading(false);
        }
    };

    const handleSearchChange = async (e) => {
        const value = e.target.value;
        setSearchTerm(value);

        try {
            if (value.trim() === '') {
                await fetchProducts();
            } else {
                setLoading(true);
                const response = await fetch(`${apiURL}?action=search&query=${value}`);
                const data = await response.json();
                
                if (Array.isArray(data)) {
                    setProducts(data);
                    setError("");
                } else {
                    setError("Failed to search products");
                }
            }
        } catch (error) {
            console.error("Error searching products:", error);
            setError("Failed to search products");
        } finally {
            setLoading(false);
        }
    };

    return (
                <div className="space-y-6">
                    <div className="bg-gradient-to-r from-green-500 to-teal-500 -m-6 mb-6 px-6 py-6 rounded-t-md">
                        <h1 className="text-4xl font-bold text-white text-center">
                            Product Management
                        </h1>
                        <p className="text-green-100 text-center mt-2">
                            Manage your products efficiently and effectively
                        </p>
                    </div>

                    <div className="p-8">
                        {error && (
                            <div className="mb-6 bg-red-50 border-l-4 border-red-400 p-4 rounded-md">
                                <div className="flex">
                                    <div className="ml-3">
                                        <p className="text-sm text-red-700">{error}</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="mb-10">
                            <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center">
                                {editProduct ? "Edit Product" : "Create New Product"}
                            </h2>
                            
                            <form className="space-y-6" onSubmit={handleSubmit} encType="multipart/form-data">
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    <div className="space-y-2">
                                        <label className="block text-sm font-medium text-gray-700">
                                            Category
                                        </label>
                                        <select
                                            name="category"
                                            value={productData.category}
                                            onChange={handleChange}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition duration-200 ease-in-out"
                                            required
                                        >
                                            <option value="">Select Category</option>
                                            {categories.map((category, index) => (
                                                <option key={index} value={category}>{category}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="block text-sm font-medium text-gray-700">
                                            Brand
                                        </label>
                                        <input
                                            type="text"
                                            name="brand"
                                            value={productData.brand}
                                            onChange={handleChange}
                                            placeholder="Enter brand"
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition duration-200 ease-in-out"
                                            required
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="block text-sm font-medium text-gray-700">
                                            Product Name
                                        </label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={productData.name}
                                            onChange={handleChange}
                                            placeholder="Enter product name"
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition duration-200 ease-in-out"
                                            required
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="block text-sm font-medium text-gray-700">
                                            Price
                                        </label>
                                        <input
                                            type="number"
                                            name="price"
                                            value={productData.price}
                                            onChange={handleChange}
                                            placeholder="Enter price"
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition duration-200 ease-in-out"
                                            required
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="block text-sm font-medium text-gray-700">
                                            Stock
                                        </label>
                                        <input
                                            type="number"
                                            name="stock"
                                            value={productData.stock}
                                            onChange={handleChange}
                                            placeholder="Enter stock quantity"
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition duration-200 ease-in-out"
                                            required
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="block text-sm font-medium text-gray-700">
                                            Product Image
                                        </label>
                                        <input 
                                            type="file" 
                                            name="product_image"
                                            onChange={(e) => setProductData({ ...productData, product_image: e.target.files[0] })}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition duration-200 ease-in-out" 
                                            accept="image/*" 
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-gray-700">
                                        Description
                                    </label>
                                    <textarea
                                        name="description"
                                        value={productData.description}
                                        onChange={handleChange}
                                        placeholder="Enter product description"
                                        rows="4"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition duration-200 ease-in-out"
                                        required
                                    />
                                </div>

                                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                                    <button
                                        type="submit"
                                        className="cursor-pointer flex-1 sm:flex-none px-8 py-3 bg-gradient-to-r from-green-500 to-teal-500 text-white font-medium rounded-lg shadow-lg hover:from-green-600 hover:to-teal-600 focus:outline-none focus:ring-2 focus:ring-green-400 focus:ring-offset-2 transition duration-200 ease-in-out transform hover:scale-105 flex items-center justify-center"
                                        disabled={loading}
                                    >
                                        {editProduct ? (
                                            <>
                                                <Save className="w-5 h-5 mr-2" />
                                                Save Changes
                                            </>
                                        ) : (
                                            "Create Product"
                                        )}
                                    </button>
                                    
                                    {editProduct && (
                                        <button
                                            type="button"
                                            onClick={handleCancelEdit}
                                            className="cursor-pointer flex-1 sm:flex-none px-8 py-3 bg-gray-500 text-white font-medium rounded-lg shadow-lg hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 transition duration-200 ease-in-out flex items-center justify-center"
                                        >
                                            <X className="w-5 h-5 mr-2" />
                                            Cancel
                                        </button>
                                    )}
                                </div>
                            </form>
                        </div>

                        <div className="mb-8">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                <h2 className="text-2xl font-semibold text-gray-800">
                                    Products List
                                </h2>
                                <div className="relative max-w-md w-full sm:w-auto">
                                    <input
                                        type="text"
                                        value={searchTerm}
                                        onChange={handleSearchChange}
                                        placeholder="Search products..."
                                        className="w-full pl-4 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition duration-200 ease-in-out"
                                    />
                                    <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                                        <Search className="w-5 h-5 text-gray-400" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-gray-50 rounded-xl overflow-hidden shadow-inner">
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gradient-to-r from-green-50 to-teal-50">
                                        <tr>
                                            <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                                                Category
                                            </th>
                                            <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                                                Brand
                                            </th>
                                            <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                                                Product Name
                                            </th>
                                            <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                                                Price
                                            </th>
                                            <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                                                Stock
                                            </th>
                                            <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                                                Image
                                            </th>
                                            <th className="px-6 py-4 text-center text-xs font-medium text-gray-700 uppercase tracking-wider">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {products.length > 0 ? (
                                            products.map((product) => (
                                                <tr key={product.product_id} className="hover:bg-green-50 transition duration-200 ease-in-out">
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                                        {product.category}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                                        {product.brand}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                        {product.name}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                                        ₱{product.price}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                                        {product.stock}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        {product.product_image && (
                                                            <img
                                                                src={`http://localhost/OrderManagementSystem/BackEnd/${product.product_image}`}
                                                                alt={product.name}
                                                                className="w-16 h-16 object-cover rounded-lg shadow-md"
                                                                onError={(e) => {
                                                                    e.target.onerror = null; 
                                                                    e.target.src = 'https://via.placeholder.com/100';
                                                                }}
                                                            />
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-center">
                                                        <div className="flex items-center justify-center space-x-3">
                                                            <button
                                                                onClick={() => handleEdit(product)}
                                                                className="cursor-pointer inline-flex items-center px-3 py-2 text-sm font-medium text-yellow-700 bg-yellow-100 border border-yellow-300 rounded-md hover:bg-yellow-200 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 transition duration-200 ease-in-out"
                                                            >
                                                                <Edit className="w-4 h-4 mr-1" />
                                                                Edit
                                                            </button>
                                                            <button
                                                                onClick={() => handleDelete(product.product_id, product.name)}
                                                                className="cursor-pointer inline-flex items-center px-3 py-2 text-sm font-medium text-red-700 bg-red-100 border border-red-300 rounded-md hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition duration-200 ease-in-out"
                                                            >
                                                                <Trash2 className="w-4 h-4 mr-1" />
                                                                Delete
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="7" className="px-6 py-12 text-center">
                                                    <div className="text-gray-500">
                                                        <div className="text-lg font-medium mb-2">
                                                            {searchTerm ? "No products found" : "No products available"}
                                                        </div>
                                                        <div className="text-sm">
                                                            {searchTerm 
                                                                ? "Try adjusting your search terms" 
                                                                : "Create your first product using the form above"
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

export default Products;