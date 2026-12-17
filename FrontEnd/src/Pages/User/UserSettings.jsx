import React, { useState } from "react";

const Card = ({ children, className = "", ...props }) => (
  <div className={`bg-white rounded-xl shadow-sm border border-gray-100 ${className}`} {...props}>
    {children}
  </div>
);

const CardHeader = ({ children, className = "", ...props }) => (
  <div className={`p-6 pb-4 ${className}`} {...props}>
    {children}
  </div>
);

const CardTitle = ({ children, className = "", ...props }) => (
  <h3 className={`text-xl font-semibold text-gray-900 ${className}`} {...props}>
    {children}
  </h3>
);

const CardDescription = ({ children, className = "", ...props }) => (
  <p className={`text-gray-600 mt-1 ${className}`} {...props}>
    {children}
  </p>
);

const CardContent = ({ children, className = "", ...props }) => (
  <div className={`p-6 pt-0 ${className}`} {...props}>
    {children}
  </div>
);

const CardFooter = ({ children, className = "", ...props }) => (
  <div className={`p-6 pt-0 flex gap-3 ${className}`} {...props}>
    {children}
  </div>
);

const Button = ({ children, variant = "default", size = "default", disabled = false, className = "", ...props }) => {
  const baseClasses = "font-semibold rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2";
  
  const variants = {
    default: "bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white focus:ring-green-500 shadow-md hover:shadow-lg transform hover:scale-105",
    outline: "border-2 border-gray-300 text-gray-700 hover:border-green-500 hover:text-green-600 hover:bg-green-50 focus:ring-green-500",
    destructive: "bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white focus:ring-red-500 shadow-md hover:shadow-lg"
  };
  
  const sizes = {
    default: "px-6 py-3",
    sm: "px-4 py-2 text-sm"
  };
  
  const disabledClasses = disabled ? "opacity-50 cursor-not-allowed hover:transform-none" : "";
  
  return (
    <button 
      className={`${baseClasses} ${variants[variant]} ${sizes[size]} ${disabledClasses} ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
};

const UserSettings = () => {
  const [settings, setSettings] = useState({
    orderAutoApprove: true,
    requireOrderConfirmation: false,
    defaultShippingMethod: "standard",
    lowStockThreshold: 10,
    enableEmailNotifications: true,
    adminNotificationEmails: "admin@example.com",
    allowOrderEditing: true,
    orderEditingWindow: 24,
    taxRate: 0.08,
    currency: "USD",
    timezone: "UTC",
  });

  const [activeTab, setActiveTab] = useState("general");
  const [isSaving, setIsSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      alert("Settings saved successfully!");
    }, 1000);
  };

  const tabs = [
    { id: "general", label: "General Settings", icon: "⚙️" },
    { id: "orders", label: "Order Settings", icon: "📦" },
    { id: "notifications", label: "Notifications", icon: "🔔" },
    { id: "permissions", label: "User Permissions", icon: "👥" },
    { id: "advanced", label: "Advanced", icon: "🔧" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Settings</h1>
            <p className="text-lg text-gray-600">Configure system-wide settings for your order management system</p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex gap-8">
          <Card className="w-80 flex-shrink-0 h-fit sticky top-8">
            <CardContent className="p-4">
              <nav className="space-y-2">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full text-left px-4 py-3 rounded-lg transition-all duration-200 flex items-center space-x-3 ${
                      activeTab === tab.id 
                        ? "bg-gradient-to-r from-green-50 to-green-100 text-green-700 border-l-4 border-green-500 font-medium shadow-sm" 
                        : "hover:bg-gray-50 text-gray-700 hover:text-green-600"
                    }`}
                  >
                    <span className="text-lg">{tab.icon}</span>
                    <span>{tab.label}</span>
                  </button>
                ))}
              </nav>
            </CardContent>
          </Card>

          <div className="flex-1">
            <div className="space-y-8">
              {activeTab === "general" && (
                <Card className="hover:shadow-xl transition-shadow duration-300">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <span>⚙️</span>
                      <span>General Settings</span>
                    </CardTitle>
                    <CardDescription>
                      Configure basic system settings
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Default Currency
                        </label>
                        <select
                          name="currency"
                          value={settings.currency}
                          onChange={handleChange}
                          className="w-full rounded-lg border border-gray-300 py-3 px-4 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                        >
                          <option value="USD">US Dollar (USD)</option>
                          <option value="EUR">Euro (EUR)</option>
                          <option value="GBP">British Pound (GBP)</option>
                          <option value="JPY">Japanese Yen (JPY)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Timezone
                        </label>
                        <select
                          name="timezone"
                          value={settings.timezone}
                          onChange={handleChange}
                          className="w-full rounded-lg border border-gray-300 py-3 px-4 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                        >
                          <option value="UTC">UTC</option>
                          <option value="EST">Eastern Time (EST)</option>
                          <option value="PST">Pacific Time (PST)</option>
                          <option value="CET">Central European Time (CET)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Tax Rate (%)
                        </label>
                        <input
                          type="number"
                          name="taxRate"
                          value={settings.taxRate}
                          onChange={handleChange}
                          step="0.01"
                          min="0"
                          max="1"
                          className="w-full rounded-lg border border-gray-300 py-3 px-4 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {activeTab === "orders" && (
                <Card className="hover:shadow-xl transition-shadow duration-300">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <span>📦</span>
                      <span>Order Settings</span>
                    </CardTitle>
                    <CardDescription>
                      Configure how orders are processed
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-4">
                      {[
                        { id: "orderAutoApprove", label: "Automatically approve new orders", name: "orderAutoApprove" },
                        { id: "requireOrderConfirmation", label: "Require customer confirmation for orders", name: "requireOrderConfirmation" },
                        { id: "allowOrderEditing", label: "Allow order editing after submission", name: "allowOrderEditing" }
                      ].map((checkbox) => (
                        <div key={checkbox.id} className="flex items-center space-x-3 p-4 rounded-lg hover:bg-gray-50 transition-colors">
                          <input
                            type="checkbox"
                            id={checkbox.id}
                            name={checkbox.name}
                            checked={settings[checkbox.name]}
                            onChange={handleChange}
                            className="h-5 w-5 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                          />
                          <label htmlFor={checkbox.id} className="text-sm font-medium text-gray-700 cursor-pointer">
                            {checkbox.label}
                          </label>
                        </div>
                      ))}

                      {settings.allowOrderEditing && (
                        <div className="ml-8 p-4 bg-green-50 rounded-lg border-l-4 border-green-400">
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Order editing window (hours)
                          </label>
                          <input
                            type="number"
                            name="orderEditingWindow"
                            value={settings.orderEditingWindow}
                            onChange={handleChange}
                            min="1"
                            max="168"
                            className="w-32 rounded-lg border border-gray-300 py-2 px-3 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                          />
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Default Shipping Method
                        </label>
                        <select
                          name="defaultShippingMethod"
                          value={settings.defaultShippingMethod}
                          onChange={handleChange}
                          className="w-full rounded-lg border border-gray-300 py-3 px-4 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                        >
                          <option value="standard">Standard Shipping</option>
                          <option value="express">Express Shipping</option>
                          <option value="priority">Priority Shipping</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Low Stock Threshold
                        </label>
                        <input
                          type="number"
                          name="lowStockThreshold"
                          value={settings.lowStockThreshold}
                          onChange={handleChange}
                          min="1"
                          className="w-full rounded-lg border border-gray-300 py-3 px-4 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {activeTab === "notifications" && (
                <Card className="hover:shadow-xl transition-shadow duration-300">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <span>🔔</span>
                      <span>Notification Settings</span>
                    </CardTitle>
                    <CardDescription>
                      Configure email and system notifications
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="flex items-center space-x-3 p-4 rounded-lg hover:bg-gray-50 transition-colors">
                      <input
                        type="checkbox"
                        id="enableEmailNotifications"
                        name="enableEmailNotifications"
                        checked={settings.enableEmailNotifications}
                        onChange={handleChange}
                        className="h-5 w-5 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                      />
                      <label htmlFor="enableEmailNotifications" className="text-sm font-medium text-gray-700 cursor-pointer">
                        Enable email notifications
                      </label>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Admin Notification Emails
                      </label>
                      <input
                        type="text"
                        name="adminNotificationEmails"
                        value={settings.adminNotificationEmails}
                        onChange={handleChange}
                        className="w-full rounded-lg border border-gray-300 py-3 px-4 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                        placeholder="Comma-separated email addresses"
                      />
                      <p className="mt-2 text-sm text-gray-500">
                        These emails will receive system notifications
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {activeTab === "permissions" && (
                <Card className="hover:shadow-xl transition-shadow duration-300">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <span>👥</span>
                      <span>User Permissions</span>
                    </CardTitle>
                    <CardDescription>
                      Configure what different user roles can access
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-8">
                      {[
                        {
                          role: "Administrators",
                          permissions: [
                            { id: "adminFullAccess", label: "Full system access", checked: true, disabled: true }
                          ]
                        },
                        {
                          role: "Managers", 
                          permissions: [
                            { id: "managerOrderAccess", label: "Access to all orders", checked: true },
                            { id: "managerCustomerAccess", label: "Access to customer data", checked: true },
                            { id: "managerReporting", label: "Access to reports", checked: true }
                          ]
                        },
                        {
                          role: "Staff",
                          permissions: [
                            { id: "staffOrderAccess", label: "Access to assigned orders", checked: true },
                            { id: "staffLimitedCustomerAccess", label: "Limited customer data access", checked: false }
                          ]
                        }
                      ].map((roleGroup) => (
                        <div key={roleGroup.role} className="p-6 bg-gray-50 rounded-lg">
                          <h4 className="text-lg font-semibold text-gray-800 mb-4">{roleGroup.role}</h4>
                          <div className="space-y-3">
                            {roleGroup.permissions.map((permission) => (
                              <div key={permission.id} className="flex items-center space-x-3">
                                <input
                                  type="checkbox"
                                  id={permission.id}
                                  defaultChecked={permission.checked}
                                  disabled={permission.disabled}
                                  className="h-5 w-5 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                                />
                                <label htmlFor={permission.id} className="text-sm text-gray-700 cursor-pointer">
                                  {permission.label}
                                </label>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {activeTab === "advanced" && (
                <Card className="hover:shadow-xl transition-shadow duration-300">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <span>🔧</span>
                      <span>Advanced Settings</span>
                    </CardTitle>
                    <CardDescription>
                      Configure system integrations and API settings
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          API Key
                        </label>
                        <div className="flex items-center space-x-3">
                          <input
                            type="text"
                            value="****************"
                            disabled
                            className="flex-1 rounded-lg border border-gray-300 py-3 px-4 bg-gray-100"
                          />
                          <Button variant="outline" size="sm">
                            Regenerate
                          </Button>
                        </div>
                        <p className="mt-2 text-sm text-gray-500">
                          Use this key to authenticate API requests
                        </p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Webhook URL
                        </label>
                        <input
                          type="url"
                          placeholder="https://example.com/webhook"
                          className="w-full rounded-lg border border-gray-300 py-3 px-4 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                        />
                        <p className="mt-2 text-sm text-gray-500">
                          Receive real-time order updates at this endpoint
                        </p>
                      </div>

                      <div className="pt-6 border-t border-gray-200">
                        <h4 className="text-lg font-semibold text-red-600 mb-4 flex items-center space-x-2">
                          <span>⚠️</span>
                          <span>Danger Zone</span>
                        </h4>
                        <div className="space-y-3">
                          <Button variant="destructive" className="w-full sm:w-auto">
                            Reset All Settings to Default
                          </Button>
                          <Button variant="destructive" className="w-full sm:w-auto">
                            Purge Test Data
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              <Card className="bg-gradient-to-r from-green-50 to-green-100 border-green-200">
                <CardFooter className="justify-end">
                  <Button type="button" variant="outline">
                    Cancel
                  </Button>
                  <Button type="button" disabled={isSaving} onClick={handleSubmit}>
                    {isSaving ? "Saving..." : "Save Changes"}
                  </Button>
                </CardFooter>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserSettings;