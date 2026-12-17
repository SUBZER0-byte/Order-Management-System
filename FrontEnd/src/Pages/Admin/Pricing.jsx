import React, { useState, useEffect } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Button,
} from "../../components/ui/Card";
import { Plus, Trash2, Edit, Save, X, Search } from "lucide-react";

const apiURL = "http://localhost/OrderManagementSystem/BackEnd/AdminData/pricing.php";

const Pricing = () => {
  const [activeTab, setActiveTab] = useState("pricing");
  const [pricingRules, setPricingRules] = useState([]);
  const [discountRules, setDiscountRules] = useState([]);
  const [filteredPricingRules, setFilteredPricingRules] = useState([]);
  const [filteredDiscountRules, setFilteredDiscountRules] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const initialPricingForm = { id: null, name: "", price: "", applies_to: "all" };
  const initialDiscountForm = {
    id: null,
    name: "",
    discount_type: "percentage",
    value: "",
    min_order: "0",
    applies_to: "all",
  };

  const [pricingForm, setPricingForm] = useState(initialPricingForm);
  const [discountForm, setDiscountForm] = useState(initialDiscountForm);

  const [editingPricingId, setEditingPricingId] = useState(null);
  const [editingDiscountId, setEditingDiscountId] = useState(null);

  const fetchRules = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${apiURL}?action=read`);
      const data = await response.json();
      setPricingRules(data.pricing || []);
      setDiscountRules(data.discounts || []);
      setFilteredPricingRules(data.pricing || []);
      setFilteredDiscountRules(data.discounts || []);
      setCategories(data.categories || []);
    } catch (err) {
      setError("Failed to load data.");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchRules();
  }, []);

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredPricingRules(pricingRules);
      setFilteredDiscountRules(discountRules);
    } else {
      const term = searchTerm.toLowerCase();
      
      const filteredPricing = pricingRules.filter(rule =>
        rule.name.toLowerCase().includes(term) ||
        rule.applies_to.toLowerCase().includes(term) ||
        rule.price.toString().includes(term)
      );
      
      const filteredDiscount = discountRules.filter(rule =>
        rule.name.toLowerCase().includes(term) ||
        rule.applies_to.toLowerCase().includes(term) ||
        rule.discount_type.toLowerCase().includes(term) ||
        rule.value.toString().includes(term)
      );
      
      setFilteredPricingRules(filteredPricing);
      setFilteredDiscountRules(filteredDiscount);
    }
  }, [searchTerm, pricingRules, discountRules]);

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const resetForms = () => {
    setPricingForm(initialPricingForm);
    setDiscountForm(initialDiscountForm);
    setEditingPricingId(null);
    setEditingDiscountId(null);
  };

  const getCategoryDisplayName = (applies_to) => {
    if (applies_to === "all") {
      return "All Products";
    }
    return applies_to;
  };

  const handlePricingChange = (e) => {
    const { name, value } = e.target;
    setPricingForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleDiscountChange = (e) => {
    const { name, value } = e.target;
    setDiscountForm((prev) => ({ ...prev, [name]: value }));
  };

  const submitPricing = async (e) => {
    e.preventDefault();

    if (!pricingForm.name || pricingForm.price === "") {
      alert("Please fill in all required pricing fields.");
      return;
    }

    const formData = new FormData();
    formData.append("type", "pricing");
    formData.append("name", pricingForm.name);
    formData.append("price", parseFloat(pricingForm.price));
    formData.append("applies_to", pricingForm.applies_to);

    if (editingPricingId) formData.append("id", editingPricingId);

    const action = editingPricingId ? "update" : "insert";

    try {
      const res = await fetch(`${apiURL}?action=${action}`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (data.type === "success") {
        fetchRules();
        resetForms();
      } else {
        alert(data.message || "Failed to save pricing rule.");
      }
    } catch {
      alert("Failed to save pricing rule.");
    }
  };

  const submitDiscount = async (e) => {
    e.preventDefault();

    if (
      !discountForm.name ||
      discountForm.value === "" ||
      !discountForm.discount_type
    ) {
      alert("Please fill in all required discount fields.");
      return;
    }

    const formData = new FormData();
    formData.append("type", "discount");
    formData.append("name", discountForm.name);
    formData.append("discount_type", discountForm.discount_type);
    formData.append("value", parseFloat(discountForm.value));
    formData.append("min_order", parseFloat(discountForm.min_order || 0));
    formData.append("applies_to", discountForm.applies_to);

    if (editingDiscountId) formData.append("id", editingDiscountId);

    const action = editingDiscountId ? "update" : "insert";

    try {
      const res = await fetch(`${apiURL}?action=${action}`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (data.type === "success") {
        fetchRules();
        resetForms();
      } else {
        alert(data.message || "Failed to save discount rule.");
      }
    } catch {
      alert("Failed to save discount rule.");
    }
  };

  const deleteRule = async (id, type) => {
    if (!window.confirm("Are you sure you want to delete this rule?")) return;

    try {
      const res = await fetch(apiURL + "?action=delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, table: type }),
      });
      const data = await res.json();
      if (data.type === "success") {
        fetchRules();
      } else {
        alert(data.message || "Failed to delete rule.");
      }
    } catch {
      alert("Failed to delete rule.");
    }
  };
  const startEditPricing = (rule) => {
    setEditingPricingId(rule.id);
    setPricingForm({
      id: rule.id,
      name: rule.name,
      price: parseFloat(rule.price),
      applies_to: rule.applies_to,
    });
  };

  const startEditDiscount = (rule) => {
    setEditingDiscountId(rule.id);
    setDiscountForm({
      id: rule.id,
      name: rule.name,
      discount_type: rule.discount_type,
      value: parseFloat(rule.value),
      min_order: parseFloat(rule.min_order),
      applies_to: rule.applies_to,
    });
  };

  const cancelEdit = () => resetForms();

  return (
          <Card>
            <CardHeader className="bg-gradient-to-r from-green-500 to-teal-500 px-8 py-6 rounded-t-md">
              <CardTitle className="text-4xl font-bold text-white text-center">Pricing & Discount Rules</CardTitle>
              <CardDescription className="text-green-100 text-center mt-2">
                Manage your pricing structures and promotional discounts
              </CardDescription>
            </CardHeader>

            <CardContent>
              <div className="flex border-b mb-6">
                <Button
                  variant="ghost"
                  className={`pb-2 px-4 rounded-none ${
                    activeTab === "pricing"
                      ? "border-b-2 border-blue-500 font-medium"
                      : "cursor-pointer text-gray-500"
                  }`}
                  onClick={() => {
                    setActiveTab("pricing");
                    resetForms();
                  }}
                >
                  Pricing Rules
                </Button>
                <Button
                  variant="ghost"
                  className={`pb-2 px-4 rounded-none ${
                    activeTab === "discounts"
                      ? "border-b-2 border-blue-500 font-medium"
                      : "cursor-pointer text-gray-500"
                  }`}
                  onClick={() => {
                    setActiveTab("discounts");
                    resetForms();
                  }}
                >
                  Discount Rules
                </Button>
              </div>

              {loading ? (
                <p>Loading...</p>
              ) : error ? (
                <p className="text-red-600">{error}</p>
              ) : activeTab === "pricing" ? (
                <div className="space-y-6">
                  <form onSubmit={submitPricing} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Rule Name
                        </label>
                        <input
                          type="text"
                          name="name"
                          value={pricingForm.name}
                          onChange={handlePricingChange}
                          className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none transition"
                          placeholder="e.g. Standard Pricing"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Price
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          name="price"
                          value={pricingForm.price}
                          onChange={handlePricingChange}
                          className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none transition"
                          placeholder="Price in PHP"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Applies To
                        </label>
                        <select
                          name="applies_to"
                          value={pricingForm.applies_to}
                          onChange={handlePricingChange}
                          className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none transition cursor-pointer"
                        >
                          <option value="all">All Products</option>
                          {categories.map((category) => (
                            <option key={category} value={category}>
                              {category}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 pt-4">
                      <Button type="submit" className="cursor-pointer flex-1 sm:flex-none px-8 py-3 bg-gradient-to-r from-green-500 to-teal-500 text-white font-medium rounded-lg hover:from-green-600 hover:to-teal-600 focus:outline-none focus:ring-2 focus:ring-green-400 focus:ring-offset-2 transition duration-200 ease-in-out transform hover:scale-105 flex items-center justify-center">
                        {editingPricingId ? (
                          <>
                            <Save className="w-4 h-5 mr-1" />
                            Save Changes
                          </>
                        ) : (
                          <>
                            <Plus className="w-4 h-5 mr-1" />
                            Add Pricing Rule
                          </>
                        )}
                      </Button>
                      {editingPricingId && (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={cancelEdit}
                          className="cursor-pointer flex-1 sm:flex-none px-8 py-3 bg-gray-500 text-white font-medium rounded-lg hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 transition duration-200 ease-in-out flex items-center justify-center"
                        >
                          <X className="w-4 h-5 mr-1" />
                          <span>Cancel</span>
                        </Button>
                      )}
                    </div>
                  </form>

                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-semibold text-gray-800">Pricing Rules List</h3>
                    <div className="relative w-72">
                      <input
                        type="text"
                        value={searchTerm}
                        onChange={handleSearchChange}
                        placeholder="Search pricing rules..."
                        className="w-full p-4 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none transition"
                      />
                      <div className="absolute inset-y-0 right-4 flex items-center text-gray-400">
                        <Search size={20} />
                      </div>
                    </div>
                  </div>

                  <div className="overflow-x-auto bg-white rounded-lg">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gradient-to-r from-green-100 to-teal-100 text-green-700">
                        <tr>
                          <th className="px-6 py-4 text-center text-xs font-medium text-gray-700 uppercase tracking-wider">
                            Name</th>
                          <th className="px-6 py-4 text-center text-xs font-medium text-gray-700 uppercase tracking-wider">
                            Price</th>
                          <th className="px-6 py-4 text-center text-xs font-medium text-gray-700 uppercase tracking-wider">
                            Applies To</th>
                          <th className="px-6 py-4 text-center text-xs font-medium text-gray-700 uppercase tracking-wider">
                            Actions</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {filteredPricingRules.length === 0 ? (
                          <tr>
                            <td
                              colSpan="4"
                              className="px-6 py-4 whitespace-nowrap text-sm text-gray-700"
                            >
                              {searchTerm ? "No pricing rules found matching your search." : "No pricing rules found."}
                            </td>
                          </tr>
                        ) : (
                          filteredPricingRules.map((rule) => (
                            <tr key={rule.id} className="hover:bg-green-50 transition duration-300">
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{rule.name}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                ₱{parseFloat(rule.price).toFixed(2)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                {getCategoryDisplayName(rule.applies_to)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-center">
                                <button
                                  onClick={() => startEditPricing(rule)}
                                  title="Edit"
                                  className="cursor-pointer inline-flex items-center px-3 py-2 text-sm font-medium text-yellow-700 bg-yellow-100 border border-yellow-300 rounded-md hover:bg-yellow-200 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 transition duration-200 ease-in-out"
                                >
                                  <Edit className="w-4 h-4 mr-1" />
                                  Edit
                                </button>
                                <button
                                  onClick={() => deleteRule(rule.id, "pricing")}
                                  title="Delete"
                                  className="cursor-pointer inline-flex items-center px-3 py-2 text-sm font-medium text-red-700 bg-red-100 border border-red-300 rounded-md hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition duration-200 ease-in-out"
                                >
                                  <Trash2 className="w-4 h-4 mr-1" />
                                  Delete
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <form onSubmit={submitDiscount} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Discount Name
                        </label>
                        <input
                          type="text"
                          name="name"
                          value={discountForm.name}
                          onChange={handleDiscountChange}
                          className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none transition"
                          placeholder="e.g. Holiday Sale"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Type
                        </label>
                        <select
                          name="discount_type"
                          value={discountForm.discount_type}
                          onChange={handleDiscountChange}
                          className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none transition"
                        >
                          <option value="percentage">Percentage</option>
                          <option value="fixed">Fixed Amount</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Value
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          name="value"
                          value={discountForm.value}
                          onChange={handleDiscountChange}
                          className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none transition"
                          placeholder="Discount value"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Minimum Order
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          name="min_order"
                          value={discountForm.min_order}
                          onChange={handleDiscountChange}
                          className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none transition"
                          placeholder="Minimum order amount"
                        />
                      </div>
                    </div>
                    <div className="mb-4">
                      <label className="block text-sm font-medium mb-1">
                        Applies To
                      </label>
                      <select
                        name="applies_to"
                        value={discountForm.applies_to}
                        onChange={handleDiscountChange}
                        className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none transition cursor-pointer"
                      >
                        <option value="all">All Products</option>
                        {categories.map((category) => (
                          <option key={category} value={category}>
                            {category}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 pt-4">
                      <Button type="submit" className="cursor-pointer flex-1 sm:flex-none px-8 py-3 bg-gradient-to-r from-green-500 to-teal-500 text-white font-medium rounded-lg hover:from-green-600 hover:to-teal-600 focus:outline-none focus:ring-2 focus:ring-green-400 focus:ring-offset-2 transition duration-200 ease-in-out transform hover:scale-105 flex items-center justify-center">
                        {editingDiscountId ? (
                          <>
                            <Save className="w-4 h-5 mr-1" />
                            Save Changes
                          </>
                        ) : (
                          <>
                            <Plus className="w-4 h-5 mr-1" />
                            Add Discount Rule
                          </>
                        )}
                      </Button>
                      {editingDiscountId && (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={cancelEdit}
                          className="cursor-pointer flex-1 sm:flex-none px-8 py-3 bg-gray-500 text-white font-medium rounded-lg hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 transition duration-200 ease-in-out flex items-center justify-center"
                        >
                          <X className="w-4 h-5 mr-1" />
                          <span>Cancel</span>
                        </Button>
                      )}
                    </div>
                  </form>

                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-semibold text-gray-800">Discount Rules List</h3>
                    <div className="relative w-72">
                      <input
                        type="text"
                        value={searchTerm}
                        onChange={handleSearchChange}
                        placeholder="Search discount rules..."
                        className="w-full p-4 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none transition"
                      />
                      <div className="absolute inset-y-0 right-4 flex items-center text-gray-400">
                        <Search size={20} />
                      </div>
                    </div>
                  </div>

                  <div className="overflow-x-auto bg-white rounded-lg">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gradient-to-r from-green-100 to-teal-100 text-green-700">
                        <tr>
                          <th className="px-6 py-4 text-center text-xs font-medium text-gray-700 uppercase tracking-wider">
                            Name</th>
                          <th className="px-6 py-4 text-center text-xs font-medium text-gray-700 uppercase tracking-wider">
                            Type</th>
                          <th className="px-6 py-4 text-center text-xs font-medium text-gray-700 uppercase tracking-wider">
                            Value</th>
                          <th className="px-6 py-4 text-center text-xs font-medium text-gray-700 uppercase tracking-wider">
                            Min Order</th>
                          <th className="px-6 py-4 text-center text-xs font-medium text-gray-700 uppercase tracking-wider">
                            Applies To</th>
                          <th className="px-6 py-4 text-center text-xs font-medium text-gray-700 uppercase tracking-wider">
                            Actions</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {filteredDiscountRules.length === 0 ? (
                          <tr>
                            <td
                              colSpan="6"
                              className="text-center py-8 text-gray-500"
                            >
                              {searchTerm ? "No discount rules found matching your search." : "No discount rules found."}
                            </td>
                          </tr>
                        ) : (
                          filteredDiscountRules.map((rule) => (
                            <tr key={rule.id} className="hover:bg-green-50 transition duration-200 ease-in-out">
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{rule.name}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{rule.discount_type}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                {rule.discount_type === "percentage"
                                  ? `${parseFloat(rule.value).toFixed(2)}%`
                                  : `₱${parseFloat(rule.value).toFixed(2)}`}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                ₱{parseFloat(rule.min_order).toFixed(2)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                {getCategoryDisplayName(rule.applies_to)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-center">
                                <button
                                  onClick={() => startEditDiscount(rule)}
                                  title="Edit"
                                  className="cursor-pointer inline-flex items-center px-3 py-2 text-sm font-medium text-yellow-700 bg-yellow-100 border border-yellow-300 rounded-md hover:bg-yellow-200 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 transition duration-200 ease-in-out"
                                >
                                  <Edit className="w-4 h-4 mr-1" />
                                  Edit
                                </button>
                                <button
                                  onClick={() => deleteRule(rule.id, "discount")}
                                  title="Delete"
                                  className="cursor-pointer inline-flex items-center px-3 py-2 text-sm font-medium text-red-700 bg-red-100 border border-red-300 rounded-md hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition duration-200 ease-in-out"
                                >
                                  <Trash2 className="w-4 h-4 mr-1" />
                                  Delete
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
  );
};

export default Pricing;