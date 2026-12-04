import './BrokerTable.css';

export default function BrokerTable({ brokers = [] }) {
  const renderStars = (rating) => {
    const stars = [];
    const r = Math.round(rating || 0);
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span key={i} className={`broker-star ${i <= r ? 'broker-star--filled' : ''}`}>
          ★
        </span>
      );
    }
    return stars;
  };

  if (!brokers.length) {
    return (
      <div className="empty-state">
        <div className="empty-state__icon">🤝</div>
        <h3 className="empty-state__title">No Brokers Found</h3>
        <p className="empty-state__text">There are no brokers available at the moment.</p>
      </div>
    );
  }

  return (
    <div className="broker-table-wrap">
      <table className="broker-table" role="table" aria-label="Broker directory">
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">Phone</th>
            <th scope="col">Email</th>
            <th scope="col">Area</th>
            <th scope="col">Rating</th>
          </tr>
        </thead>
        <tbody>
          {brokers.map((broker, i) => (
            <tr key={broker.id || i} className="animate-fade-in-up" style={{ animationDelay: `${i * 0.05}s` }}>
              <td>
                <div className="broker-table__name">
                  <div className="broker-table__avatar">
                    {(broker.name || '?')[0].toUpperCase()}
                  </div>
                  <span>{broker.name}</span>
                </div>
              </td>
              <td>
                <a href={`tel:${broker.phone}`} className="broker-table__link" aria-label={`Call ${broker.name}`}>
                  📞 {broker.phone}
                </a>
              </td>
              <td>
                <a href={`mailto:${broker.email}`} className="broker-table__link" aria-label={`Email ${broker.name}`}>
                  {broker.email}
                </a>
              </td>
              <td>{broker.area || '—'}</td>
              <td>
                <div className="broker-table__rating">
                  {renderStars(broker.rating)}
                  <span className="broker-table__rating-num">
                    {broker.rating ? Number(broker.rating).toFixed(1) : '—'}
                  </span>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
