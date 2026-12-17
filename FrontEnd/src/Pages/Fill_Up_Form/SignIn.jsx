import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const apiURL = 'http://localhost:80/OrderManagementSystem/BackEnd/AdminData/user.php?action=';

const SignIn = () => {
  const navigate = useNavigate();
  const [role, setRole] = useState('User');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  
  const [isFirstLogin, setIsFirstLogin] = useState(false);
  const [isEnteringUsername, setIsEnteringUsername] = useState(false);
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [resetUsername, setResetUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  
  const [forgotMode, setForgotMode] = useState(false);
  const [resetStage, setResetStage] = useState('username');

  useEffect(() => {
    if (role === 'Admin') {
      const savedPassword = localStorage.getItem('admin_password');
      if (!savedPassword) {
        setIsFirstLogin(true);
      }
    } else {
      setIsFirstLogin(false);
    }
    setError('');
    setUsername('');
    setPassword('');
    setForgotMode(false);
    setIsEnteringUsername(false);
    setIsResettingPassword(false);
    setResetUsername('');
    setNewPassword('');
    setResetStage('username');
  }, [role]);

  const handleAdminLogin = (e) => {
    e.preventDefault();

    if (username !== 'admin') {
      setError('Invalid username. Only admin can log in here.');
      return;
    }

    if (isFirstLogin) {
      if (!password) {
        setError('Please set a password for admin.');
        return;
      }

      localStorage.setItem('admin_password', password);
      localStorage.setItem('admin', JSON.stringify({
        username: 'admin',
        role: 'admin'
      }));
      setError('');
      navigate('/admin/dashboard');
    } else {
      const savedPassword = localStorage.getItem('admin_password');
      if (password === savedPassword) {
        localStorage.setItem('admin', JSON.stringify({
          username: 'admin',
          role: 'admin'
        }));
        navigate('/admin/dashboard');
      } else {
        setError('Invalid password. Please try again.');
      }
    }
  };

  const handleUserLogin = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post(`${apiURL}login`, {
        username,
        password,
      });

      if (response.data.type === 'success') {
        localStorage.setItem('user', JSON.stringify(response.data.user));
        navigate('/user/dashboard');
      } else {
        setError(response.data.message);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to connect to server. Please try again later.');
    }
  };

  const handleAdminForgotPassword = () => {
    setIsEnteringUsername(true);
  };

  const handleAdminUsernameSubmit = (e) => {
    e.preventDefault();
    if (resetUsername === 'admin') {
      setIsEnteringUsername(false);
      setIsResettingPassword(true);
    } else {
      alert('Invalid username. Only "admin" can reset the password.');
    }
  };

  const handleAdminPasswordReset = (e) => {
    e.preventDefault();
    if (!newPassword.trim()) {
      alert('New password cannot be empty!');
      return;
    }
    localStorage.setItem('admin_password', newPassword.trim());
    alert('Password has been successfully updated!');
    setNewPassword('');
    setResetUsername('');
    setIsResettingPassword(false);
    setIsEnteringUsername(false);
  };

  const handleUserForgotPassword = () => {
    setForgotMode(true);
    setResetStage('username');
    setResetUsername('');
    setNewPassword('');
    setError('');
  };

  const handleUserUsernameSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.get(`${apiURL}read`);
      const users = res.data;
      const user = users.find((u) => u.username === resetUsername.trim());

      if (user) {
        setResetStage('password');
      } else {
        setError('User not found.');
      }
    } catch (err) {
      setError('Error checking username.');
    }
  };

  const handleUserPasswordReset = async (e) => {
    e.preventDefault();
    if (!newPassword.trim()) {
      setError('New password cannot be empty');
      return;
    }

    try {
      const res = await axios.get(`${apiURL}read`);
      const users = res.data;
      const user = users.find((u) => u.username === resetUsername.trim());

      if (!user) {
        setError('User not found.');
        return;
      }

      const updatePayload = {
        user_id: user.user_id,
        username: user.username,
        email: user.email,
        password: newPassword,
      };

      const updateRes = await axios.post(`${apiURL}update`, updatePayload);

      if (updateRes.data.type === 'success') {
        alert('Password reset successfully!');
        setForgotMode(false);
      } else {
        setError(updateRes.data.message);
      }
    } catch (err) {
      setError('Error updating password.');
    }
  };

  const getPageTitle = () => {
    if (role === 'Admin') {
      if (isEnteringUsername || isResettingPassword) return 'Admin Password Reset';
      return isFirstLogin ? 'Admin Setup' : 'Admin Sign In';
    } else {
      return forgotMode ? 'Reset Password' : 'User Sign In';
    }
  };

  const getPageSubtitle = () => {
    if (role === 'Admin') {
      if (isEnteringUsername || isResettingPassword) return 'Reset your admin password';
      return isFirstLogin ? 'Set a password for the first time' : 'Enter your admin credentials';
    } else {
      return forgotMode ? 'Reset your password' : 'Enter your credentials to continue';
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white shadow-lg rounded-xl p-10 w-full max-w-md border border-gray-200">
        <h1 className="text-3xl text-center font-bold text-gray-800 mb-2">{getPageTitle()}</h1>
        <p className="text-sm text-center text-gray-500 mb-8">{getPageSubtitle()}</p>

        {!forgotMode && !isEnteringUsername && !isResettingPassword && (
          <div className="mb-6">
            <label className="text-sm text-gray-500 mb-2 block">Select Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="User">User</option>
              <option value="Admin">Admin</option>
            </select>
          </div>
        )}

        {role === 'Admin' && !isResettingPassword && !isEnteringUsername && (
          <form onSubmit={handleAdminLogin} className="space-y-5">
            <div>
              <label className="text-sm text-gray-500 mb-2 block">Please enter "admin" for admin username</label>
              <input
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              />
            </div>
            <div>
              <label className="text-sm text-gray-500 mb-2 block">Please enter the admin password</label>
              <input
                type="password"
                placeholder={isFirstLogin ? 'Set Password' : 'Password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}

            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <input type="checkbox" className="form-checkbox text-green-600" />
                <label className="text-sm text-gray-600">Remember me</label>
              </div>
              <span
                className="text-sm text-green-600 cursor-pointer hover:underline"
                onClick={handleAdminForgotPassword}
              >
                Forgot Password?
              </span>
            </div>

            <button
              type="submit"
              className="w-full cursor-pointer bg-green-600 text-white py-2 rounded-md hover:bg-green-700 transition duration-300"
            >
              {isFirstLogin ? 'Set Password & Login' : 'Sign In'}
            </button>
          </form>
        )}

        {role === 'User' && !forgotMode && (
          <form onSubmit={handleUserLogin} className="space-y-5">
            <div>
              <label className="text-sm text-gray-500 mb-2 block">Please Enter your Username</label>
              <input
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              />
            </div>
            <div>
              <label className="text-sm text-gray-500 mb-2 block">Please Enter your Password</label>
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              />
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <input type="checkbox" className="form-checkbox text-green-600" />
                <label className="text-sm text-gray-600">Remember me</label>
              </div>
              <button
                type="button"
                onClick={handleUserForgotPassword}
                className="text-sm text-green-600 cursor-pointer hover:underline"
              >
                Forgot Password?
              </button>
            </div>

            <button
              type="submit"
              className="w-full cursor-pointer bg-green-600 text-white py-2 rounded-md hover:bg-green-700 transition duration-300"
            >
              Sign In
            </button>
          </form>
        )}

        {role === 'Admin' && isEnteringUsername && (
          <form onSubmit={handleAdminUsernameSubmit} className="space-y-5">
            <div>
              <label className="text-sm text-gray-500 mb-2 block">Please Type "admin" for Username</label>
              <input
                type="text"
                placeholder="Enter your username"
                value={resetUsername}
                onChange={(e) => setResetUsername(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full cursor-pointer bg-green-600 text-white py-2 rounded-md hover:bg-green-700 transition duration-300"
            >
              Check Username
            </button>
          </form>
        )}

        {role === 'Admin' && isResettingPassword && (
          <form onSubmit={handleAdminPasswordReset} className="space-y-5">
            <input
              type="password"
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              required
            />
            <button
              type="submit"
              className="w-full cursor-pointer bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition duration-300"
            >
              Reset Password
            </button>
            <button
              type="button"
              onClick={() => {
                setIsResettingPassword(false);
                setIsEnteringUsername(false);
              }}
              className="w-full cursor-pointer mt-2 bg-gray-700 text-white py-2 rounded-md hover:bg-gray-800 transition duration-300"
            >
              Back to Login
            </button>
          </form>
        )}

        {role === 'User' && forgotMode && (
          <form
            onSubmit={
              resetStage === 'username' ? handleUserUsernameSubmit : handleUserPasswordReset
            }
            className="space-y-5"
          >
            {resetStage === 'username' ? (
              <>
                <div>
                  <label className="text-sm text-gray-500 mb-2 block">Enter your username</label>
                  <input
                    type="text"
                    placeholder="Username"
                    value={resetUsername}
                    onChange={(e) => setResetUsername(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-green-600 text-white py-2 rounded-md cursor-pointer hover:bg-green-700 transition duration-300"
                >
                  Continue
                </button>
              </>
            ) : (
              <>
                <div>
                  <label className="text-sm text-gray-500 mb-2 block">Enter new password</label>
                  <input
                    type="password"
                    placeholder="New password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-blue-600 text-white py-2 rounded-md cursor-pointer hover:bg-blue-700 transition duration-300"
                >
                  Reset Password
                </button>
              </>
            )}

            {error && <p className="text-sm text-red-600">{error}</p>}

            <button
              type="button"
              onClick={() => setForgotMode(false)}
              className="w-full mt-2 bg-gray-700 text-white py-2 rounded-md cursor-pointer hover:bg-gray-800 transition duration-300"
            >
              Back to Login
            </button>
          </form>
        )}

        <button
          onClick={() => navigate('/')}
          className="w-full cursor-pointer mt-4 bg-gray-700 text-white py-2 rounded-md hover:bg-gray-800 transition duration-300"
        >
          Back to Home
        </button>

        {role === 'User' && !forgotMode && (
          <p className="text-sm text-gray-600 mt-6">
            Don't have an account?{' '}
            <span
              onClick={() => navigate('/signup')}
              className="text-green-600 cursor-pointer hover:underline"
            >
              Sign Up
            </span>
          </p>
        )}
      </div>
    </div>
  );
};

export default SignIn;