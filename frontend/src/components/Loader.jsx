import './Loader.css';

export default function Loader({ size = 'md', variant = 'spinner', count = 3 }) {
  if (variant === 'skeleton') {
    return (
      <div className="loader-skeleton" aria-label="Loading content" role="status">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="loader-skeleton__card">
            <div className="skeleton skeleton--image" />
            <div style={{ padding: '16px' }}>
              <div className="skeleton skeleton--title" />
              <div className="skeleton skeleton--text" />
              <div className="skeleton skeleton--text" style={{ width: '60%' }} />
            </div>
          </div>
        ))}
        <span className="sr-only">Loading...</span>
      </div>
    );
  }

  return (
    <div className={`loader loader--${size}`} role="status" aria-label="Loading">
      <div className="loader__spinner">
        <div className="loader__ring" />
        <div className="loader__ring loader__ring--inner" />
      </div>
      <span className="sr-only">Loading...</span>
    </div>
  );
}
