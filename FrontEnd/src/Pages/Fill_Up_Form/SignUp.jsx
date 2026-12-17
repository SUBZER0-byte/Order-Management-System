import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const apiURL = 'http://localhost:80/OrderManagementSystem/BackEnd/AdminData/user.php?action=';

const SignUp = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!username || !email || !password) {
      setError('All fields are required.');
      return;
    }

    try {
      const response = await axios.post(`${apiURL}signup`, {
        username,
        email,
        password,
      });

      if (response.data.type === 'success') {
        navigate('/signin');
      } else {
        setError(response.data.message);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to connect to server. Please try again later.');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white shadow-lg rounded-xl p-10 w-full max-w-md border border-gray-200">
        <h1 className="text-3xl text-center font-bold text-gray-800 mb-2">Sign Up</h1>
        <p className="text-sm text-center text-gray-500 mb-8">Enter your credentials to continue</p>

        <form className="space-y-5" onSubmit={handleSubmit}>
          <label className="text-sm text-gray-500">Please enter a valid username</label>
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            required
          />

          <label className="text-sm text-gray-500">Please enter a valid email</label>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            required
          />

          <label className="text-sm text-gray-500">Please enter a valid password</label>
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            required
          />

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex items-center space-x-2">
            <input type="checkbox" className="form-checkbox text-green-600" />
            <label className="text-sm text-gray-600">Remember me</label>
          </div>

          <button
            type="submit"
            className="w-full bg-green-600 text-white py-2 rounded-md hover:bg-green-700 transition duration-300"
          >
            Sign Up
          </button>
        </form>

        <button
          onClick={() => navigate('/')}
          className="w-full mt-4 bg-gray-700 text-white py-2 rounded-md hover:bg-gray-800 transition duration-300"
        >
          Back to Home
        </button>

        <p className="text-sm text-gray-600 mt-6">
          Already have an account?{' '}
          <span
            onClick={() => navigate('/signin')}
            className="text-green-600 cursor-pointer hover:underline"
          >
            Sign In
          </span>
        </p>
      </div>
    </div>
  );
};

export default SignUp;
