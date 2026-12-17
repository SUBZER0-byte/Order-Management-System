import React, { useState } from "react";

const Card = ({ children, className = "", ...props }) => (
  <div className={`bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-lg transition-shadow duration-300 ${className}`} {...props}>
    {children}
  </div>
);

const CardHeader = ({ children, className = "", ...props }) => (
  <div className={`px-6 py-4 border-b border-gray-50 ${className}`} {...props}>
    {children}
  </div>
);

const CardTitle = ({ children, className = "", ...props }) => (
  <h3 className={`text-lg font-semibold text-gray-900 ${className}`} {...props}>
    {children}
  </h3>
);

const CardDescription = ({ children, className = "", ...props }) => (
  <p className={`text-sm text-gray-600 mt-1 ${className}`} {...props}>
    {children}
  </p>
);

const CardContent = ({ children, className = "", ...props }) => (
  <div className={`px-6 py-4 ${className}`} {...props}>
    {children}
  </div>
);

const CardFooter = ({ children, className = "", ...props }) => (
  <div className={`px-6 py-4 border-t border-gray-50 ${className}`} {...props}>
    {children}
  </div>
);

const Button = ({ children, variant = "default", size = "md", className = "", onClick, ...props }) => {
  const baseClasses = "inline-flex items-center justify-center rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2";
  
  const variants = {
    default: "bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white focus:ring-green-500 shadow-md hover:shadow-lg transform hover:scale-105",
    outline: "border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 hover:text-gray-900 focus:ring-gray-500",
    ghost: "hover:bg-gray-100 text-gray-700 hover:text-gray-900"
  };
  
  const sizes = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2 text-sm",
    lg: "px-6 py-3 text-base"
  };
  
  return (
    <button
      className={`${baseClasses} ${variants[variant]} ${sizes[size]} ${className}`}
      onClick={onClick}
      {...props}
    >
      {children}
    </button>
  );
};

