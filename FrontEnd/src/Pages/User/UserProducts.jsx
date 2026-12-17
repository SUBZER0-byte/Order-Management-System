import React, { useState, useEffect } from "react";
import axios from 'axios';

const apiURL = "http://localhost/OrderManagementSystem/BackEnd/UserData/userproduct.php";

const Card = ({ children, className = "", ...props }) => (
  <div className={`bg-white rounded-xl shadow-sm border border-gray-100 ${className}`} {...props}>
    {children}
  </div>
);

const CardContent = ({ children, className = "", ...props }) => (
  <div className={`p-6 ${className}`} {...props}>
    {children}
  </div>
);

const UserProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [user, setUser] = useState(null);
  const [cartItems, setCartItems] = useState([]);
  const [allDiscounts, setAllDiscounts] = useState([]);

  useEffect(() => {
    try {
      const userData = localStorage.getItem('user');
      if (userData) {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
        console.log('Loaded user data:', parsedUser);
      } else {
        console.log('No user data found in localStorage');
      }
    } catch (error) {
      console.error('Error parsing user data:', error);
      localStorage.removeItem('user');
    }

    try {
      const savedCart = localStorage.getItem('cart');
      if (savedCart) {
        const parsedCart = JSON.parse(savedCart);
        setCartItems(parsedCart);
        console.log('Loaded cart data:', parsedCart);
      }
    } catch (error) {
      console.error('Error parsing cart data:', error);
      localStorage.removeItem('cart');
    }

    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    setError("");
    
    try {
      const response = await axios.get(`${apiURL}?action=getProductsWithDiscounts`);
      console.log('API Response:', response.data);
      
      if (response.data.type === 'success') {
        setProducts(response.data.products || []);
        setAllDiscounts(response.data.all_discounts || []);
        console.log('Products loaded:', response.data.products?.length || 0);
        console.log('Discounts loaded:', response.data.all_discounts?.length || 0);
      } else {
        setError(response.data.message || 'Failed to load products');
        console.error('API Error:', response.data.message);
      }
    } catch (err) {
      console.error('Error fetching products:', err);
      if (err.response) {
        setError(`Server error: ${err.response.status} - ${err.response.data?.message || 'Unknown error'}`);
      } else if (err.request) {
        setError('Failed to connect to server. Please check if the backend is running.');
      } else {
        setError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (product) => {
    if (!user) {
      alert("Please log in to add items to cart");
      return;
    }

    const existingCartItem = cartItems.find(item => item.product_id === product.product_id);
    if (existingCartItem) {
      alert(`"${product.name}" is already in your cart! You can update the quantity from your cart page.`);
      return;
    }

    const newCartItem = {
      product_id: product.product_id,
      name: product.name,
      quantity: 1,
      price: parseFloat(product.price),
      category: product.category,
      brand: product.brand,
      stock: parseInt(product.stock),
      image: product.product_image,
      discounts: product.discounts || []
    };

    const updatedCart = [...cartItems, newCartItem];
    setCartItems(updatedCart);
    
    try {
      localStorage.setItem('cart', JSON.stringify(updatedCart));
      console.log('Cart updated:', updatedCart);
    } catch (error) {
      console.error('Error saving cart to localStorage:', error);
    }
    
    alert(`"${product.name}" has been successfully added to your cart!`);
  };

  const removeFromCart = (productId) => {
    const updatedCart = cartItems.filter(item => item.product_id !== productId);
    setCartItems(updatedCart);
    
    try {
      localStorage.setItem('cart', JSON.stringify(updatedCart));
      console.log('Item removed from cart');
    } catch (error) {
      console.error('Error updating cart in localStorage:', error);
    }
  };

  const getImagePath = (imagePath) => {
    if (!imagePath) {
      return "https://via.placeholder.com/400x300/9CA3AF/FFFFFF?text=No+Image";
    }
    
    if (imagePath.startsWith('http')) {
      return imagePath;
    }
    
    const baseURL = 'http://localhost/OrderManagementSystem/BackEnd/';
    return `${baseURL}${imagePath.replace(/^\/+/, '')}`;
  };

  const formatStock = (stock) => {
    const stockNum = parseInt(stock) || 0;
    if (stockNum <= 0) return { text: 'Out of stock', color: 'text-red-500' };
    if (stockNum <= 10) return { text: `Only ${stockNum} left`, color: 'text-red-500' };
    if (stockNum <= 20) return { text: `${stockNum} available`, color: 'text-orange-500' };
    return { text: `${stockNum} in stock`, color: 'text-green-500' };
  };

  const isProductInCart = (productId) => {
    return cartItems.some(item => item.product_id === productId);
  };

  const calculateBestDiscount = (product, quantity = 1) => {
    const basePrice = parseFloat(product.price) || 0;
    
    if (!product.discounts || product.discounts.length === 0) {
      return {
        originalPrice: basePrice,
        discountedPrice: basePrice,
        bestDiscount: null,
        savings: 0,
        eligibleDiscounts: []
      };
    }

    const eligibleDiscounts = product.discounts.filter(discount => 
      quantity >= parseInt(discount.min_order || 1)
    );

    if (eligibleDiscounts.length === 0) {
      return {
        originalPrice: basePrice,
        discountedPrice: basePrice,
        bestDiscount: null,
        savings: 0,
        eligibleDiscounts: product.discounts
      };
    }

    let bestDiscount = null;
    let maxSavings = 0;
    let bestDiscountedPrice = basePrice;

    eligibleDiscounts.forEach(discount => {
      let discountedPrice;
      let savings;

      if (discount.discount_type === 'percentage') {
        const discountAmount = (basePrice * parseFloat(discount.value)) / 100;
        discountedPrice = basePrice - discountAmount;
        savings = discountAmount;
      } else if (discount.discount_type === 'fixed') {
        const discountAmount = parseFloat(discount.value) || 0;
        discountedPrice = Math.max(0, basePrice - discountAmount);
        savings = basePrice - discountedPrice;
      }

      if (savings > maxSavings) {
        maxSavings = savings;
        bestDiscountedPrice = discountedPrice;
        bestDiscount = discount;
      }
    });

    return {
      originalPrice: basePrice,
      discountedPrice: bestDiscountedPrice,
      bestDiscount: bestDiscount,
      savings: maxSavings,
      eligibleDiscounts: eligibleDiscounts
    };
  };

  const getAllDiscountRules = () => {
    const uniqueDiscounts = [];
    const seenDiscounts = new Set();

    allDiscounts.forEach(discount => {
      const discountKey = `${discount.id}-${discount.name}`;
      if (!seenDiscounts.has(discountKey)) {
        seenDiscounts.add(discountKey);
        uniqueDiscounts.push(discount);
      }
    });

    return uniqueDiscounts.sort((a, b) => parseInt(a.min_order || 1) - parseInt(b.min_order || 1));
  };

  const getCartTotal = () => {
    return cartItems.reduce((total, item) => {
      const product = products.find(p => p.product_id === item.product_id);
      if (product) {
        const priceInfo = calculateBestDiscount(product, item.quantity);
        return total + (priceInfo.discountedPrice * item.quantity);
      }
      return total + (item.price * item.quantity);
    }, 0);
  };

  const getCartSavings = () => {
    return cartItems.reduce((total, item) => {
      const product = products.find(p => p.product_id === item.product_id);
      if (product) {
        const priceInfo = calculateBestDiscount(product, item.quantity);
        return total + (priceInfo.savings * item.quantity);
      }
      return total;
    }, 0);
  };

  const getCartItemCount = () => {
    return cartItems.reduce((sum, item) => sum + item.quantity, 0);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-lg text-gray-600">Loading products...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="max-w-md mx-auto text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-red-600 mb-2">Error Loading Products</h3>
          <p className="text-sm text-red-600 mb-4">{error}</p>
          <button 
            onClick={fetchProducts}
            className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const uniqueDiscountRules = getAllDiscountRules();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Our Products</h1>
            <p className="text-lg text-gray-600">Discover our premium collection of tech accessories</p>
            {user && (
              <p className="text-sm text-green-600 mt-2">
                Welcome back, <span className="font-semibold">{user.username || user.email}</span>!
              </p>
            )}
            {!user && (
              <p className="text-sm text-orange-600 mt-2">
                Please log in to add items to your cart
              </p>
            )}
            
            {uniqueDiscountRules.length > 0 && (
              <div className="mt-6 max-w-4xl mx-auto">
                <h3 className="text-lg font-semibold text-gray-800 mb-3">🎉 Active Discounts</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {uniqueDiscountRules.map((rule) => (
                    <div key={rule.id} className="bg-gradient-to-r from-green-500 to-green-600 text-white p-4 rounded-lg shadow-md">
                      <h4 className="font-bold text-sm">{rule.name}</h4>
                      <p className="text-xs opacity-90">
                        {rule.discount_type === 'percentage' 
                          ? `${rule.value}% OFF` 
                          : `₱${parseFloat(rule.value).toFixed(2)} OFF`}
                      </p>
                      <p className="text-xs opacity-75">
                        Min. {rule.min_order} items • {rule.applies_to === 'all' ? 'All Products' : rule.applies_to}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {products.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-2 10H6L4 7m5-3v2a2 2 0 11-4 0V4a2 2 0 012-2h1m0 0h8a2 2 0 012 2v2a2 2 0 11-4 0V4" />
              </svg>
            </div>
            <h3 className="text-2xl font-semibold text-gray-900 mb-2">No products available</h3>
            <p className="text-gray-600">Check back later for new products.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {products.map((product) => {
              const stockInfo = formatStock(product.stock);
              const inCart = isProductInCart(product.product_id);
              const priceInfo = calculateBestDiscount(product, 1);
              
              return (
                <Card key={product.product_id} className="group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col h-full">
                  <div className="aspect-w-4 aspect-h-3 relative overflow-hidden">
                    <img 
                      src={getImagePath(product.product_image)} 
                      alt={product.name}
                      className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "https://via.placeholder.com/400x300/9CA3AF/FFFFFF?text=No+Image";
                      }}
                    />
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-300"></div>
                    {inCart && (
                      <div className="absolute top-2 right-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                        In Cart
                      </div>
                    )}
                    {priceInfo.savings > 0 && (
                      <div className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                        SAVE ₱{priceInfo.savings.toFixed(2)}
                      </div>
                    )}
                  </div>
                  
                  <CardContent className="p-6 flex flex-col flex-grow">
                    <div className="flex flex-col h-full">
                      <div className="mb-2">
                        <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                          {product.category}
                        </span>
                        {product.brand && (
                          <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-full ml-2">
                            {product.brand}
                          </span>
                        )}
                      </div>
                      
                      <h3 className="font-semibold text-xl text-gray-900 group-hover:text-green-600 transition-colors duration-200 mb-2">
                        {product.name}
                      </h3>
                      
                      {product.description && (
                        <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                          {product.description.length > 100 
                            ? product.description.substring(0, 100) + "..." 
                            : product.description}
                        </p>
                      )}
                      
                      {product.discounts && product.discounts.length > 0 && (
                        <div className="mb-3 p-2 bg-green-50 rounded-lg border border-green-200">
                          <p className="text-xs text-green-700 font-medium">
                            🎉 Available Discounts:
                          </p>
                          {product.discounts.map((discount, index) => (
                            <div key={index} className="text-xs text-green-600">
                              • {discount.name}: {discount.discount_type === 'percentage' ? `${discount.value}%` : `₱${parseFloat(discount.value).toFixed(2)}`} off
                              <span className="text-gray-500"> (min. {discount.min_order} items)</span>
                            </div>
                          ))}
                          {priceInfo.bestDiscount && (
                            <p className="text-xs text-green-800 font-semibold mt-1">
                              ✓ Currently applying: {priceInfo.bestDiscount.name}
                            </p>
                          )}
                        </div>
                      )}
                      
                      <div className="flex flex-col space-y-2 mb-4">
                        <div className="flex items-center justify-between">
                          {priceInfo.savings > 0 ? (
                            <div className="flex flex-col">
                              <span className="text-sm text-gray-500 line-through">
                                ₱{parseFloat(product.price).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                              </span>
                              <span className="text-2xl font-bold text-green-600">
                                ₱{priceInfo.discountedPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                              </span>
                            </div>
                          ) : (
                            <span className="text-2xl font-bold text-gray-900">
                              ₱{parseFloat(product.price).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                            </span>
                          )}
                        </div>
                        <div className="flex justify-end">
                          <span className={`text-sm font-medium ${stockInfo.color} bg-gray-50 px-3 py-1 rounded-full`}>
                            {stockInfo.text}
                          </span>
                        </div>
                      </div>
                      
                      <div className="mt-auto">
                        <button
                          className={`w-full font-semibold py-3 px-4 rounded-lg transition-all duration-200 transform focus:outline-none focus:ring-2 focus:ring-offset-2 shadow-md hover:shadow-lg disabled:cursor-not-allowed disabled:transform-none ${
                            inCart 
                              ? 'bg-gradient-to-r from-gray-400 to-gray-500 text-white cursor-not-allowed' 
                              : parseInt(product.stock) === 0 || !user
                                ? 'bg-gradient-to-r from-gray-400 to-gray-500 text-white cursor-not-allowed'
                                : 'bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white hover:scale-105 focus:ring-green-500'
                          }`}
                          onClick={() => addToCart(product)}
                          disabled={parseInt(product.stock) === 0 || !user || inCart}
                        >
                          {parseInt(product.stock) === 0 
                            ? 'Out of Stock' 
                            : inCart 
                              ? 'Already in Cart' 
                              : !user
                                ? 'Login to Add to Cart'
                                : 'Add to Cart'}
                        </button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
      
      {cartItems.length > 0 && (
        <div className="fixed bottom-6 right-6 z-50">
          <div className="bg-white rounded-xl shadow-2xl border border-gray-200 p-6 min-w-[320px]">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-1.5-1.5M7 13l1.5 1.5M17 21a2 2 0 100-4 2 2 0 000 4zM9 21a2 2 0 100-4 2 2 0 000 4z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Cart Summary</h3>
                <p className="text-gray-600">
                  {getCartItemCount()} items
                </p>
              </div>
            </div>
            
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal:</span>
                <span className="font-medium">₱{getCartTotal().toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
              </div>
              {getCartSavings() > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>You Save:</span>
                  <span className="font-bold">₱{getCartSavings().toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                </div>
              )}
              <div className="pt-2 border-t border-gray-200">
                <div className="flex justify-between font-semibold">
                  <span>Total:</span>
                  <span>₱{getCartTotal().toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserProducts;