import React from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
} from 'react-router-dom';

/* Layout */
import MainLayout from './Layout/MainLayout';
import AdminLayout from './Layout/AdminLayout';
import UserLayout from './Layout/UserLayout';

/* Pages */
import Home from './MainMenu/Home';
import NotFound from './MainMenu/NotFound'; 

/* Fill Up Pages */
import SignIn from './Pages/Fill_Up_Form/SignIn';
import SignUp from './Pages/Fill_Up_Form/SignUp';

/* Admin */
import AdminDashboard from './Pages/Admin/AdminDashboard';
import Users from './Pages/Admin/Users';
import Products from './Pages/Admin/Products';
import Pricing from './Pages/Admin/Pricing';
import Orders from './Pages/Admin/Orders';
import Settings from './Pages/Admin/Settings';
import Tracking from './Pages/Admin/Tracking';
import Analytics from './Pages/Admin/Analytics';

/* User */
import UserDashboard from './Pages/User/UserDashboard';
import UserProduct from './Pages/User/UserProducts';
import UserCart from './Pages/User/UserCart';
import UserPayments from './Pages/User/UserPayments';
import UserOrder from './Pages/User/UserOrders';
import UserSettings from './Pages/User/UserSettings';

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path='/' element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path='signin' element={<SignIn />} />
          <Route path='signup' element={<SignUp />} />
        </Route>
        {/* Admin */}
        <Route path='/admin' element={<AdminLayout />}>
          <Route path='/admin/dashboard' element={<AdminDashboard />} />
          <Route path='/admin/users' element={<Users />} />
          <Route path='/admin/products' element={<Products />} />
          <Route path='/admin/pricing' element={<Pricing />} />
          <Route path='/admin/orders' element={<Orders />} />
          <Route path='/admin/settings' element={<Settings />} />
          <Route path='/admin/tracking' element={<Tracking />} />
          <Route path='/admin/analytics' element={<Analytics />} />
        </Route>
        {/* User */}
        <Route path='/user' element={<UserLayout />}>
          <Route path='/user/dashboard' element={<UserDashboard />} />
          <Route path='/user/products' element={<UserProduct />} />
          <Route path='/user/cart' element={<UserCart />} />
          <Route path='/user/payments' element={<UserPayments />} />
          <Route path='/user/orders' element={<UserOrder />} />
          <Route path='/user/settings' element={<UserSettings />} />
        </Route>
        <Route path='*' element={<NotFound />} />
      </Routes>
    </Router>
  )
}

export default App;
