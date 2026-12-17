import React from 'react';
import { useNavigate } from 'react-router-dom';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 text-center">
      <h1 className="text-8xl font-bold text-gray-800 mb-2">404</h1>
      <h2 className="text-4xl font-semibold text-gray-600 mt-0 mb-4">Page Not Found</h2>
      <p className="text-xl text-gray-600 max-w-md mb-8">
        We couldn't find the page you were looking for. It might have
        been moved, deleted, or never existed.
      </p>
      <button
        onClick={() => navigate('/')}
        className="px-6 py-3 bg-green-500 hover:bg-green-600 cursor-pointer text-white font-medium rounded-lg transition-colors duration-300"
      >
        Back to Home
      </button>
    </div>
  );
};

export default NotFound;