import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usersApi } from '../api';
import { useUser } from '../store/context';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [tab, setTab]   = useState('signin');
  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '', userId: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useUser();
  const navigate  = useNavigate();

  const handleSignIn = async () => {
    if (!form.userId) return toast.error('Enter a User ID');
    setLoading(true);
    try {
      const res = await usersApi.getById(form.userId);
      login(res.data);
      toast.success(`Welcome back, ${res.data.name}! 👋`);
      navigate('/');
    } catch {
      toast.error('User not found. Check your ID or create an account.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async () => {
    if (!form.name || !form.email) return toast.error('Name and email are required');
    setLoading(true);
    try {
      const res = await usersApi.create({ name: form.name, email: form.email, phone: form.phone, address: form.address });
      login(res.data);
      toast.success(`Account created! Welcome, ${res.data.name}! 🎉`);
      navigate('/');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="container">
        <div style={{ maxWidth: 440, margin: '40px auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <div style={{ fontSize: 56, marginBottom: 12 }}>🍔</div>
            <h1 style={{ fontSize: 28, fontWeight: 900 }}>Welcome to <span className="gradient-text">FoodRush</span></h1>
            <p className="text-muted">Sign in to order your favourite food</p>
          </div>

          <div className="tabs" style={{ width: '100%', marginBottom: 24 }}>
            <button className={`tab ${tab === 'signin' ? 'active' : ''}`} onClick={() => setTab('signin')} style={{ flex: 1 }} id="signin-tab">Sign In</button>
            <button className={`tab ${tab === 'signup' ? 'active' : ''}`} onClick={() => setTab('signup')} style={{ flex: 1 }} id="signup-tab">Sign Up</button>
          </div>

          <div className="card">
            {tab === 'signin' ? (
              <div className="stack">
                <p className="text-muted text-sm">Enter your User ID to access your account. New? Create an account.</p>
                <div className="form-group">
                  <label className="form-label">User ID</label>
                  <input
                    className="form-input"
                    type="number"
                    min="1"
                    placeholder="e.g. 1"
                    value={form.userId}
                    onChange={(e) => setForm({ ...form, userId: e.target.value })}
                    id="signin-userid-input"
                  />
                </div>
                <button className="btn btn-primary btn-lg w-full" style={{ width: '100%', justifyContent: 'center', marginTop: 8 }} onClick={handleSignIn} disabled={loading} id="signin-btn">
                  {loading ? 'Signing In...' : '→ Sign In'}
                </button>
              </div>
            ) : (
              <div className="stack">
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Name *</label>
                    <input className="form-input" placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} id="signup-name-input" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email *</label>
                    <input className="form-input" type="email" placeholder="you@email.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} id="signup-email-input" />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Phone</label>
                    <input className="form-input" placeholder="+1-555-0100" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} id="signup-phone-input" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Address</label>
                    <input className="form-input" placeholder="Your delivery address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} id="signup-address-input" />
                  </div>
                </div>
                <button className="btn btn-primary btn-lg w-full" style={{ width: '100%', justifyContent: 'center', marginTop: 8 }} onClick={handleSignUp} disabled={loading} id="signup-btn">
                  {loading ? 'Creating Account...' : '🎉 Create Account'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
