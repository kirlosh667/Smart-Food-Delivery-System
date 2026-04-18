import { useState, useEffect } from 'react';
import { RefreshCw, CheckCircle } from 'lucide-react';
import { deliveriesApi, ordersApi } from '../api';
import { StatusBadge, Spinner, EmptyState, StatCard } from '../components/UI';
import toast from 'react-hot-toast';

const STATUS_FLOW = {
  PREPARING:       'OUT_FOR_DELIVERY',
  OUT_FOR_DELIVERY:'DELIVERED',
};

export default function DeliveryPage() {
  const [deliveries, setDeliveries] = useState([]);
  const [agents, setAgents]         = useState([]);
  const [loading, setLoading]       = useState(true);
  const [updating, setUpdating]     = useState(null);

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const [dRes, aRes] = await Promise.all([
        deliveriesApi.getAll({ limit: 50 }),
        deliveriesApi.getAgents(),
      ]);
      setDeliveries(dRes.data);
      setAgents(aRes.data);
    } catch {
      toast.error('Failed to load deliveries');
    } finally {
      setLoading(false);
    }
  };

  const advance = async (delivery) => {
    const next = STATUS_FLOW[delivery.order_status];
    if (!next) return;
    setUpdating(delivery.delivery_id);
    try {
      await deliveriesApi.updateStatus(delivery.delivery_id, next);
      toast.success(`Status updated to ${next.replace(/_/g, ' ')}`);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUpdating(null);
    }
  };

  const available = agents.filter((a) => a.status === 'AVAILABLE').length;
  const busy      = agents.filter((a) => a.status === 'BUSY').length;
  const delivered = deliveries.filter((d) => d.order_status === 'DELIVERED').length;
  const active    = deliveries.filter((d) => d.order_status !== 'DELIVERED').length;

  return (
    <div className="page">
      <div className="container">
        <div className="flex justify-between items-center mb-4" style={{ marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
          <div className="page-header" style={{ margin: 0 }}>
            <h1 className="page-title">🚴 Delivery <span>Dashboard</span></h1>
            <p className="page-subtitle">Manage live deliveries and agent assignments</p>
          </div>
          <button className="btn btn-secondary" onClick={load} id="refresh-btn">
            <RefreshCw size={15} /> Refresh
          </button>
        </div>

        {/* Stats */}
        <div className="stats-grid">
          <StatCard icon="📦" iconBg="rgba(99,102,241,0.15)"  value={active}    label="Active Deliveries" />
          <StatCard icon="✅" iconBg="rgba(34,197,94,0.15)"   value={delivered} label="Delivered Today" />
          <StatCard icon="🟢" iconBg="rgba(34,197,94,0.15)"   value={available} label="Agents Available" />
          <StatCard icon="🔴" iconBg="rgba(239,68,68,0.15)"   value={busy}      label="Agents Busy" />
        </div>

        <div className="sidebar-layout">
          {/* Deliveries */}
          <div>
            <h2 className="section-title">Live Deliveries</h2>
            {loading ? (
              <Spinner />
            ) : deliveries.length === 0 ? (
              <EmptyState icon="🛵" title="No deliveries yet" subtitle="Deliveries will appear here once assigned" />
            ) : (
              <div className="stack">
                {deliveries.map((d) => {
                  const next = STATUS_FLOW[d.order_status];
                  return (
                    <div key={d.delivery_id} className="card" id={`delivery-card-${d.delivery_id}`}>
                      <div className="flex justify-between items-center mb-4" style={{ marginBottom: 12 }}>
                        <div>
                          <div className="font-bold">Delivery #{d.delivery_id}</div>
                          <div className="text-sm text-muted">Order #{d.order_id}</div>
                        </div>
                        <StatusBadge status={d.order_status} />
                      </div>

                      <div className="flex gap-2 text-sm text-muted mb-4" style={{ marginBottom: 12 }}>
                        <span>🚴 {d.agent_name}</span>
                        <span>·</span>
                        <span>Assigned: {new Date(d.assigned_at).toLocaleTimeString()}</span>
                        {d.delivered_at && (
                          <>
                            <span>·</span>
                            <span>✅ {new Date(d.delivered_at).toLocaleTimeString()}</span>
                          </>
                        )}
                      </div>

                      {next && (
                        <button
                          className="btn btn-primary btn-sm"
                          disabled={updating === d.delivery_id}
                          onClick={() => advance(d)}
                          id={`advance-btn-${d.delivery_id}`}
                        >
                          {updating === d.delivery_id ? 'Updating...' : `→ Mark ${next.replace(/_/g, ' ')}`}
                        </button>
                      )}
                      {d.order_status === 'DELIVERED' && (
                        <span className="badge badge-delivered"><CheckCircle size={11} /> Completed</span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Agents Panel */}
          <div>
            <h2 className="section-title">Delivery Agents</h2>
            <div className="stack">
              {agents.map((a) => (
                <div key={a.agent_id} className="card" style={{ padding: '14px 16px' }} id={`agent-card-${a.agent_id}`}>
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-semibold">👤 {a.name}</div>
                      <div className="text-sm text-muted">Agent #{a.agent_id}</div>
                    </div>
                    <StatusBadge status={a.status} />
                  </div>
                </div>
              ))}
              {agents.length === 0 && <EmptyState icon="👥" title="No agents" subtitle="Add delivery agents to the system" />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
