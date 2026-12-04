import { useState, useEffect } from 'react';
import api from '../utils/api';
import BrokerTable from '../components/BrokerTable';
import Loader from '../components/Loader';
import './BrokersPage.css';

export default function BrokersPage() {
  const [brokers, setBrokers] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchBrokers();
  }, []);

  useEffect(() => {
    if (!search.trim()) {
      setFiltered(brokers);
    } else {
      const q = search.toLowerCase();
      setFiltered(
        brokers.filter(
          (b) =>
            b.name?.toLowerCase().includes(q) ||
            b.area?.toLowerCase().includes(q) ||
            b.email?.toLowerCase().includes(q)
        )
      );
    }
  }, [search, brokers]);

  const fetchBrokers = async () => {
    try {
      const res = await api.get('/brokers');
      setBrokers(res.data || []);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page brokers-page">
      <div className="container">
        <div className="brokers-page__header animate-fade-in-up">
          <div>
            <h1>Broker Directory</h1>
            <p className="text-muted">Trusted local brokers near JECRC University</p>
          </div>
        </div>

        <div className="brokers-page__search glass-card glass-card--static animate-fade-in-up stagger-1">
          <span className="brokers-page__search-icon" aria-hidden="true">🔍</span>
          <input
            type="text"
            className="brokers-page__search-input"
            placeholder="Search by name, area, or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search brokers"
          />
        </div>

        <div className="animate-fade-in-up stagger-2">
          {loading ? (
            <Loader size="lg" />
          ) : (
            <BrokerTable brokers={filtered} />
          )}
        </div>
      </div>
    </div>
  );
}
