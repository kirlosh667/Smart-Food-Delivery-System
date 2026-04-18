import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Plus, Minus, ShoppingCart } from 'lucide-react';
import { restaurantsApi } from '../api';
import { useCart } from '../store/context';
import { Spinner, EmptyState } from '../components/UI';
import toast from 'react-hot-toast';

export default function RestaurantPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { cart, addItem, updateQty } = useCart();
  const [restaurant, setRestaurant] = useState(null);
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [rRes, mRes] = await Promise.all([
          restaurantsApi.getById(id),
          restaurantsApi.getMenu(id),
        ]);
        setRestaurant(rRes.data);
        setMenu(mRes.data);
      } catch {
        toast.error('Failed to load restaurant');
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const getCartQty = (itemId) => {
    const entry = cart.find((c) => c.item.item_id === itemId);
    return entry ? entry.quantity : 0;
  };

  const handleAdd = (item) => {
    addItem(item, restaurant);
    toast.success(`${item.name} added to cart!`, { icon: '🛒' });
  };

  if (loading) return <div className="page"><div className="container"><Spinner /></div></div>;
  if (!restaurant) return <div className="page"><div className="container"><EmptyState icon="🏪" title="Restaurant not found" /></div></div>;

  const cartItems = cart.filter((c) => c.restaurantId === parseInt(id));
  const cartTotal = cartItems.reduce((sum, c) => sum + parseFloat(c.item.price) * c.quantity, 0);

  return (
    <div className="page">
      <div className="container">
        {/* Back */}
        <button className="btn btn-ghost btn-sm mb-6" onClick={() => navigate(-1)} id="back-btn" style={{ marginBottom: 20 }}>
          <ArrowLeft size={16} /> Back
        </button>

        {/* Restaurant Header */}
        <div className="card mb-6 glow-orange" style={{ marginBottom: 24, padding: '28px', background: 'linear-gradient(135deg, rgba(249,115,22,0.1), rgba(239,68,68,0.05))' }}>
          <div className="flex items-center gap-4">
            <div style={{ fontSize: 64, lineHeight: 1 }}>🍽️</div>
            <div style={{ flex: 1 }}>
              <h1 style={{ fontSize: 28, fontWeight: 900, marginBottom: 6 }}>{restaurant.name}</h1>
              <div className="flex items-center gap-2 text-muted">
                <MapPin size={14} style={{ color: 'var(--brand-from)' }} />
                <span>{restaurant.location}</span>
              </div>
              <div className="flex gap-2 mt-2" style={{ marginTop: 8 }}>
                <span className="badge badge-available">Open Now</span>
                <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{menu.length} items</span>
              </div>
            </div>
            {cartItems.length > 0 && (
              <button className="btn btn-primary" onClick={() => navigate('/cart')} id="view-cart-btn">
                <ShoppingCart size={16} />
                View Cart · ${cartTotal.toFixed(2)}
              </button>
            )}
          </div>
        </div>

        <div className="sidebar-layout">
          {/* Menu */}
          <div style={{ gridColumn: '1 / -1' }}>
            <h2 className="section-title">📋 Menu</h2>
            {menu.length === 0 ? (
              <EmptyState icon="🍽️" title="No menu items yet" subtitle="Check back soon!" />
            ) : (
              <div className="stack">
                {menu.map((item) => {
                  const qty = getCartQty(item.item_id);
                  return (
                    <div
                      key={item.item_id}
                      className={`menu-item ${!item.availability ? 'menu-item-unavailable' : ''}`}
                      id={`menu-item-${item.item_id}`}
                    >
                      <div className="menu-item-info">
                        <div className="menu-item-name">{item.name}</div>
                        {!item.availability && (
                          <span className="badge badge-failed" style={{ marginTop: 4 }}>Unavailable</span>
                        )}
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="menu-item-price">${parseFloat(item.price).toFixed(2)}</div>
                        {item.availability && (
                          <div className="menu-item-actions">
                            {qty > 0 ? (
                              <>
                                <button
                                  className="qty-btn"
                                  onClick={() => updateQty(item.item_id, qty - 1)}
                                  id={`minus-${item.item_id}`}
                                >
                                  <Minus size={14} />
                                </button>
                                <span className="qty-display">{qty}</span>
                                <button
                                  className="qty-btn"
                                  onClick={() => handleAdd(item)}
                                  id={`plus-${item.item_id}`}
                                >
                                  <Plus size={14} />
                                </button>
                              </>
                            ) : (
                              <button
                                className="btn btn-primary btn-sm"
                                onClick={() => handleAdd(item)}
                                id={`add-${item.item_id}`}
                              >
                                <Plus size={14} /> Add
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Floating cart button */}
        {cartItems.length > 0 && (
          <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 50 }}>
            <button
              className="btn btn-primary btn-lg glow-orange"
              onClick={() => navigate('/cart')}
              id="floating-cart-btn"
            >
              <ShoppingCart size={18} />
              Go to Cart · {cartItems.reduce((s, c) => s + c.quantity, 0)} items · ${cartTotal.toFixed(2)}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
