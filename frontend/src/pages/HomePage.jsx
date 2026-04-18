import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, ChevronRight, Star, Clock } from 'lucide-react';
import { restaurantsApi } from '../api';
import { Spinner, EmptyState } from '../components/UI';

const EMOJI_MAP = ['🍕', '🍛', '🍔', '🍣', '🥡', '🌮', '🍜', '🥩'];

export default function HomePage() {
  const [restaurants, setRestaurants] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const navigate = useNavigate();
  const limit = 12;

  useEffect(() => {
    const t = setTimeout(() => fetchRestaurants(), 300);
    return () => clearTimeout(t);
  }, [search, page]);

  const fetchRestaurants = async () => {
    setLoading(true);
    try {
      const res = await restaurantsApi.getAll({ search, page, limit });
      setRestaurants(res.data);
      setTotal(res.total);
    } catch {
      setRestaurants([]);
    } finally {
      setLoading(false);
    }
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="page">
      <div className="container">
        {/* Hero */}
        <div className="hero">
          <div className="hero-content">
            <div className="hero-eyebrow">⚡ Fast Delivery Guaranteed</div>
            <h1 className="hero-title">
              Delicious Food,<br />
              <span className="gradient-text">Delivered Fast</span>
            </h1>
            <p className="hero-desc">
              Order from your favourite restaurants and track your delivery in real-time. 
              Fresh food, lightning-fast service.
            </p>
            <div className="hero-actions">
              <button className="btn btn-primary btn-lg" onClick={() => document.getElementById('restaurants-section').scrollIntoView({ behavior: 'smooth' })} id="browse-btn">
                🍽️ Browse Restaurants
              </button>
              <button className="btn btn-secondary btn-lg" onClick={() => navigate('/orders')} id="track-btn">
                📦 Track Orders
              </button>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid-3 mb-8" style={{ marginBottom: 40 }}>
          {[
            { icon: '🏪', label: `${total} Restaurants`, sub: 'Ready to serve' },
            { icon: '⚡', label: '15–30 min', sub: 'Average delivery' },
            { icon: '🛡️', label: '100% Safe', sub: 'Secure payments' },
          ].map((s) => (
            <div key={s.label} className="card" style={{ textAlign: 'center', padding: '20px' }}>
              <div style={{ fontSize: 36, marginBottom: 8 }}>{s.icon}</div>
              <div style={{ fontWeight: 800, fontSize: 18 }}>{s.label}</div>
              <div className="text-muted text-sm">{s.sub}</div>
            </div>
          ))}
        </div>

        {/* Restaurants Section */}
        <div id="restaurants-section">
          <div className="flex items-center justify-between mb-6" style={{ flexWrap: 'wrap', gap: 12 }}>
            <div className="page-header" style={{ margin: 0 }}>
              <h2 className="page-title" style={{ fontSize: 24 }}>
                <span>Restaurants</span> Near You
              </h2>
              <p className="page-subtitle">{total} restaurants available</p>
            </div>
            <div className="search-bar" style={{ minWidth: 280, flex: '0 0 auto' }}>
              <Search size={16} />
              <input
                id="restaurant-search"
                placeholder="Search restaurants or cuisines..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              />
            </div>
          </div>

          {loading ? (
            <Spinner />
          ) : restaurants.length === 0 ? (
            <EmptyState
              icon="🔍"
              title="No restaurants found"
              subtitle={search ? `No results for "${search}"` : 'No restaurants available'}
              action={search && <button className="btn btn-secondary" onClick={() => setSearch('')}>Clear search</button>}
            />
          ) : (
            <div className="grid-auto">
              {restaurants.map((r, i) => (
                <div
                  key={r.restaurant_id}
                  className="restaurant-card"
                  onClick={() => navigate(`/restaurant/${r.restaurant_id}`)}
                  id={`restaurant-card-${r.restaurant_id}`}
                >
                  <div className="restaurant-card-image">
                    <span style={{ position: 'relative', zIndex: 1 }}>
                      {EMOJI_MAP[i % EMOJI_MAP.length]}
                    </span>
                  </div>
                  <div className="restaurant-card-body">
                    <div className="restaurant-card-name">{r.name}</div>
                    <div className="restaurant-card-location">
                      <MapPin size={12} style={{ color: 'var(--brand-from)', flexShrink: 0 }} />
                      {r.location}
                    </div>
                    <div className="flex items-center justify-between mt-4" style={{ marginTop: 12 }}>
                      <div className="flex gap-2 items-center text-sm text-muted">
                        <Star size={13} style={{ color: '#f59e0b', fill: '#f59e0b' }} />
                        4.{Math.floor(Math.random() * 9 + 1)}
                        <span>·</span>
                        <Clock size={13} />
                        {15 + (i * 5) % 20} min
                      </div>
                      <ChevronRight size={16} style={{ color: 'var(--brand-from)' }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination">
              <button className="page-btn" disabled={page === 1} onClick={() => setPage(p => p - 1)}>‹</button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  className={`page-btn ${p === page ? 'active' : ''}`}
                  onClick={() => setPage(p)}
                  id={`page-btn-${p}`}
                >{p}</button>
              ))}
              <button className="page-btn" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>›</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
