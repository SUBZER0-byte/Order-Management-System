import React, { useState, useEffect } from "react";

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

const Payments = () => {
  const [checkoutInfo, setCheckoutInfo] = useState({
    name: "",
    address: "",
    payment: "credit",
  });
  
  const [checkoutData, setCheckoutData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  const apiURL = "http://localhost/OrderManagementSystem/BackEnd/UserData/userpayment.php";

  useEffect(() => {
    const loadCheckoutData = () => {
      try {
        console.log('Loading checkout data from localStorage...');
        
        const savedCheckoutData = localStorage.getItem('checkoutData');
        
        if (savedCheckoutData) {
          const parsedData = JSON.parse(savedCheckoutData);
          console.log('Successfully loaded checkout data:', parsedData);
          
          if (parsedData.user && parsedData.cart && parsedData.summary) {
            setCheckoutData(parsedData);
            
            if (parsedData.user.username) {
              setCheckoutInfo(prev => ({
                ...prev,
                name: parsedData.user.username
              }));
            }
          } else {
            console.warn('Invalid checkout data structure:', parsedData);
            setError("Invalid checkout data structure. Please go back to your cart and try again.");
          }
        } else {
          console.warn('No checkout data found in localStorage');
          
          const savedCart = localStorage.getItem('cart');
          const savedUser = localStorage.getItem('user');
          
          if (savedCart && savedUser) {
            console.log('Found cart and user data, redirecting back to cart...');
            setError("Please proceed from your cart to access checkout.");
          } else {
            setError("No checkout data found. Please add items to your cart first.");
          }
        }
      } catch (error) {
        console.error('Error loading checkout data:', error);
        setError("Failed to load checkout data. Please try again from your cart.");
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(loadCheckoutData, 100);
    
    return () => clearTimeout(timer);
  }, []);

  const refreshCheckoutData = () => {
    setLoading(true);
    setError("");
    
    try {
      const savedCheckoutData = localStorage.getItem('checkoutData');
      if (savedCheckoutData) {
        const parsedData = JSON.parse(savedCheckoutData);
        setCheckoutData(parsedData);
        console.log('Refreshed checkout data successfully');
      } else {
        setError("No checkout data available to refresh.");
      }
    } catch (error) {
      console.error('Error refreshing checkout data:', error);
      setError("Failed to refresh checkout data.");
    } finally {
      setLoading(false);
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

  const handlePlaceOrder = async () => {
    if (!checkoutInfo.name.trim()) {
      alert('Please enter your full name.');
      return;
    }
    
    if (!checkoutInfo.address.trim()) {
      alert('Please enter your shipping address.');
      return;
    }

    if (!checkoutData) {
      alert('Checkout data is not available. Please go back to your cart.');
      return;
    }

    setIsPlacingOrder(true);

    const orderData = {
      user: checkoutData.user,
      cart: checkoutData.cart,
      checkout_info: checkoutInfo,
      summary: checkoutData.summary,
      order_date: new Date().toISOString(),
      order_status: 'pending'
    };

    try {
      console.log('Placing order with data:', orderData);

      const response = await fetch(`${apiURL}?action=placeOrder`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData)
      });

      const result = await response.json();
      console.log('Order placement response:', result);

      if (result.type === 'success') {
        localStorage.setItem('lastTransactionId', result.data.primary_transaction_id);
        
        alert(`Order placed successfully!\n\nTransaction ID: ${result.data.primary_transaction_id}\nTotal Amount: ₱${result.data.total_amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}\nStatus: ${result.data.status}\nItems: ${result.data.items_count}`);
        
        localStorage.removeItem('checkoutData');
        localStorage.removeItem('cart');
        localStorage.removeItem('cartTotal');
        localStorage.removeItem('cartCount');
        localStorage.removeItem('appliedDiscounts');
        localStorage.removeItem('cartSummary');
        
        setCheckoutData(null);
        setCheckoutInfo({
          name: "",
          address: "",
          payment: "credit",
        });
        
        setTimeout(() => {
          if (window.caches) {
            caches.keys().then(names => {
              names.forEach(name => {
                caches.delete(name);
              });
            });
          }
          
          window.location.href = '/user/products';
        }, 1500);
        
      } else {
        alert('Failed to place order: ' + (result.message || 'Unknown error occurred'));
        console.error('Order placement failed:', result);
      }

    } catch (error) {
      console.error('Error placing order:', error);
      
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        alert('Failed to connect to the server. Please check your internet connection and try again.');
      } else {
        alert('Failed to place order. Please try again.');
      }
    } finally {
      setIsPlacingOrder(false);
    }
  };

    const goBackToCart = () => {
      try {
        console.log('Restoring cart data from checkout...');
        
        const savedCheckoutData = localStorage.getItem('checkoutData');
        if (savedCheckoutData) {
          const parsedData = JSON.parse(savedCheckoutData);
          
          if (parsedData.cart && parsedData.cart.length > 0) {
            const cartData = parsedData.cart.map(item => ({
              product_id: item.product_id,
              name: item.name,
              quantity: item.quantity,
              price: item.original_price,
              category: item.category,
              brand: item.brand,
              stock: item.stock,
              image: item.product_image,
              discounts: item.discounts || []
            }));
            
            localStorage.setItem('cart', JSON.stringify(cartData));
            console.log('Cart data restored successfully');
          }
        }
        
        localStorage.removeItem('checkoutData');
        console.log('Checkout data cleared successfully');
      } catch (error) {
        console.error('Error restoring cart data:', error);
      }
      
      if (window.history.length > 1) {
        window.location.href = '/user/cart';
      } else {
        window.location.href = '/user/cart';
      }
    };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-lg text-gray-600">Loading checkout data...</p>
          <p className="text-sm text-gray-500 mt-2">Please wait while we prepare your order</p>
        </div>
      </div>
    );
  }

  if (error || (!checkoutData && !loading)) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="max-w-md mx-auto text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-red-600 mb-2">Checkout Error</h3>
          <p className="text-sm text-red-600 mb-4">{error || "No checkout data available"}</p>
          <div className="space-y-2">
            <button 
              onClick={goBackToCart}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
            >
              Go Back to Cart
            </button>
            <button 
              onClick={refreshCheckoutData}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const { user, cart, summary } = checkoutData;

  if (!cart || cart.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="max-w-md mx-auto text-center">
          <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-yellow-600 mb-2">Empty Cart</h3>
          <p className="text-sm text-yellow-600 mb-4">Your cart appears to be empty. Please add items before checkout.</p>
          <button 
            onClick={goBackToCart}
            className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
          >
            Go to Cart
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div>
              <button 
                onClick={goBackToCart}
                className="flex items-center text-green-600 hover:text-green-700 mb-4 transition-colors"
                disabled={isPlacingOrder}
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                </svg>
                Back to Cart
              </button>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">Checkout</h1>
              <p className="text-lg text-gray-600">
                Complete your order for {summary?.total_items || cart.length} items
              </p>
              {user && (
                <p className="text-sm text-green-600 mt-1">Welcome, {user.username}!</p>
              )}
              <p className="text-xs text-gray-500 mt-1">
                Order loaded from cart at {new Date(checkoutData.timestamp).toLocaleString()}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Total Amount</p>
              {summary && summary.total_savings > 0 ? (
                <div>
                  <p className="text-lg text-gray-400 line-through">
                    ₱{summary.original_total.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </p>
                  <p className="text-3xl font-bold text-green-600">
                    ₱{summary.discounted_total.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </p>
                  <p className="text-sm text-green-600 font-semibold">
                    You save ₱{summary.total_savings.toLocaleString('en-US', { minimumFractionDigits: 2 })}!
                  </p>
                </div>
              ) : (
                <p className="text-3xl font-bold text-green-600">
                  ₱{(summary?.discounted_total || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          <Card>
            <CardContent>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Order Summary</h2>

              {summary && summary.total_savings > 0 && (
                <div className="mb-6 p-4 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-green-800">Discounts Applied!</h3>
                      <p className="text-green-700">
                        You're saving ₱{summary.total_savings.toLocaleString('en-US', { minimumFractionDigits: 2 })} on this order
                        <span className="ml-2 font-medium">
                          ({summary.discount_percentage.toFixed(1)}% off)
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              )}
              
              <div className="space-y-4 mb-6 max-h-64 overflow-y-auto">
                {cart.map((item, index) => {
                  const hasDiscount = item.savings > 0;
                  
                  return (
                    <div key={item.order_id || index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                      <div className="w-12 h-12 bg-gray-200 rounded-lg flex-shrink-0">
                        <img 
                          src={getImagePath(item.product_image)}
                          alt={item.name}
                          className="h-full w-full object-cover rounded-lg"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = "https://via.placeholder.com/400x300/9CA3AF/FFFFFF?text=No+Image";
                          }}
                        />
                      </div>
                      <div className="flex-grow">
                        <h4 className="font-semibold text-gray-900 text-sm">{item.name}</h4>
                        <div className="flex items-center space-x-2">
                          <p className="text-gray-600 text-sm">Qty: {item.quantity} × </p>
                          {hasDiscount ? (
                            <>
                              <span className="text-gray-400 line-through text-sm">
                                ₱{parseFloat(item.original_price).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                              </span>
                              <span className="text-green-600 font-semibold text-sm">
                                ₱{item.discounted_price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                              </span>
                            </>
                          ) : (
                            <span className="text-gray-600 text-sm">
                              ₱{parseFloat(item.original_price).toLocaleString('en-US', { minimumFractionDigits: 2 })}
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
                        {hasDiscount && item.bestDiscount && (
                          <span className="text-xs font-medium text-green-700 bg-green-100 px-2 py-1 rounded-full mt-1 inline-block">
                            🏷️ {item.bestDiscount.name}
                          </span>
                        )}
                      </div>
                      <div className="text-right">
                        {hasDiscount ? (
                          <div>
                            <p className="text-sm text-gray-400 line-through">
                              ₱{(parseFloat(item.original_price) * parseInt(item.quantity)).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                            </p>
                            <p className="font-semibold text-green-600">
                              ₱{item.item_total.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                            </p>
                          </div>
                        ) : (
                          <p className="font-semibold text-gray-900">
                            ₱{item.item_total.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-4 mb-6">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-semibold">₱{(summary?.original_total || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                </div>
                
                {summary && summary.total_savings > 0 && (
                  <div className="flex justify-between items-center">
                    <span className="text-green-600">Discounts Applied</span>
                    <span className="font-semibold text-green-600">-₱{summary.total_savings.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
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
                      ₱{(summary?.discounted_total || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  {summary && summary.total_savings > 0 && (
                    <div className="text-right mt-1">
                      <span className="text-sm text-green-600 font-medium">
                        You saved ₱{summary.total_savings.toLocaleString('en-US', { minimumFractionDigits: 2 })}!
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Payment Information</h2>
              <div className="space-y-4">
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                    placeholder="Enter your full name"
                    value={checkoutInfo.name}
                    onChange={(e) => setCheckoutInfo({ ...checkoutInfo, name: e.target.value })}
                    disabled={isPlacingOrder}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Shipping Address <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors h-24 resize-none"
                    placeholder="Enter your complete shipping address"
                    value={checkoutInfo.address}
                    onChange={(e) => setCheckoutInfo({ ...checkoutInfo, address: e.target.value })}
                    disabled={isPlacingOrder}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Payment Method</label>
                  <select
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                    value={checkoutInfo.payment}
                    onChange={(e) => setCheckoutInfo({ ...checkoutInfo, payment: e.target.value })}
                    disabled={isPlacingOrder}
                  >
                    <option value="credit">Stripe Payment</option>
                    <option value="paypal">PayPal</option>
                    <option value="bank">Cryptocurrency</option>
                    <option value="cod">Cash on Delivery</option>
                  </select>
                </div>
              </div>

              <button
                onClick={handlePlaceOrder}
                disabled={isPlacingOrder}
                className={`w-full mt-8 font-bold py-4 rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 shadow-lg ${
                  isPlacingOrder 
                    ? 'bg-gray-400 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white transform hover:scale-105 hover:shadow-xl'
                }`}
              >
                <div className="flex items-center justify-center space-x-2">
                  {isPlacingOrder ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      <span>Processing Order...</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                      <span>Place Order Securely</span>
                    </>
                  )}
                </div>
              </button>
              
              <p className="text-center text-sm text-gray-500 mt-4">
                🔒 Your payment information is secure and encrypted
              </p>
              
              <div className="mt-4 p-2 bg-gray-50 rounded text-xs text-gray-600">
                <p>Debug: Loaded {cart?.length || 0} items from localStorage</p>
                <p>Total: ₱{(summary?.discounted_total || 0).toFixed(2)}</p>
                <p>User: {user?.username || 'Unknown'}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Payments;