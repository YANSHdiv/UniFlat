import { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import ListingCard from '../components/ListingCard';
import FilterBar from '../components/FilterBar';
import Loader from '../components/Loader';
import { DEFAULT_PAGE_SIZE } from '../utils/constants';
import './ListingsPage.css';

export default function ListingsPage() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    search: '',
    gender_pref: '',
    min_price: '',
    max_price: '',
    listing_type: '',
  });

  const fetchListings = useCallback(async (pageNum = 1, replace = true) => {
    if (pageNum === 1) setLoading(true);
    else setLoadingMore(true);

    try {
      const params = { page: pageNum, limit: DEFAULT_PAGE_SIZE };
      if (filters.search) params.search = filters.search;
      if (filters.gender_pref) params.gender_pref = filters.gender_pref;
      if (filters.min_price) params.min_price = filters.min_price;
      if (filters.max_price) params.max_price = filters.max_price;
      if (filters.listing_type) params.listing_type = filters.listing_type;

      const res = await api.get('/listings', { params });
      // API returns { data: { listings: [...], pagination: {...} } }
      const resData = res.data || {};
      const items = resData.listings ?? (Array.isArray(resData) ? resData : []);
      const pagination = resData.pagination;

      if (replace) {
        setListings(items);
      } else {
        setListings((prev) => [...prev, ...items]);
      }
      setHasMore(
        pagination ? pageNum < pagination.totalPages : items.length >= DEFAULT_PAGE_SIZE
      );
    } catch {
      // silent
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [filters]);

  useEffect(() => {
    setPage(1);
    fetchListings(1, true);
  }, [filters]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchListings(nextPage, false);
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      gender_pref: '',
      min_price: '',
      max_price: '',
      listing_type: '',
    });
  };

  return (
    <div className="page listings-page">
      <div className="container">
        <div className="listings-page__header animate-fade-in-up">
          <h1>Browse Listings</h1>
          <p className="text-muted">Find your next home near JECRC University</p>
        </div>

        <FilterBar filters={filters} onChange={setFilters} onClear={clearFilters} />

        {loading ? (
          <Loader variant="skeleton" count={6} />
        ) : listings.length === 0 ? (
          <div className="empty-state animate-fade-in">
            <div className="empty-state__icon">🏠</div>
            <h3 className="empty-state__title">No Listings Found</h3>
            <p className="empty-state__text">
              Try adjusting your filters or check back later.
            </p>
            <button className="btn btn--secondary" onClick={clearFilters}>
              Clear Filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid--3">
              {listings.map((listing, i) => (
                <div key={listing.id} style={{ animationDelay: `${(i % 6) * 0.08}s` }}>
                  <ListingCard listing={listing} />
                </div>
              ))}
            </div>

            {hasMore && (
              <div className="listings-page__load-more">
                <button
                  className="btn btn--secondary btn--lg"
                  onClick={loadMore}
                  disabled={loadingMore}
                >
                  {loadingMore ? 'Loading...' : 'Load More Listings'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
