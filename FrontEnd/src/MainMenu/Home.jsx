import React from 'react';
import { useNavigate } from 'react-router-dom';

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 font-[Inter]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero */}
        <div className="text-center py-20">
          <h1 className="text-5xl md:text-6xl font-bold text-green-600 mb-6">
            Welcome to Order Management System
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-10">
            Streamline your business operations with our powerful yet intuitive order management platform.
          </p>
          <div className="py-16 text-center border-t border-gray-200 mt-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">Ready to Optimize Your Order Management?</h2>
          <p className="text-xl text-gray-600 mb-2 max-w-3xl mx-auto">
            Join thousands of businesses that have streamlined their operations with our system.
          </p>
        </div>
          <button
            onClick={() => navigate('/signup')}
            className="bg-green-600 hover:bg-green-700 text-white text-lg cursor-pointer font-semibold py-3 px-8 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 ease-in-out focus:outline-none focus:ring-4 focus:ring-green-300"
          >
            Get Started
          </button>
        </div>

        {/* Features */}
        <div className="py-16">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-12">Key Features</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                title: 'Order Processing',
                desc: 'Easily manage orders from receipt to fulfillment with automated workflows.',
              },
              {
                title: 'Inventory Management',
                desc: 'Track stock levels and manage multiple warehouses from a single dashboard.',
              },
              {
                title: 'Analytics & Reporting',
                desc: 'Gain valuable insights with customizable reports and visual analytics.',
              },
            ].map((feature, idx) => (
              <div
                key={idx}
                className="bg-white p-8 rounded-2xl shadow-md hover:shadow-xl transition-shadow border-t-4 border-green-500"
              >
                <h3 className="text-2xl font-semibold text-green-600 mb-4">{feature.title}</h3>
                <p className="text-gray-600">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
