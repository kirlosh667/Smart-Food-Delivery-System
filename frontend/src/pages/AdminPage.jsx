import { useState, useEffect } from 'react';
import { Plus, X } from 'lucide-react';
import {
  restaurantsApi, menuApi, ordersApi, usersApi, paymentsApi
} from '../api';
import { StatusBadge, Spinner, EmptyState, Modal, StatCard } from '../components/UI';
import toast from 'react-hot-toast';

const TABS = ['Overview', 'Restaurants', 'Menu Items', 'Orders', 'Users'];

export default function AdminPage() {
  const [tab, setTab] = useState('Overview');

  // Overview stats
  const [stats, setStats] = useState({ orders: 0, restaurants: 0, users: 0, revenue: 0 });

  // Restaurants
  const [restaurants, setRestaurants] = useState([]);
  const [rLoading, setRLoading] = useState(false);
  const [rForm, setRForm] = useState({ name: '', location: '' });
  const [showRForm, setShowRForm] = useState(false);

  // Menu Items
  const [menuItems, setMenuItems] = useState([]);
  const [mLoading, setMLoading] = useState(false);
  const [mForm, setMForm] = useState({ restaurant_id: '', name: '', price: '', availability: true });
  const [showMForm, setShowMForm] = useState(false);

  // Orders
  const [orders, setOrders] = useState([]);
  const [oLoading, setOLoading] = useState(false);

  // Users
  const [users, setUsers] = useState([]);
  const [uLoading, setULoading] = useState(false);
  const [uForm, setUForm] = useState({ name: '', email: '', phone: '', address: '' });
  const [showUForm, setShowUForm] = useState(false);
  const [payments, setPayments] = useState([]);

  useEffect(() => { loadAll(); }, []);

  const loadAll = async () => {
    try {
      const [r, o, u] = await Promise.all([
        restaurantsApi.getAll({ limit: 100 }),
        ordersApi.getAll({ limit: 100 }),
        usersApi.getAll({ limit: 100 }),
      ]);
      setRestaurants(r.data);
      setOrders(o.data);
      setUsers(u.data);
      const rev = o.data.reduce((s, o2) => s + parseFloat(o2.amount || 0), 0);
      setStats({ orders: o.total, restaurants: r.total, users: u.total, revenue: rev });
    } catch { /**/ }
  };

  useEffect(() => {
    if (tab === 'Orders') {
      setOLoading(true);
      ordersApi.getAll({ limit: 100 })
        .then((r) => setOrders(r.data))
        .finally(() => setOLoading(false));
      paymentsApi.getAll({ limit: 100 })
        .then((r) => setPayments(r.data))
        .catch(() => {});
    }
    if (tab === 'Restaurants') {
      setRLoading(true);
      restaurantsApi.getAll({ limit: 100 }).then((r) => { setRestaurants(r.data); setRLoading(false); });
    }
    if (tab === 'Menu Items') {
      setMLoading(true);
      restaurantsApi.getAll({ limit: 100 }).then((r) => {
        setRestaurants(r.data);
        // load all menu items across restaurants
        Promise.all(r.data.map((rest) => menuApi.getByRestaurant(rest.restaurant_id)
          .then((mr) => mr.data).catch(() => [])))
          .then((arrays) => { setMenuItems(arrays.flat()); setMLoading(false); });
      });
    }
    if (tab === 'Users') {
      setULoading(true);
      usersApi.getAll({ limit: 100 }).then((r) => { setUsers(r.data); setULoading(false); });
    }
  }, [tab]);

  const createRestaurant = async () => {
    if (!rForm.name || !rForm.location) return toast.error('Fill all fields');
    try {
      await restaurantsApi.create(rForm);
      toast.success('Restaurant added!');
      setRForm({ name: '', location: '' }); setShowRForm(false);
      restaurantsApi.getAll({ limit: 100 }).then((r) => setRestaurants(r.data));
    } catch (err) { toast.error(err.message); }
  };

  const createMenuItem = async () => {
    if (!mForm.restaurant_id || !mForm.name || !mForm.price) return toast.error('Fill all fields');
    try {
      await menuApi.create({ ...mForm, restaurant_id: parseInt(mForm.restaurant_id), price: parseFloat(mForm.price) });
      toast.success('Menu item added!');
      setMForm({ restaurant_id: '', name: '', price: '', availability: true }); setShowMForm(false);
    } catch (err) { toast.error(err.message); }
  };

  const createUser = async () => {
    if (!uForm.name || !uForm.email) return toast.error('Name and email required');
    try {
      await usersApi.create(uForm);
      toast.success('User created!');
      setUForm({ name: '', email: '', phone: '', address: '' }); setShowUForm(false);
      usersApi.getAll({ limit: 100 }).then((r) => setUsers(r.data));
    } catch (err) { toast.error(err.message); }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      await ordersApi.updateStatus(orderId, status);
      toast.success('Status updated!');
      ordersApi.getAll({ limit: 100 }).then((r) => setOrders(r.data));
    } catch (err) { toast.error(err.message); }
  };

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">⚙️ Admin <span>Panel</span></h1>
          <p className="page-subtitle">Manage your food delivery platform</p>
        </div>

        {/* Tabs */}
        <div className="tabs">
          {TABS.map((t) => (
            <button key={t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)} id={`tab-${t.replace(' ', '-').toLowerCase()}`}>{t}</button>
          ))}
        </div>

        {/* ── Overview ── */}
        {tab === 'Overview' && (
          <div>
            <div className="stats-grid">
              <StatCard icon="🏪" iconBg="rgba(249,115,22,0.15)" value={stats.restaurants} label="Restaurants" />
              <StatCard icon="📦" iconBg="rgba(99,102,241,0.15)" value={stats.orders} label="Total Orders" />
              <StatCard icon="👥" iconBg="rgba(20,184,166,0.15)" value={stats.users} label="Users" />
              <StatCard icon="💰" iconBg="rgba(34,197,94,0.15)" value={`$${stats.revenue.toFixed(0)}`} label="Revenue" />
            </div>
            <div className="grid-2">
              <div>
                <h2 className="section-title">Recent Orders</h2>
                <div className="stack">
                  {orders.slice(0, 5).map((o) => (
                    <div key={o.order_id} className="card" style={{ padding: '14px 16px' }}>
                      <div className="flex justify-between items-center">
                        <div>
                          <div className="font-semibold">Order #{o.order_id}</div>
                          <div className="text-muted text-sm">{o.user_name}</div>
                        </div>
                        <div className="flex gap-2 items-center">
                          <span className="price">${parseFloat(o.amount || 0).toFixed(2)}</span>
                          <StatusBadge status={o.status} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h2 className="section-title">Restaurants</h2>
                <div className="stack">
                  {restaurants.slice(0, 5).map((r) => (
                    <div key={r.restaurant_id} className="card" style={{ padding: '14px 16px' }}>
                      <div className="font-semibold">{r.name}</div>
                      <div className="text-muted text-sm">📍 {r.location}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Restaurants ── */}
        {tab === 'Restaurants' && (
          <div>
            <div className="flex justify-between items-center mb-6" style={{ marginBottom: 20 }}>
              <h2 className="section-title" style={{ margin: 0 }}>🏪 Restaurants ({restaurants.length})</h2>
              <button className="btn btn-primary" onClick={() => setShowRForm(true)} id="add-restaurant-btn">
                <Plus size={16} /> Add Restaurant
              </button>
            </div>
            {rLoading ? <Spinner /> : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr><th>#</th><th>Name</th><th>Location</th><th>Created</th></tr>
                  </thead>
                  <tbody>
                    {restaurants.map((r) => (
                      <tr key={r.restaurant_id}>
                        <td>{r.restaurant_id}</td>
                        <td><strong>{r.name}</strong></td>
                        <td className="text-muted">{r.location}</td>
                        <td className="text-muted text-sm">{new Date(r.created_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {showRForm && (
              <Modal title="Add Restaurant" onClose={() => setShowRForm(false)}>
                <div className="stack">
                  <div className="form-group">
                    <label className="form-label">Name</label>
                    <input className="form-input" placeholder="Restaurant name" value={rForm.name} onChange={(e) => setRForm({ ...rForm, name: e.target.value })} id="restaurant-name-input" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Location</label>
                    <input className="form-input" placeholder="Address" value={rForm.location} onChange={(e) => setRForm({ ...rForm, location: e.target.value })} id="restaurant-location-input" />
                  </div>
                  <div className="flex gap-2" style={{ justifyContent: 'flex-end' }}>
                    <button className="btn btn-ghost" onClick={() => setShowRForm(false)}>Cancel</button>
                    <button className="btn btn-primary" onClick={createRestaurant} id="save-restaurant-btn">Save</button>
                  </div>
                </div>
              </Modal>
            )}
          </div>
        )}

        {/* ── Menu Items ── */}
        {tab === 'Menu Items' && (
          <div>
            <div className="flex justify-between items-center mb-6" style={{ marginBottom: 20 }}>
              <h2 className="section-title" style={{ margin: 0 }}>🍽️ Menu Items ({menuItems.length})</h2>
              <button className="btn btn-primary" onClick={() => setShowMForm(true)} id="add-menu-btn">
                <Plus size={16} /> Add Item
              </button>
            </div>
            {mLoading ? <Spinner /> : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr><th>#</th><th>Name</th><th>Restaurant</th><th>Price</th><th>Available</th></tr>
                  </thead>
                  <tbody>
                    {menuItems.map((item) => (
                      <tr key={item.item_id}>
                        <td>{item.item_id}</td>
                        <td><strong>{item.name}</strong></td>
                        <td className="text-muted">{item.restaurant_name || `R#${item.restaurant_id}`}</td>
                        <td className="price">${parseFloat(item.price).toFixed(2)}</td>
                        <td>{item.availability ? <span className="badge badge-available">Yes</span> : <span className="badge badge-failed">No</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {showMForm && (
              <Modal title="Add Menu Item" onClose={() => setShowMForm(false)}>
                <div className="stack">
                  <div className="form-group">
                    <label className="form-label">Restaurant</label>
                    <select className="form-select" value={mForm.restaurant_id} onChange={(e) => setMForm({ ...mForm, restaurant_id: e.target.value })} id="menu-restaurant-select">
                      <option value="">Select restaurant</option>
                      {restaurants.map((r) => <option key={r.restaurant_id} value={r.restaurant_id}>{r.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Item Name</label>
                    <input className="form-input" placeholder="e.g. Margherita Pizza" value={mForm.name} onChange={(e) => setMForm({ ...mForm, name: e.target.value })} id="menu-item-name-input" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Price ($)</label>
                    <input className="form-input" type="number" min="0" step="0.01" placeholder="12.99" value={mForm.price} onChange={(e) => setMForm({ ...mForm, price: e.target.value })} id="menu-item-price-input" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Available</label>
                    <select className="form-select" value={mForm.availability} onChange={(e) => setMForm({ ...mForm, availability: e.target.value === 'true' })} id="menu-availability-select">
                      <option value="true">Yes</option>
                      <option value="false">No</option>
                    </select>
                  </div>
                  <div className="flex gap-2" style={{ justifyContent: 'flex-end' }}>
                    <button className="btn btn-ghost" onClick={() => setShowMForm(false)}>Cancel</button>
                    <button className="btn btn-primary" onClick={createMenuItem} id="save-menu-btn">Add Item</button>
                  </div>
                </div>
              </Modal>
            )}
          </div>
        )}

        {/* ── Orders ── */}
        {tab === 'Orders' && (
          <div>
            <h2 className="section-title">📦 All Orders</h2>
            {oLoading ? <Spinner /> : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr><th>ID</th><th>Customer</th><th>Status</th><th>Payment</th><th>Amount</th><th>Date</th><th>Action</th></tr>
                  </thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o.order_id}>
                        <td>#{o.order_id}</td>
                        <td>{o.user_name || `User ${o.user_id}`}</td>
                        <td><StatusBadge status={o.status} /></td>
                        <td><StatusBadge status={o.payment_status || 'PENDING'} /></td>
                        <td className="price">${parseFloat(o.amount || 0).toFixed(2)}</td>
                        <td className="text-sm text-muted">{new Date(o.created_at).toLocaleDateString()}</td>
                        <td>
                          <select
                            className="form-select"
                            style={{ padding: '4px 8px', fontSize: 12 }}
                            defaultValue={o.status}
                            onChange={(e) => updateOrderStatus(o.order_id, e.target.value)}
                            id={`status-select-${o.order_id}`}
                          >
                            {['PLACED','PREPARING','OUT_FOR_DELIVERY','DELIVERED'].map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ── Users ── */}
        {tab === 'Users' && (
          <div>
            <div className="flex justify-between items-center mb-6" style={{ marginBottom: 20 }}>
              <h2 className="section-title" style={{ margin: 0 }}>👥 Users ({users.length})</h2>
              <button className="btn btn-primary" onClick={() => setShowUForm(true)} id="add-user-btn">
                <Plus size={16} /> Add User
              </button>
            </div>
            {uLoading ? <Spinner /> : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr><th>ID</th><th>Name</th><th>Email</th><th>Phone</th><th>Address</th></tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.user_id}>
                        <td>{u.user_id}</td>
                        <td><strong>{u.name}</strong></td>
                        <td className="text-muted">{u.email}</td>
                        <td className="text-muted">{u.phone || '—'}</td>
                        <td className="text-muted text-sm" style={{ maxWidth: 200 }}>{u.address || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {showUForm && (
              <Modal title="Add User" onClose={() => setShowUForm(false)}>
                <div className="stack">
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Name</label>
                      <input className="form-input" placeholder="Full name" value={uForm.name} onChange={(e) => setUForm({ ...uForm, name: e.target.value })} id="user-name-input" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Email</label>
                      <input className="form-input" type="email" placeholder="email@example.com" value={uForm.email} onChange={(e) => setUForm({ ...uForm, email: e.target.value })} id="user-email-input" />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Phone</label>
                      <input className="form-input" placeholder="+1-555-0100" value={uForm.phone} onChange={(e) => setUForm({ ...uForm, phone: e.target.value })} id="user-phone-input" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Address</label>
                      <input className="form-input" placeholder="Street address" value={uForm.address} onChange={(e) => setUForm({ ...uForm, address: e.target.value })} id="user-address-input" />
                    </div>
                  </div>
                  <div className="flex gap-2" style={{ justifyContent: 'flex-end' }}>
                    <button className="btn btn-ghost" onClick={() => setShowUForm(false)}>Cancel</button>
                    <button className="btn btn-primary" onClick={createUser} id="save-user-btn">Create User</button>
                  </div>
                </div>
              </Modal>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
