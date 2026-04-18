import { NavLink, useNavigate } from 'react-router-dom';
import { ShoppingCart, Home, UtensilsCrossed, ClipboardList, LayoutDashboard, Truck, User } from 'lucide-react';
import { useCart } from '../store/context';
import { useUser } from '../store/context';

export default function Navbar() {
  const { count } = useCart();
  const { user, logout } = useUser();
  const navigate = useNavigate();

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" className="navbar-logo">
          <div className="logo-icon">🍔</div>
          <span className="logo-text">FoodRush</span>
        </NavLink>

        <div className="navbar-nav">
          <NavLink to="/" end className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <Home size={16} /> Home
          </NavLink>
          <NavLink to="/orders" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <ClipboardList size={16} /> Orders
          </NavLink>
          <NavLink to="/admin" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <LayoutDashboard size={16} /> Admin
          </NavLink>
          <NavLink to="/delivery" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <Truck size={16} /> Delivery
          </NavLink>

          <button className="nav-cart-badge" onClick={() => navigate('/cart')} id="nav-cart-btn">
            <ShoppingCart size={16} /> Cart
            {count > 0 && <span className="cart-count">{count}</span>}
          </button>

          {user ? (
            <button
              className="btn btn-ghost btn-sm"
              onClick={logout}
              style={{ marginLeft: 8 }}
              id="logout-btn"
            >
              <User size={14} /> {user.name.split(' ')[0]}
            </button>
          ) : (
            <button
              className="btn btn-primary btn-sm"
              onClick={() => navigate('/login')}
              style={{ marginLeft: 8 }}
              id="login-btn"
            >
              Sign In
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
