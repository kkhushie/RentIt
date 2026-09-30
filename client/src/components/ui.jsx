import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { imageUrl } from '../api/client.js';
import { STATUS_INFO } from '../utils/format.js';
import { Inbox, AlertTriangle, Package, Star, ArrowLeft, ArrowRight, X } from 'lucide-react';

export function Spinner({ label = 'Loading…' }) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-16" role="status" aria-live="polite">
      <span className="h-9 w-9 animate-spin rounded-full border-[3px] border-line border-t-gold-dark" />
      <span className="text-ink-soft">{label}</span>
    </div>
  );
}

export function EmptyState({ icon: Icon = Inbox, title, children, action }) {
  return (
    <div className="flex flex-col items-center gap-1 px-4 py-14 text-center">
      <div className="mb-2 grid h-16 w-16 place-items-center rounded-full bg-cream-dim text-gold-dark" aria-hidden>
        <Icon className="h-8 w-8" strokeWidth={1.75} />
      </div>
      <h3 className="text-lg font-bold text-ink">{title}</h3>
      {children && <p className="max-w-sm text-ink-soft">{children}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center gap-1 px-4 py-14 text-center">
      <div className="mb-2 grid h-16 w-16 place-items-center rounded-full bg-danger-soft text-danger" aria-hidden>
        <AlertTriangle className="h-8 w-8" strokeWidth={1.75} />
      </div>
      <h3 className="text-lg font-bold text-ink">Couldn't load this</h3>
      <p className="max-w-sm text-ink-soft">{message}</p>
      {onRetry && (
        <button className="btn btn-outline mt-3" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function StatusBadge({ status }) {
  const info = STATUS_INFO[status] || { label: status, tone: 'grey' };
  return (
    <span className={`badge badge-${info.tone}`} title={info.hint}>
      {info.label}
    </span>
  );
}

/** Product image with a graceful placeholder when missing or broken. */
export function ProductImage({ src, alt, className = '' }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setFailed(false);
  }, [src]);
  if (!src || failed) {
    return (
      <div
        className={`grid place-items-center bg-[repeating-linear-gradient(45deg,#dfece9,#dfece9_10px,#cfe4e0_10px,#cfe4e0_20px)] text-3xl ${className}`}
        aria-label={alt}
      >
        <Package className="h-10 w-10 text-ink-soft/60" strokeWidth={1.5} aria-hidden />
      </div>
    );
  }
  return (
    <img
      className={`object-cover ${className}`}
      src={imageUrl(src)}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

export function Avatar({ user, size = 40 }) {
  const [failed, setFailed] = useState(false);
  const initials = (user?.name || '?')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  if (user?.avatar && !failed) {
    return (
      <img
        className="shrink-0 rounded-full object-cover"
        style={{ width: size, height: size }}
        src={imageUrl(user.avatar)}
        alt={user.name}
        onError={() => setFailed(true)}
      />
    );
  }
  return (
    <span
      className="grid shrink-0 place-items-center rounded-full bg-gold font-bold text-espresso"
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      {initials}
    </span>
  );
}

export function Stars({ value = 0, count }) {
  const rounded = Math.round(value);
  return (
    <span className="inline-flex items-center gap-0.5 whitespace-nowrap align-middle" aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`h-4 w-4 ${n <= rounded ? 'fill-[#e0a21b] text-[#e0a21b]' : 'fill-line text-line'}`}
          aria-hidden
        />
      ))}
      {count !== undefined && <span className="text-sm text-ink-soft"> ({count})</span>}
    </span>
  );
}

export function StarInput({ value, onChange }) {
  return (
    <div className="flex gap-1" role="radiogroup" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          className={`p-0 text-3xl leading-none transition ${n <= value ? 'text-[#e0a21b]' : 'text-line hover:text-gold-light'}`}
          onClick={() => onChange(n)}
          aria-label={`${n} star${n > 1 ? 's' : ''}`}
        >
          <Star className="h-8 w-8" fill="currentColor" aria-hidden />
        </button>
      ))}
    </div>
  );
}

export function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;
  return (
    <nav className="mt-7 flex items-center justify-center gap-4" aria-label="Pagination">
      <button className="btn btn-outline btn-sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        <ArrowLeft className="h-4 w-4" aria-hidden /> Prev
      </button>
      <span className="text-ink-soft">
        Page {page} of {pages}
      </span>
      <button className="btn btn-outline btn-sm" disabled={page >= pages} onClick={() => onChange(page + 1)}>
        Next <ArrowRight className="h-4 w-4" aria-hidden />
      </button>
    </nav>
  );
}

export function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div
      className="fixed inset-0 z-[100] grid place-items-center bg-ink/55 p-4 backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-surface p-6 shadow-lift"
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-xl font-bold text-ink">{title}</h3>
          <button className="rounded-full p-1.5 text-lg hover:bg-ink/5" onClick={onClose} aria-label="Close">
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  return children;
}

export function GuestRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Spinner />;
  if (user) return <Navigate to={location.state?.from || '/dashboard'} replace />;
  return children;
}

export function Field({ label, error, hint, children }) {
  return (
    <label className="mb-3.5 block min-w-0">
      <span className="field-label">{label}</span>
      {children}
      {hint && !error && <span className="field-hint">{hint}</span>}
      {error && <span className="field-error">{error}</span>}
    </label>
  );
}

export function BackLink({ to, children }) {
  return (
    <Link to={to} className="mb-4 inline-flex items-center gap-1.5 font-medium text-ink-soft hover:text-gold-dark">
      <ArrowLeft className="h-4 w-4" aria-hidden /> {children}
    </Link>
  );
}