const ReportsAndAnalytics = () => {
  const [timeRange, setTimeRange] = useState("30d");
  const [activeTab, setActiveTab] = useState("overview");

  const orderData = {
    totalOrders: 1245,
    completedOrders: 1020,
    pendingOrders: 125,
    cancelledOrders: 100,
    revenue: 125430.5,
    averageOrderValue: 102.4,
    topProducts: [
      { name: "Premium Widget", orders: 320 },
      { name: "Standard Gadget", orders: 280 },
      { name: "Deluxe Bundle", orders: 195 },
      { name: "Basic Tool", orders: 150 },
      { name: "Accessory Kit", orders: 110 },
    ],
    salesTrend: Array(30).fill(0).map((_, i) => ({
      date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toLocaleDateString(),
      value: Math.floor(Math.random() * 100) + 50,
    })),
    customerData: {
      repeatCustomers: 420,
      newCustomers: 600,
      averageOrderFrequency: 2.1,
    },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">Order Analytics</h1>
              <p className="text-lg text-gray-600">Comprehensive insights into your business performance</p>
            </div>
            <div className="flex gap-2">
              <Button 
                variant={timeRange === "7d" ? "default" : "outline"} 
                size="sm"
                onClick={() => setTimeRange("7d")}
              >
                7 Days
              </Button>
              <Button 
                variant={timeRange === "30d" ? "default" : "outline"} 
                size="sm"
                onClick={() => setTimeRange("30d")}
              >
                30 Days
              </Button>
              <Button 
                variant={timeRange === "90d" ? "default" : "outline"} 
                size="sm"
                onClick={() => setTimeRange("90d")}
              >
                90 Days
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="group hover:-translate-y-1 transition-all duration-300">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Orders</CardTitle>
              <CardDescription className="text-xs">All time orders</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-3xl font-bold text-gray-900 group-hover:text-green-600 transition-colors duration-200">
                {orderData.totalOrders.toLocaleString()}
              </p>
            </CardContent>
            <CardFooter className="pt-2">
              <div className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                <p className="text-sm text-green-600 font-medium">+12% from last period</p>
              </div>
            </CardFooter>
          </Card>

          <Card className="group hover:-translate-y-1 transition-all duration-300">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Completed Orders</CardTitle>
              <CardDescription className="text-xs">Successfully fulfilled</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-3xl font-bold text-gray-900 group-hover:text-green-600 transition-colors duration-200">
                {orderData.completedOrders.toLocaleString()}
              </p>
            </CardContent>
            <CardFooter className="pt-2">
              <div className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                <p className="text-sm text-green-600 font-medium">+8% from last period</p>
              </div>
            </CardFooter>
          </Card>

          <Card className="group hover:-translate-y-1 transition-all duration-300">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Revenue</CardTitle>
              <CardDescription className="text-xs">Gross sales</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-3xl font-bold text-gray-900 group-hover:text-green-600 transition-colors duration-200">
                ${orderData.revenue.toLocaleString()}
              </p>
            </CardContent>
            <CardFooter className="pt-2">
              <div className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                <p className="text-sm text-green-600 font-medium">+15% from last period</p>
              </div>
            </CardFooter>
          </Card>

          <Card className="group hover:-translate-y-1 transition-all duration-300">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Avg Order Value</CardTitle>
              <CardDescription className="text-xs">Mean order size</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-3xl font-bold text-gray-900 group-hover:text-green-600 transition-colors duration-200">
                ${orderData.averageOrderValue.toFixed(2)}
              </p>
            </CardContent>
            <CardFooter className="pt-2">
              <div className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                <p className="text-sm text-green-600 font-medium">+3% from last period</p>
              </div>
            </CardFooter>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 overflow-hidden">
            <CardHeader>
              <CardTitle className="text-xl">Sales Trend</CardTitle>
              <CardDescription>Order volume over time</CardDescription>
            </CardHeader>
            <CardContent className="h-[300px]">
              <div className="h-full">
                <div className="flex items-end h-[200px] gap-1 pt-4">
                  {orderData.salesTrend.map((day, i) => (
                    <div 
                      key={i}
                      className="flex-1 bg-gradient-to-t from-green-600 to-green-400 rounded-t-sm hover:from-green-700 hover:to-green-500 transition-colors duration-200"
                      style={{ height: `${(day.value / 150) * 100}%` }}
                      title={`${day.date}: ${day.value} orders`}
                    />
                  ))}
                </div>
                <div className="flex justify-between text-xs text-gray-500 mt-4">
                  <span>{orderData.salesTrend[0].date}</span>
                  <span>{orderData.salesTrend[Math.floor(orderData.salesTrend.length / 2)].date}</span>
                  <span>{orderData.salesTrend[orderData.salesTrend.length - 1].date}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="h-full">
            <CardHeader>
              <CardTitle className="text-xl">Top Products</CardTitle>
              <CardDescription>By order volume</CardDescription>
            </CardHeader>
            <CardContent className="h-[250px] overflow-y-auto">
              <div className="space-y-4">
                {orderData.topProducts.map((product, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 hover:bg-green-50 transition-colors duration-200 group">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                        <span className="text-green-600 font-bold text-sm">{i + 1}</span>
                      </div>
                      <span className="text-sm font-medium text-gray-900 group-hover:text-green-700">{product.name}</span>
                    </div>
                    <span className="text-sm font-semibold text-gray-600 group-hover:text-green-600">{product.orders} orders</span>
                  </div>
                ))}
              </div>
            </CardContent>
            <CardFooter>
              <Button variant="ghost" size="sm" className="w-full">
                View all products
              </Button>
            </CardFooter>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Order Status Distribution</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px] flex items-center justify-center">
              <div className="flex items-center space-x-8">
                <div className="relative w-40 h-40 rounded-full flex items-center justify-center bg-gray-100">
                  <div className="absolute inset-0 rounded-full bg-green-500 clip-path-[polygon(0% 0%, 100% 0%, 100% 50%, 0% 50%)]"></div>
                  <div className="absolute inset-0 rounded-full bg-yellow-500 clip-path-[polygon(50% 50%, 100% 50%, 100% 100%, 50% 100%)]"></div>
                  <div className="absolute inset-0 rounded-full bg-red-500 clip-path-[polygon(0% 50%, 50% 50%, 50% 100%, 0% 100%)]"></div>
                  <div className="absolute inset-4 rounded-full bg-white flex items-center justify-center shadow-inner">
                    <span className="text-lg font-bold text-gray-900">{Math.round((orderData.completedOrders / orderData.totalOrders) * 100)}%</span>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center">
                    <div className="w-4 h-4 rounded-full bg-green-500 mr-3"></div>
                    <span className="text-sm font-medium text-gray-700">Completed ({orderData.completedOrders.toLocaleString()})</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-4 h-4 rounded-full bg-yellow-500 mr-3"></div>
                    <span className="text-sm font-medium text-gray-700">Pending ({orderData.pendingOrders.toLocaleString()})</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-4 h-4 rounded-full bg-red-500 mr-3"></div>
                    <span className="text-sm font-medium text-gray-700">Cancelled ({orderData.cancelledOrders.toLocaleString()})</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Customer Insights</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px] overflow-y-auto">
              <div className="space-y-6">
                <div className="p-4 rounded-lg bg-gradient-to-r from-green-50 to-green-100 border border-green-200">
                  <h4 className="text-sm font-medium text-green-800 mb-2">Repeat Customers</h4>
                  <p className="text-2xl font-bold text-green-900">{orderData.customerData.repeatCustomers.toLocaleString()}</p>
                  <p className="text-sm text-green-700 mt-1">{Math.round((orderData.customerData.repeatCustomers / (orderData.customerData.repeatCustomers + orderData.customerData.newCustomers)) * 100)}% of total</p>
                </div>
                <div className="p-4 rounded-lg bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200">
                  <h4 className="text-sm font-medium text-blue-800 mb-2">New Customers</h4>
                  <p className="text-2xl font-bold text-blue-900">{orderData.customerData.newCustomers.toLocaleString()}</p>
                </div>
                <div className="p-4 rounded-lg bg-gradient-to-r from-purple-50 to-purple-100 border border-purple-200">
                  <h4 className="text-sm font-medium text-purple-800 mb-2">Avg Order Frequency</h4>
                  <p className="text-2xl font-bold text-purple-900">{orderData.customerData.averageOrderFrequency}</p>
                  <p className="text-sm text-purple-700 mt-1">orders per customer</p>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button variant="ghost" size="sm" className="w-full">
                View customer segments
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ReportsAndAnalytics;