import React, { useState, useEffect } from "react";
import axios from 'axios';

const apiURL = "http://localhost/OrderManagementSystem/BackEnd/UserData/usercart.php";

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

const UserCart = () => {
  const [cart, setCart] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updateLoading, setUpdateLoading] = useState({});
  const [dataSource, setDataSource] = useState('localStorage');
  const [hasProceeded, setHasProceeded] = useState(false);

  useEffect(() => {
    try {
      const userData = localStorage.getItem('user');
      if (userData) {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
        console.log('Loaded user data:', parsedUser);
        
        loadCartFromLocalStorage();
        
        fetchCartData(parsedUser.username);
      } else {
        console.log('No user data found in localStorage');
        setError("Please log in to view your cart");
        setLoading(false);
      }
    } catch (error) {
      console.error('Error parsing user data:', error);
      localStorage.removeItem('user');
      setError("Session expired. Please log in again.");
      setLoading(false);
    }
  }, []);

  const loadCartFromLocalStorage = () => {
    try {
      const savedCart = localStorage.getItem('cart');
      if (savedCart) {
        const parsedCart = JSON.parse(savedCart);
        const formattedCart = parsedCart.map((item, index) => ({
          order_id: item.product_id || `temp_${index}`,
          product_id: item.product_id,
          name: item.name,
          quantity: item.quantity,
          price: item.price,
          category: item.category,
          brand: item.brand,
          stock: item.stock,
          product_image: item.image,
          discounts: item.discounts || []
        }));
        
        setCart(formattedCart);
        setDataSource('localStorage');
        console.log('Loaded cart from localStorage:', formattedCart);
      }
    } catch (error) {
      console.error('Error loading cart from localStorage:', error);
      localStorage.removeItem('cart');
    }
  };

  const fetchCartData = async (username) => {
    if (!username) {
      setError("Username is required");
      setLoading(false);
      return;
    }

    if (cart.length === 0) {
      setLoading(true);
    }
    setError("");
    
    try {
      const response = await axios.get(`${apiURL}?action=getCart&username=${username}`);
      console.log('Cart API Response:', response.data);
      
      if (response.data.type === 'success') {
        const apiCart = response.data.cart || [];
        
        if (apiCart.length > 0 && cart.length > 0) {
          console.log('Merging cart data from API and localStorage');
          setCart(apiCart);
          setDataSource('api');
        } else if (apiCart.length > 0) {
          setCart(apiCart);
          setDataSource('api');
        }
        
        console.log('Cart loaded:', apiCart.length || 0, 'items from API');
      } else {
        if (cart.length === 0) {
          setError(response.data.message || 'Failed to load cart');
          console.error('Cart API Error:', response.data.message);
        }
      }
    } catch (err) {
      console.error('Error fetching cart:', err);
      if (cart.length === 0) {
        if (err.response) {
          setError(`Server error: ${err.response.status} - ${err.response.data?.message || 'Unknown error'}`);
        } else if (err.request) {
          setError('Failed to connect to server. Using offline cart data.');
        } else {
          setError('An unexpected error occurred. Using offline cart data.');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const updateCartItem = async (orderId, newQuantity) => {
  if (newQuantity < 1) {
    removeFromCart(orderId);
    return;
  }

  setUpdateLoading(prev => ({ ...prev, [orderId]: true }));
  
  const updatedCart = cart.map(item => 
    item.order_id === orderId 
      ? { ...item, quantity: newQuantity }
      : item
  );
  setCart(updatedCart);
  
  updateLocalStorage(updatedCart);
  
  if (dataSource === 'api') {
    try {
      const response = await axios.post(apiURL, {
        order_id: orderId,
        quantity: newQuantity
      }, {
        params: { action: 'updateCartItem' },
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (response.data.type === 'success') {
        console.log('Cart item updated successfully in API');
      } else {
        console.warn('Failed to update cart item in API:', response.data.message);
      }
    } catch (error) {
      console.error('Error updating cart item in API:', error);
    }
  }
  
  setUpdateLoading(prev => ({ ...prev, [orderId]: false }));
};

  const removeFromCart = async (orderId) => {
  if (!confirm('Are you sure you want to remove this item from your cart?')) {
    return;
  }

  setUpdateLoading(prev => ({ ...prev, [orderId]: true }));
  
  const updatedCart = cart.filter(item => item.order_id !== orderId);
  setCart(updatedCart);
  
  if (updatedCart.length === 0) {
    localStorage.removeItem('cart');
  } else {
    updateLocalStorage(updatedCart);
  }
  
  if (dataSource === 'api') {
    try {
      const response = await axios.post(apiURL, {
        order_id: orderId
      }, {
        params: { action: 'removeFromCart' },
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (response.data.type === 'success') {
        console.log('Item removed from cart successfully in API');
      } else {
        console.warn('Failed to remove item from cart in API:', response.data.message);
      }
    } catch (error) {
      console.error('Error removing cart item from API:', error);
    }
  }
  
  setUpdateLoading(prev => ({ ...prev, [orderId]: false }));
};

    const clearCart = async () => {
      if (!confirm('Are you sure you want to clear your entire cart?')) {
        return;
      }

      setLoading(true);
      
      setCart([]);
      
      localStorage.removeItem('cart');
      
      if (dataSource === 'api' && user) {
        try {
          const response = await axios.post(apiURL, {
            username: user.username
          }, {
            params: { action: 'clearCart' },
            headers: {
              'Content-Type': 'application/json'
            }
          });
          
          if (response.data.type === 'success') {
            console.log('Cart cleared successfully in API');
          } else {
            console.warn('Failed to clear cart in API:', response.data.message);
          }
        } catch (error) {
          console.error('Error clearing cart in API:', error);
        }
      }
      
      setLoading(false);
      
      window.location.href = '/user/products';
  };

  const updateLocalStorage = (updatedCart) => {
    try {
      const localStorageFormat = updatedCart.map(item => ({
        product_id: item.product_id,
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        category: item.category,
        brand: item.brand,
        stock: item.stock,
        image: item.product_image,
        discounts: item.discounts || []
      }));
      
      localStorage.setItem('cart', JSON.stringify(localStorageFormat));
      console.log('Updated localStorage cart');
    } catch (error) {
      console.error('Error updating localStorage cart:', error);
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

  const calculateBestDiscount = (item) => {
    const basePrice = parseFloat(item.price) || 0;
    const quantity = parseInt(item.quantity) || 1;
    
    if (!item.discounts || item.discounts.length === 0) {
      return {
        originalPrice: basePrice,
        discountedPrice: basePrice,
        bestDiscount: null,
        savings: 0
      };
    }

    const eligibleDiscounts = item.discounts.filter(discount => 
      quantity >= parseInt(discount.min_order || 1)
    );

    if (eligibleDiscounts.length === 0) {
      return {
        originalPrice: basePrice,
        discountedPrice: basePrice,
        bestDiscount: null,
        savings: 0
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
      savings: maxSavings
    };
  };

  const proceedToPayments = () => {
  setHasProceeded(true);
  if (cart.length === 0) {
    alert('Your cart is empty. Please add items before proceeding to checkout.');
    return;
  }

  const checkoutData = {
    user: user,
    cart: cart.map(item => {
      const priceInfo = calculateBestDiscount(item);
      return {
        order_id: item.order_id,
        product_id: item.product_id,
        name: item.name,
        quantity: item.quantity,
        original_price: item.price,
        discounted_price: priceInfo.discountedPrice,
        category: item.category,
        brand: item.brand,
        stock: item.stock,
        product_image: item.product_image,
        discounts: item.discounts,
        bestDiscount: priceInfo.bestDiscount,
        savings: priceInfo.savings,
        item_total: priceInfo.discountedPrice * parseInt(item.quantity),
        item_savings: priceInfo.savings * parseInt(item.quantity)
      };
    }),
    summary: {
      total_items: totalItems,
      original_total: cart.reduce((sum, item) => sum + (parseFloat(item.price) * parseInt(item.quantity)), 0),
      discounted_total: totalAmount,
      total_savings: totalSavings,
      discount_percentage: totalSavings > 0 ? ((totalSavings / (totalAmount + totalSavings)) * 100) : 0
    },
    timestamp: new Date().toISOString()
  };

  try {
    setCart([]);
    
    localStorage.removeItem('cart');
    
    localStorage.setItem('checkoutData', JSON.stringify(checkoutData));
    console.log('Checkout data saved to localStorage:', checkoutData);
    
    if (dataSource === 'api' && user) {
      axios.post(apiURL, {
        username: user.username
      }, {
        params: { action: 'clearCart' },
        headers: {
          'Content-Type': 'application/json'
        }
      }).catch(error => {
        console.error('Error clearing API cart:', error);
      });
    }

    window.location.href = '/user/payments';
    
  } catch (error) {
    console.error('Error saving checkout data:', error);
    alert('Failed to proceed to checkout. Please try again.');
  }
};

  const totalItems = cart.reduce((sum, item) => sum + parseInt(item.quantity), 0);
  
  const { totalAmount, totalSavings } = cart.reduce((acc, item) => {
    const priceInfo = calculateBestDiscount(item);
    const itemTotal = priceInfo.discountedPrice * parseInt(item.quantity);
    const itemSavings = priceInfo.savings * parseInt(item.quantity);
    
    return {
      totalAmount: acc.totalAmount + itemTotal,
      totalSavings: acc.totalSavings + itemSavings
    };
  }, { totalAmount: 0, totalSavings: 0 });

  if (loading && cart.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-lg text-gray-600">Loading your cart...</p>
        </div>
      </div>
    );
  }

  if (error && cart.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="max-w-md mx-auto text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-red-600 mb-2">Error Loading Cart</h3>
          <p className="text-sm text-red-600 mb-4">{error}</p>
          <button 
            onClick={() => user && fetchCartData(user.username)}
            className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">Shopping Cart</h1>
              <p className="text-lg text-gray-600">{totalItems} items in your cart</p>
              {user && (
                <p className="text-sm text-green-600 mt-1">Welcome, {user.username}!</p>
              )}
              {error && cart.length > 0 && (
                <p className="text-xs text-orange-600 mt-1">⚠️ Using offline cart data</p>
              )}
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Total Amount</p>
              <p className="text-3xl font-bold text-green-600">
                ₱{totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </p>
              {totalSavings > 0 && (
                <p className="text-sm text-green-600 font-medium">
                  You saved ₱{totalSavings.toLocaleString('en-US', { minimumFractionDigits: 2 })}!
                </p>
              )}
              {cart.length > 0 && (
                <button
                  onClick={clearCart}
                  className="mt-2 text-sm text-red-600 hover:text-red-800 underline"
                >
                  Clear Cart
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {cart.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-1.5-1.5M7 13l1.5 1.5M17 21a2 2 0 100-4 2 2 0 000 4zM9 21a2 2 0 100-4 2 2 0 000 4z" />
              </svg>
            </div>
            <h3 className="text-2xl font-semibold text-gray-900 mb-2">Your cart is empty</h3>
            <p className="text-gray-600 mb-6">Start shopping to add items to your cart.</p>
            <button
              onClick={() => window.history.back()}
              className="bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            <div className="xl:col-span-2 space-y-6">
              <Card>
                <CardContent>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">Cart Items</h2>
                    <span className="bg-green-100 text-green-800 text-sm font-medium px-3 py-1 rounded-full">
                      {totalItems} items
                    </span>
                  </div>
                  
                  <div className="space-y-6">
                    {cart.map((item, index) => {
                      const priceInfo = calculateBestDiscount(item);
                      
                      return (
                        <div key={item.order_id} className={`flex items-center space-x-4 ${index !== cart.length - 1 ? 'pb-6 border-b border-gray-100' : ''}`}>
                          <div className="w-20 h-20 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
                            <img 
                              src={getImagePath(item.product_image)} 
                              alt={item.name}
                              className="h-full w-full object-cover"
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = "https://via.placeholder.com/400x300/9CA3AF/FFFFFF?text=No+Image";
                              }}
                            />
                          </div>
                          
                          <div className="flex-grow">
                            <h3 className="text-lg font-semibold text-gray-900 mb-1">{item.name}</h3>
                            <div className="flex items-center space-x-2">
                              {priceInfo.savings > 0 ? (
                                <div className="flex items-center space-x-2">
                                  <span className="text-gray-500 line-through text-sm">
                                    ₱{parseFloat(item.price).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                  </span>
                                  <span className="text-green-600 font-semibold">
                                    ₱{priceInfo.discountedPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                  </span>
                                </div>
                              ) : (
                                <span className="text-gray-600">
                                  ₱{parseFloat(item.price).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                </span>
                              )}
                            </div>
                            
                            <div className="flex items-center space-x-2 mt-1">
                              <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                                {item.category}
                              </span>
                              {item.brand && (
                                <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                                  {item.brand}
                                </span>
                              )}
                            </div>
                            
                            {priceInfo.bestDiscount && (
                              <div className="mt-1">
                                <span className="text-xs font-medium px-2 py-1 rounded-full text-green-600 bg-green-50">
                                  🎉 {priceInfo.bestDiscount.name} applied
                                </span>
                              </div>
                            )}
                            
                            <div className="mt-2">
                              <span className="text-xs font-medium px-2 py-1 rounded-full text-green-600 bg-green-50">
                                {item.stock} in stock
                              </span>
                            </div>
                          </div>
                          
                          <div className="flex items-center border-2 border-green-200 rounded-xl bg-white shadow-sm">
                            <button 
                              className="w-10 h-10 flex items-center justify-center text-green-600 hover:text-white hover:bg-green-600 rounded-l-xl transition-all duration-200 border-r border-green-200 disabled:opacity-50"
                              onClick={() => updateCartItem(item.order_id, parseInt(item.quantity) - 1)}
                              disabled={updateLoading[item.order_id] || parseInt(item.quantity) <= 1}
                            >
                              <svg className="w-4 h-4 font-bold" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M20 12H4" />
                              </svg>
                            </button>
                            <div className="w-14 h-10 flex items-center justify-center font-bold text-lg text-green-700 bg-green-50">
                              {updateLoading[item.order_id] ? '...' : item.quantity}
                            </div>
                            <button 
                              className="w-10 h-10 flex items-center justify-center text-green-600 hover:text-white hover:bg-green-600 rounded-r-xl transition-all duration-200 border-l border-green-200 disabled:opacity-50"
                              onClick={() => updateCartItem(item.order_id, parseInt(item.quantity) + 1)}
                              disabled={updateLoading[item.order_id] || parseInt(item.quantity) >= parseInt(item.stock)}
                            >
                              <svg className="w-4 h-4 font-bold" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                              </svg>
                            </button>
                          </div>
                          
                          <div className="text-right min-w-[120px]">
                            <p className="text-lg font-bold text-gray-900">
                              ₱{(priceInfo.discountedPrice * parseInt(item.quantity)).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                            </p>
                            {priceInfo.savings > 0 && (
                              <p className="text-xs text-green-600">
                                Save ₱{(priceInfo.savings * parseInt(item.quantity)).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                              </p>
                            )}
                          </div>
                          
                          <button 
                            className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                            onClick={() => removeFromCart(item.order_id)}
                            disabled={updateLoading[item.order_id]}
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card>
                <CardContent>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Order Summary</h2>
                  <div className="space-y-4 mb-6">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Subtotal</span>
                      <span className="font-semibold">₱{(totalAmount + totalSavings).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                    </div>
                    {totalSavings > 0 && (
                      <div className="flex justify-between items-center">
                        <span className="text-green-600">Discounts</span>
                        <span className="font-semibold text-green-600">-₱{totalSavings.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                      </div>
                    )}
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Shipping</span>
                      <span className="font-semibold text-green-600">FREE</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Tax</span>
                      <span className="font-semibold">₱0.00</span>
                    </div>
                    <div className="border-t pt-4">
                      <div className="flex justify-between items-center">
                        <span className="text-xl font-bold text-gray-900">Total</span>
                        <span className="text-2xl font-bold text-green-600">
                          ₱{totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                    </div>
                  </div>

                 <button 
                  className="w-full font-bold py-4 rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 shadow-lg bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white transform hover:scale-105 hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  disabled={totalItems === 0 || hasProceeded}
                  onClick={proceedToPayments}
                >
                  <div className="flex items-center justify-center space-x-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    <span>{hasProceeded ? 'Already Proceeded' : 'Proceed to Payments'}</span>
                  </div>
                </button>
                  
                  <p className="text-center text-sm text-gray-500 mt-4">
                    🔒 Secure checkout process
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserCart;