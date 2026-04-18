import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingCart, ArrowLeft, CreditCard } from 'lucide-react';
import { useCart, useUser } from '../store/context';
import { ordersApi } from '../api';
import { EmptyState, Modal } from '../components/UI';
import toast from 'react-hot-toast';

export default function CartPage() {
  const { cart, removeItem, updateQty, clearCart, total, count } = useCart();
  const { user } = useUser();
  const navigate = useNavigate();

  const [placing, setPlacing] = useState(false);
  const [showUserModal, setShowUserModal] = useState(false);
  const [guestUserId, setGuestUserId] = useState('');
  const [lastOrder, setLastOrder] = useState(null);

  const handlePlaceOrder = async (userId) => {
    setPlacing(true);
    try {
      const items = cart.map((c) => ({ item_id: c.item.item_id, quantity: c.quantity }));
      const res = await ordersApi.place({ user_id: parseInt(userId), items });
      setLastOrder(res.data);
      clearCart();
      toast.success('🎉 Order placed successfully!');
    } catch (err) {
      toast.error(err.message || 'Failed to place order');
    } finally {
      setPlacing(false);
      setShowUserModal(false);
    }
  };

  const onCheckout = () => {
    if (cart.length === 0) return toast.error('Cart is empty');
    if (user) {
      handlePlaceOrder(user.user_id);
    } else {
      setShowUserModal(true);
    }
  };

  if (lastOrder) {
    return (
      <div className="page">
        <div className="container">
          <div style={{ maxWidth: 560, margin: '60px auto', textAlign: 'center' }}>
            <div style={{ fontSize: 80, marginBottom: 20 }}>🎉</div>
            <h1 style={{ fontSize: 32, fontWeight: 900, marginBottom: 12 }}>Order Placed!</h1>
            <p className="text-muted" style={{ marginBottom: 24 }}>
              Order #{lastOrder.order.order_id} has been placed. Total: ${lastOrder.total.toFixed(2)}
            </p>
            <div className="card" style={{ marginBottom: 24 }}>
              <div className="flex justify-between mb-4" style={{ marginBottom: 12 }}>
                <span className="text-muted">Order ID</span>
                <span className="font-bold">#{lastOrder.order.order_id}</span>
              </div>
              <div className="flex justify-between mb-4" style={{ marginBottom: 12 }}>
                <span className="text-muted">Status</span>
                <span className="badge badge-placed">Placed</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Amount</span>
                <span className="font-bold price">${lastOrder.total.toFixed(2)}</span>
              </div>
            </div>
            <div className="flex gap-4 justify-center" style={{ justifyContent: 'center' }}>
              <button className="btn btn-primary" onClick={() => navigate(`/orders/${lastOrder.order.order_id}`)} id="view-order-btn">
                📦 Track Order
              </button>
              <button className="btn btn-secondary" onClick={() => navigate('/')} id="continue-shopping-btn">
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container">
        <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: 20 }} id="back-btn">
          <ArrowLeft size={16} /> Back
        </button>

        <div className="page-header">
          <h1 className="page-title">🛒 Your <span>Cart</span></h1>
          <p className="page-subtitle">{count} item{count !== 1 ? 's' : ''} selected</p>
        </div>

        {cart.length === 0 ? (
          <EmptyState
            icon="🛒"
            title="Your cart is empty"
            subtitle="Browse restaurants to add delicious food"
            action={<button className="btn btn-primary" onClick={() => navigate('/')} id="browse-restaurants-btn">🍽️ Browse Restaurants</button>}
          />
        ) : (
          <div className="sidebar-layout">
            {/* Cart Items */}
            <div style={{ gridColumn: '1 / -1', maxWidth: 720 }}>
              <div className="card">
                {/* Group by restaurant */}
                {(() => {
                  const grouped = {};
                  cart.forEach((c) => {
                    const key = c.restaurantId;
                    if (!grouped[key]) grouped[key] = { name: c.restaurantName, items: [] };
                    grouped[key].items.push(c);
                  });
                  return Object.entries(grouped).map(([rId, group]) => (
                    <div key={rId} style={{ marginBottom: 20 }}>
                      <div className="section-title" style={{ fontSize: 16, marginBottom: 12, color: 'var(--brand-from)' }}>
                        🏪 {group.name}
                      </div>
                      {group.items.map(({ item, quantity }) => (
                        <div key={item.item_id} className="cart-item">
                          <div style={{ flex: 1 }}>
                            <div className="font-semibold">{item.name}</div>
                            <div className="text-muted text-sm">${parseFloat(item.price).toFixed(2)} each</div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button className="qty-btn" onClick={() => updateQty(item.item_id, quantity - 1)} id={`cart-minus-${item.item_id}`}>
                              <Minus size={12} />
                            </button>
                            <span className="qty-display">{quantity}</span>
                            <button className="qty-btn" onClick={() => updateQty(item.item_id, quantity + 1)} id={`cart-plus-${item.item_id}`}>
                              <Plus size={12} />
                            </button>
                          </div>
                          <div className="font-bold" style={{ minWidth: 70, textAlign: 'right' }}>
                            ${(parseFloat(item.price) * quantity).toFixed(2)}
                          </div>
                          <button className="btn btn-danger btn-sm" style={{ marginLeft: 8 }} onClick={() => removeItem(item.item_id)} id={`remove-${item.item_id}`}>
                            <Trash2 size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  ));
                })()}

                {/* Summary */}
                <div className="cart-summary">
                  <div className="flex justify-between text-muted text-sm mb-4" style={{ marginBottom: 8 }}>
                    <span>Subtotal</span><span>${total.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-muted text-sm mb-4" style={{ marginBottom: 8 }}>
                    <span>Delivery fee</span><span className="price">Free</span>
                  </div>
                  <div className="divider" />
                  <div className="cart-total">
                    <span>Total</span>
                    <span className="cart-total-amount">${total.toFixed(2)}</span>
                  </div>
                  <button
                    className="btn btn-primary btn-lg w-full"
                    style={{ width: '100%', marginTop: 16, justifyContent: 'center' }}
                    onClick={onCheckout}
                    disabled={placing}
                    id="place-order-btn"
                  >
                    <CreditCard size={18} />
                    {placing ? 'Placing Order...' : 'Place Order'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* User ID Modal for guests */}
        {showUserModal && (
          <Modal title="Enter User ID" onClose={() => setShowUserModal(false)}>
            <p className="text-muted text-sm mb-4" style={{ marginBottom: 16 }}>
              Enter your User ID to place an order. Don't have one? <button className="btn btn-ghost btn-sm" onClick={() => navigate('/login')}>Create account</button>
            </p>
            <div className="form-group mb-4" style={{ marginBottom: 16 }}>
              <label className="form-label">User ID</label>
              <input
                className="form-input"
                type="number"
                min="1"
                placeholder="e.g. 1"
                value={guestUserId}
                onChange={(e) => setGuestUserId(e.target.value)}
                id="guest-user-id-input"
              />
            </div>
            <div className="flex gap-2" style={{ justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost" onClick={() => setShowUserModal(false)} id="cancel-modal-btn">Cancel</button>
              <button
                className="btn btn-primary"
                disabled={!guestUserId || placing}
                onClick={() => handlePlaceOrder(guestUserId)}
                id="confirm-order-btn"
              >
                {placing ? 'Placing...' : 'Place Order'}
              </button>
            </div>
          </Modal>
        )}
      </div>
    </div>
  );
}
