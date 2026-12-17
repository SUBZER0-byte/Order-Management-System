import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, Search, Save, X, Edit, Trash2 } from 'lucide-react';

const apiURL = "http://localhost/OrderManagementSystem/BackEnd/AdminData/user.php";

const Users = () => {
  const [users, setUsers] = useState([]);
  const [userData, setUserData] = useState({ username: "", email: "", password: "" });
  const [editUser, setEditUser] = useState(null);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [tablePasswordVisibility, setTablePasswordVisibility] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${apiURL}?action=read`);
      const data = await response.json();
      
      if (Array.isArray(data)) {
        setUsers(data);
      } else {
        setError("Failed to fetch users");
      }
    } catch (error) {
      console.error("Error fetching users:", error);
      setError("Failed to fetch users. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setUserData({ ...userData, [e.target.name]: e.target.value });
  };

  const resetForm = () => {
    setUserData({ username: "", email: "", password: "" });
    setEditUser(null);
    setPasswordVisible(false);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!userData.username || !userData.email || !userData.password) {
      setError("Please fill in all fields.");
      setLoading(false);
      return;
    }

    try {
      const action = editUser ? 'update' : 'insert';
      const requestData = editUser
        ? {
            user_id: editUser.user_id,
            username: userData.username,
            email: userData.email,
            ...(userData.password && { password: userData.password }),
          }
        : userData;

      const response = await fetch(`${apiURL}?action=${action}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      const result = await response.json();

      if (result.type === "success") {
        await fetchUsers();
        resetForm();
      } else {
        setError(result.message || `Failed to ${editUser ? 'update' : 'create'} user`);
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      setError("An error occurred while processing your request");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (user) => {
    setUserData({
      username: user.username,
      email: user.email,
      password: user.password
    });
    setEditUser(user);
    setPasswordVisible(false);
    setError("");
  };

  const handleCancelEdit = () => {
    resetForm();
  };

  const handleDelete = async (userId, username) => {
    if (!window.confirm(`Are you sure you want to delete user "${username}"? This action cannot be undone.`)) return;

    setLoading(true);
    try {
      const response = await fetch(`${apiURL}?action=delete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ user_id: userId }),
      });

      const result = await response.json();

      if (result.type === "success") {
        setUsers(users.filter(user => user.user_id !== userId));
        if (editUser && editUser.user_id === userId) {
          resetForm();
        }
      } else {
        setError(result.message || "Failed to delete user");
      }
    } catch (error) {
      console.error("Error deleting user:", error);
      setError("An error occurred while deleting the user");
    } finally {
      setLoading(false);
    }
  };

  const toggleTablePassword = (userId) => {
    setTablePasswordVisibility(prev => ({
      ...prev,
      [userId]: !prev[userId]
    }));
  };

  const handleSearchChange = async (e) => {
    const value = e.target.value;
    setSearchTerm(value);

    try {
      if (value.trim() === "") {
        await fetchUsers();
      } else {
        setLoading(true);
        const response = await fetch(`${apiURL}?action=search`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ query: value }),
        });

        const data = await response.json();
        
        if (Array.isArray(data)) {
          setUsers(data);
        } else {
          setError("Failed to search users");
        }
      }
    } catch (error) {
      console.error("Error searching users:", error);
      setError("Failed to search users");
    } finally {
      setLoading(false);
    }
  };

  return (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-green-500 to-teal-500 -m-6 mb-6 px-6 py-6 rounded-t-md">
            <h1 className="text-4xl font-bold text-white text-center">
              User Management
            </h1>
            <p className="text-green-100 text-center mt-2">
              Manage your users efficiently and effectively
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
                {editUser ? "Edit User" : "Create New User"}
              </h2>
              
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Username
                    </label>
                    <input
                      type="text"
                      name="username"
                      value={userData.username}
                      onChange={handleChange}
                      placeholder="Enter username"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition duration-200 ease-in-out"
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Email
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={userData.email}
                      onChange={handleChange}
                      placeholder="Enter email"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition duration-200 ease-in-out"
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        type={passwordVisible ? "text" : "password"}
                        name="password"
                        value={userData.password}
                        onChange={handleChange}
                        placeholder="Enter password"
                        className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition duration-200 ease-in-out"
                        required
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 pr-4 flex items-center"
                        onClick={() => setPasswordVisible(!passwordVisible)}
                      >
                        {passwordVisible ? <EyeOff className="w-5 h-5 text-gray-400" /> : <Eye className="w-5 h-5 text-gray-400" />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  <button
                    type="submit"
                    className="cursor-pointer flex-1 sm:flex-none px-8 py-3 bg-gradient-to-r from-green-500 to-teal-500 text-white font-medium rounded-lg shadow-lg hover:from-green-600 hover:to-teal-600 focus:outline-none focus:ring-2 focus:ring-green-400 focus:ring-offset-2 transition duration-200 ease-in-out transform hover:scale-105 flex items-center justify-center"
                  >
                    {editUser ? (
                      <>
                        <Save className="w-5 h-5 mr-2" />
                        Save Changes
                      </>
                    ) : (
                      "Create User"
                    )}
                  </button>
                  
                  {editUser && (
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
              </div>
            </div>

            <div className="mb-8">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <h2 className="text-2xl font-semibold text-gray-800">
                  Users List
                </h2>
                <div className="relative max-w-md w-full sm:w-auto">
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={handleSearchChange}
                    placeholder="Search users..."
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
                        User ID
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                        Username
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                        Email
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                        Password
                      </th>
                      <th className="px-6 py-4 text-center text-xs font-medium text-gray-700 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {users.length > 0 ? (
                      users.map((user, index) => (
                        <tr key={user.user_id} className="hover:bg-green-50 transition duration-200 ease-in-out">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            #{user.user_id}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                            {user.username}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                            {user.email}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                            <div className="flex items-center space-x-2">
                              <span className="truncate max-w-32">
                                {tablePasswordVisibility[user.user_id] ? user.password : "••••••"}
                              </span>
                              <button
                                type="button"
                                onClick={() => toggleTablePassword(user.user_id)}
                                className="cursor-pointer text-gray-400 hover:text-gray-600 transition duration-200 ease-in-out"
                              >
                                {tablePasswordVisibility[user.user_id] ? 
                                  <EyeOff className="w-4 h-4" /> : 
                                  <Eye className="w-4 h-4" />
                                }
                              </button>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-center">
                            <div className="flex items-center justify-center space-x-3">
                              <button
                                onClick={() => handleEdit(user)}
                                className="cursor-pointer inline-flex items-center px-3 py-2 text-sm font-medium text-yellow-700 bg-yellow-100 border border-yellow-300 rounded-md hover:bg-yellow-200 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 transition duration-200 ease-in-out"
                              >
                                <Edit className="w-4 h-4 mr-1" />
                                Edit
                              </button>
                              <button
                                onClick={() => handleDelete(user.user_id, user.username)}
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
                        <td colSpan="5" className="px-6 py-12 text-center">
                          <div className="text-gray-500">
                            <div className="text-lg font-medium mb-2">
                              {searchTerm ? "No users found" : "No users available"}
                            </div>
                            <div className="text-sm">
                              {searchTerm 
                                ? "Try adjusting your search terms" 
                                : "Create your first user using the form above"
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

export default Users;