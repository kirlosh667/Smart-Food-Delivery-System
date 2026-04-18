export function StatusBadge({ status }) {
  const map = {
    PLACED:          { label: 'Placed',           cls: 'badge-placed' },
    PREPARING:       { label: 'Preparing',         cls: 'badge-preparing' },
    OUT_FOR_DELIVERY:{ label: 'Out for Delivery',  cls: 'badge-out' },
    DELIVERED:       { label: 'Delivered',         cls: 'badge-delivered' },
    PENDING:         { label: 'Pending',           cls: 'badge-pending' },
    COMPLETED:       { label: 'Completed',         cls: 'badge-completed' },
    FAILED:          { label: 'Failed',            cls: 'badge-failed' },
    AVAILABLE:       { label: 'Available',         cls: 'badge-available' },
    BUSY:            { label: 'Busy',              cls: 'badge-busy' },
  };
  const entry = map[status] || { label: status, cls: '' };
  return <span className={`badge ${entry.cls}`}>{entry.label}</span>;
}

export function Spinner({ size = 40 }) {
  return (
    <div className="loading-center">
      <div className="spinner" style={{ width: size, height: size }} />
      <span>Loading...</span>
    </div>
  );
}

export function EmptyState({ icon = '📭', title, subtitle, action }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">{icon}</div>
      <h3>{title}</h3>
      {subtitle && <p>{subtitle}</p>}
      {action}
    </div>
  );
}

export function Modal({ title, onClose, children }) {
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">{title}</h2>
          <button className="modal-close" onClick={onClose} id="modal-close-btn">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function OrderStepper({ status }) {
  const steps = ['PLACED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'];
  const labels = ['Placed', 'Preparing', 'Out for Delivery', 'Delivered'];
  const icons  = ['📋', '👨‍🍳', '🛵', '✅'];
  const current = steps.indexOf(status);

  return (
    <div>
      <div className="tracking-stepper">
        {steps.map((step, i) => (
          <div key={step} className="tracking-step" style={{ flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <div className={`step-circle ${i < current ? 'done' : i === current ? 'active' : ''}`}>
                {icons[i]}
              </div>
              {i < steps.length - 1 && (
                <div className={`step-line ${i < current ? 'done' : ''}`} />
              )}
            </div>
            <div className={`step-label ${i === current ? 'active' : ''}`}
              style={{ color: i === current ? 'var(--brand-from)' : i < current ? 'var(--accent-green)' : 'var(--text-muted)' }}>
              {labels[i]}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function StatCard({ icon, iconBg, value, label }) {
  return (
    <div className="stat-card">
      <div className="stat-icon" style={{ background: iconBg }}>{icon}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}
