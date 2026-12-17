import React, { useState } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  Button,
  buttonVariants
} from "../../components/ui/Card";


const AdminSettings = () => {
  const [settings, setSettings] = useState({
    orderAutoApprove: true,
    requireOrderConfirmation: false,
    defaultShippingMethod: "standard",
    lowStockThreshold: 10,
    enableEmailNotifications: true,
    adminNotificationEmails: "admin@example.com",
    allowOrderEditing: true,
    orderEditingWindow: 24, // hours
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
    // Simulate API call
    setTimeout(() => {
      setIsSaving(false);
      alert("Settings saved successfully!");
    }, 1000);
  };

  return (
    <div className="flex h-screen">
      <div className="container mx-auto px-4 py-8">
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Admin Settings</CardTitle>
          <CardDescription>
            Configure system-wide settings for your order management system
          </CardDescription>
        </CardHeader>
      </Card>

      <div className="flex gap-6">
        {/* Sidebar Navigation */}
        <Card className="w-64 flex-shrink-0">
          <CardContent className="p-2">
            <nav className="space-y-1">
              <button
                onClick={() => setActiveTab("general")}
                className={`w-full text-left px-4 py-2 rounded-md ${activeTab === "general" ? "bg-gray-100 font-medium" : "hover:bg-gray-50"}`}
              >
                General Settings
              </button>
              <button
                onClick={() => setActiveTab("orders")}
                className={`w-full text-left px-4 py-2 rounded-md ${activeTab === "orders" ? "bg-gray-100 font-medium" : "hover:bg-gray-50"}`}
              >
                Order Settings
              </button>
              <button
                onClick={() => setActiveTab("notifications")}
                className={`w-full text-left px-4 py-2 rounded-md ${activeTab === "notifications" ? "bg-gray-100 font-medium" : "hover:bg-gray-50"}`}
              >
                Notifications
              </button>
              <button
                onClick={() => setActiveTab("permissions")}
                className={`w-full text-left px-4 py-2 rounded-md ${activeTab === "permissions" ? "bg-gray-100 font-medium" : "hover:bg-gray-50"}`}
              >
                User Permissions
              </button>
              <button
                onClick={() => setActiveTab("advanced")}
                className={`w-full text-left px-4 py-2 rounded-md ${activeTab === "advanced" ? "bg-gray-100 font-medium" : "hover:bg-gray-50"}`}
              >
                Advanced
              </button>
            </nav>
          </CardContent>
        </Card>

        {/* Main Content */}
        <div className="flex-1">
          <form onSubmit={handleSubmit}>
            {activeTab === "general" && (
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle>General Settings</CardTitle>
                  <CardDescription>
                    Configure basic system settings
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Default Currency
                      </label>
                      <select
                        name="currency"
                        value={settings.currency}
                        onChange={handleChange}
                        className="w-full rounded-md border border-gray-300 py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="USD">US Dollar (USD)</option>
                        <option value="EUR">Euro (EUR)</option>
                        <option value="GBP">British Pound (GBP)</option>
                        <option value="JPY">Japanese Yen (JPY)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Timezone
                      </label>
                      <select
                        name="timezone"
                        value={settings.timezone}
                        onChange={handleChange}
                        className="w-full rounded-md border border-gray-300 py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="UTC">UTC</option>
                        <option value="EST">Eastern Time (EST)</option>
                        <option value="PST">Pacific Time (PST)</option>
                        <option value="CET">Central European Time (CET)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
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
                        className="w-full rounded-md border border-gray-300 py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {activeTab === "orders" && (
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle>Order Settings</CardTitle>
                  <CardDescription>
                    Configure how orders are processed
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="orderAutoApprove"
                        name="orderAutoApprove"
                        checked={settings.orderAutoApprove}
                        onChange={handleChange}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label htmlFor="orderAutoApprove" className="text-sm font-medium text-gray-700">
                        Automatically approve new orders
                      </label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="requireOrderConfirmation"
                        name="requireOrderConfirmation"
                        checked={settings.requireOrderConfirmation}
                        onChange={handleChange}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label htmlFor="requireOrderConfirmation" className="text-sm font-medium text-gray-700">
                        Require customer confirmation for orders
                      </label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="allowOrderEditing"
                        name="allowOrderEditing"
                        checked={settings.allowOrderEditing}
                        onChange={handleChange}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label htmlFor="allowOrderEditing" className="text-sm font-medium text-gray-700">
                        Allow order editing after submission
                      </label>
                    </div>

                    {settings.allowOrderEditing && (
                      <div className="ml-6">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Order editing window (hours)
                        </label>
                        <input
                          type="number"
                          name="orderEditingWindow"
                          value={settings.orderEditingWindow}
                          onChange={handleChange}
                          min="1"
                          max="168"
                          className="w-24 rounded-md border border-gray-300 py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Default Shipping Method
                      </label>
                      <select
                        name="defaultShippingMethod"
                        value={settings.defaultShippingMethod}
                        onChange={handleChange}
                        className="w-full rounded-md border border-gray-300 py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="standard">Standard Shipping</option>
                        <option value="express">Express Shipping</option>
                        <option value="priority">Priority Shipping</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Low Stock Threshold
                      </label>
                      <input
                        type="number"
                        name="lowStockThreshold"
                        value={settings.lowStockThreshold}
                        onChange={handleChange}
                        min="1"
                        className="w-full rounded-md border border-gray-300 py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {activeTab === "notifications" && (
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle>Notification Settings</CardTitle>
                  <CardDescription>
                    Configure email and system notifications
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="enableEmailNotifications"
                        name="enableEmailNotifications"
                        checked={settings.enableEmailNotifications}
                        onChange={handleChange}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label htmlFor="enableEmailNotifications" className="text-sm font-medium text-gray-700">
                        Enable email notifications
                      </label>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Admin Notification Emails
                      </label>
                      <input
                        type="text"
                        name="adminNotificationEmails"
                        value={settings.adminNotificationEmails}
                        onChange={handleChange}
                        className="w-full rounded-md border border-gray-300 py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Comma-separated email addresses"
                      />
                      <p className="mt-1 text-sm text-gray-500">
                        These emails will receive system notifications
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {activeTab === "permissions" && (
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle>User Permissions</CardTitle>
                  <CardDescription>
                    Configure what different user roles can access
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Administrators</h4>
                      <div className="space-y-2 pl-4">
                        <div className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id="adminFullAccess"
                            defaultChecked
                            disabled
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                          <label htmlFor="adminFullAccess" className="text-sm text-gray-700">
                            Full system access
                          </label>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Managers</h4>
                      <div className="space-y-2 pl-4">
                        <div className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id="managerOrderAccess"
                            defaultChecked
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                          <label htmlFor="managerOrderAccess" className="text-sm text-gray-700">
                            Access to all orders
                          </label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id="managerCustomerAccess"
                            defaultChecked
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                          <label htmlFor="managerCustomerAccess" className="text-sm text-gray-700">
                            Access to customer data
                          </label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id="managerReporting"
                            defaultChecked
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                          <label htmlFor="managerReporting" className="text-sm text-gray-700">
                            Access to reports
                          </label>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Staff</h4>
                      <div className="space-y-2 pl-4">
                        <div className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id="staffOrderAccess"
                            defaultChecked
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                          <label htmlFor="staffOrderAccess" className="text-sm text-gray-700">
                            Access to assigned orders
                          </label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id="staffLimitedCustomerAccess"
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                          <label htmlFor="staffLimitedCustomerAccess" className="text-sm text-gray-700">
                            Limited customer data access
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {activeTab === "advanced" && (
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle>Advanced Settings</CardTitle>
                  <CardDescription>
                    Configure system integrations and API settings
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        API Key
                      </label>
                      <div className="flex items-center space-x-2">
                        <input
                          type="text"
                          value="****************"
                          disabled
                          className="w-full rounded-md border border-gray-300 py-2 px-3 bg-gray-100"
                        />
                        <Button variant="outline" size="sm">
                          Regenerate
                        </Button>
                      </div>
                      <p className="mt-1 text-sm text-gray-500">
                        Use this key to authenticate API requests
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Webhook URL
                      </label>
                      <input
                        type="url"
                        placeholder="https://example.com/webhook"
                        className="w-full rounded-md border border-gray-300 py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <p className="mt-1 text-sm text-gray-500">
                        Receive real-time order updates at this endpoint
                      </p>
                    </div>

                    <div className="pt-4 border-t border-gray-200">
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Danger Zone</h4>
                      <div className="space-y-2">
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

            <Card>
              <CardFooter>
                <Button type="button" variant="outline">
                  Cancel
                </Button>
                <Button type="submit" disabled={isSaving}>
                  {isSaving ? "Saving..." : "Save Changes"}
                </Button>
              </CardFooter>
            </Card>
          </form>
        </div>
      </div>
    </div>
    </div>
  );
};

export default AdminSettings;