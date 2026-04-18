import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import { ordersApi, deliveriesApi, paymentsApi } from '../api';
import { StatusBadge, Spinner, EmptyState, OrderStepper } from '../components/UI';
import { useUser } from '../store/context';
import toast from 'react-hot-toast';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [userId, setUserId] = useState('');
  const [inputId, setInputId] = useState('');
  const { user } = useUser();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      setUserId(String(user.user_id));
      fetchOrders(user.user_id);
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchOrders = async (uid) => {
    setLoading(true);
    try {
      const res = await ordersApi.getAll({ limit: 50 });
      const filtered = uid ? res.data.filter((o) => o.user_id === parseInt(uid)) : res.data;
      setOrders(filtered);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const openDetail = async (orderId) => {
    setDetailLoading(true);
    try {
      const res = await ordersApi.getById(orderId);
      setSelected(res.data);
    } catch {
      toast.error('Failed to load order details');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleAssign = async (orderId) => {
    try {
      await deliveriesApi.assign(orderId);
      toast.success('Delivery agent assigned!');
      openDetail(orderId);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handlePay = async (orderId) => {
    try {
      await paymentsApi.process(orderId);
      toast.success('Payment completed!');
      openDetail(orderId);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">📦 Your <span>Orders</span></h1>
          <p className="page-subtitle">Track and manage your food orders</p>
        </div>

        {!user && (
          <div className="card mb-6" style={{ marginBottom: 24 }}>
            <p className="text-muted text-sm mb-4" style={{ marginBottom: 12 }}>Enter your User ID to view your orders:</p>
            <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
              <input
                className="form-input"
                style={{ maxWidth: 200 }}
                placeholder="User ID (e.g. 1)"
                value={inputId}
                onChange={(e) => setInputId(e.target.value)}
                id="user-id-input"
              />
              <button className="btn btn-primary" onClick={() => { setUserId(inputId); fetchOrders(inputId); }} id="load-orders-btn">
                Load Orders
              </button>
            </div>
          </div>
        )}

        <div className="sidebar-layout" style={{ gridTemplateColumns: selected ? '1fr 1fr' : '1fr' }}>
          {/* Orders List */}
          <div>
            <div className="flex justify-between items-center mb-4" style={{ marginBottom: 16 }}>
              <span className="font-semibold">{orders.length} order{orders.length !== 1 ? 's' : ''}</span>
              <button className="btn btn-ghost btn-sm" onClick={() => fetchOrders(userId || '')} id="refresh-orders-btn">
                <RefreshCw size={14} /> Refresh
              </button>
            </div>

            {loading ? (
              <Spinner />
            ) : orders.length === 0 ? (
              <EmptyState
                icon="📦"
                title="No orders found"
                subtitle={userId ? "You haven't placed any orders yet" : "Enter your User ID above"}
                action={<button className="btn btn-primary" onClick={() => navigate('/')} id="start-ordering-btn">🍽️ Start Ordering</button>}
              />
            ) : (
              <div className="stack">
                {orders.map((order) => (
                  <div
                    key={order.order_id}
                    className={`card card-clickable ${selected?.order_id === order.order_id ? 'glow-orange' : ''}`}
                    style={{ borderColor: selected?.order_id === order.order_id ? 'var(--brand-from)' : undefined }}
                    onClick={() => openDetail(order.order_id)}
                    id={`order-card-${order.order_id}`}
                  >
                    <div className="flex justify-between items-center mb-4" style={{ marginBottom: 10 }}>
                      <div>
                        <div className="font-bold">Order #{order.order_id}</div>
                        <div className="text-muted text-sm">
                          {new Date(order.created_at).toLocaleDateString()} · {order.user_name || `User ${order.user_id}`}
                        </div>
                      </div>
                      <StatusBadge status={order.status} />
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="price">${parseFloat(order.amount || 0).toFixed(2)}</span>
                      <StatusBadge status={order.payment_status || 'PENDING'} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Order Detail */}
          {selected && (
            <div>
              <div className="card" style={{ position: 'sticky', top: 'calc(var(--nav-h) + 24px)' }}>
                {detailLoading ? (
                  <Spinner size={32} />
                ) : (
                  <>
                    <div className="flex justify-between items-center mb-6" style={{ marginBottom: 20 }}>
                      <h2 style={{ fontWeight: 800, fontSize: 18 }}>Order #{selected.order_id}</h2>
                      <StatusBadge status={selected.status} />
                    </div>

                    <OrderStepper status={selected.status} />

                    <div className="divider" />

                    {/* Items */}
                    <h3 style={{ fontWeight: 700, marginBottom: 10, fontSize: 14 }}>🧾 Items</h3>
                    {selected.items?.map((item) => (
                      <div key={item.order_item_id} className="flex justify-between text-sm mb-4" style={{ marginBottom: 8 }}>
                        <span>{item.item_name} × {item.quantity}</span>
                        <span className="price">${(parseFloat(item.price) * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}

                    <div className="divider" />

                    {/* Payment */}
                    <div className="flex justify-between mb-4" style={{ marginBottom: 8 }}>
                      <span className="text-muted text-sm">Payment</span>
                      <StatusBadge status={selected.payment?.status || 'PENDING'} />
                    </div>
                    <div className="flex justify-between font-bold" style={{ marginBottom: 12 }}>
                      <span>Total</span>
                      <span className="price">${parseFloat(selected.payment?.amount || 0).toFixed(2)}</span>
                    </div>

                    {/* Delivery */}
                    {selected.delivery && (
                      <>
                        <div className="divider" />
                        <div className="text-sm text-muted">
                          <div>🚴 Agent: <strong>{selected.delivery.agent_name}</strong></div>
                          <div>Assigned: {new Date(selected.delivery.assigned_at).toLocaleTimeString()}</div>
                          {selected.delivery.delivered_at && (
                            <div>Delivered: {new Date(selected.delivery.delivered_at).toLocaleTimeString()}</div>
                          )}
                        </div>
                      </>
                    )}

                    {/* Actions */}
                    <div className="stack mt-4" style={{ marginTop: 16 }}>
                      {selected.status === 'PLACED' && !selected.delivery && (
                        <button className="btn btn-primary w-full" style={{ width: '100%', justifyContent: 'center' }} onClick={() => handleAssign(selected.order_id)} id="assign-delivery-btn">
                          🚴 Assign Delivery Agent
                        </button>
                      )}
                      {selected.payment?.status === 'PENDING' && (
                        <button className="btn btn-success w-full" style={{ width: '100%', justifyContent: 'center' }} onClick={() => handlePay(selected.order_id)} id="pay-btn">
                          💳 Complete Payment
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
