import { Routes, Route } from 'react-router-dom';
import { CartProvider, UserProvider } from './store/context';
import Navbar from './components/Navbar';
import HomePage       from './pages/HomePage';
import RestaurantPage from './pages/RestaurantPage';
import CartPage       from './pages/CartPage';
import OrdersPage     from './pages/OrdersPage';
import AdminPage      from './pages/AdminPage';
import DeliveryPage   from './pages/DeliveryPage';
import LoginPage      from './pages/LoginPage';

export default function App() {
  return (
    <UserProvider>
      <CartProvider>
        <div className="layout">
          <Navbar />
          <main className="main-content">
            <Routes>
              <Route path="/"                      element={<HomePage />} />
              <Route path="/restaurant/:id"        element={<RestaurantPage />} />
              <Route path="/cart"                  element={<CartPage />} />
              <Route path="/orders"                element={<OrdersPage />} />
              <Route path="/orders/:id"            element={<OrdersPage />} />
              <Route path="/admin"                 element={<AdminPage />} />
              <Route path="/delivery"              element={<DeliveryPage />} />
              <Route path="/login"                 element={<LoginPage />} />
            </Routes>
          </main>
        </div>
      </CartProvider>
    </UserProvider>
  );
}
