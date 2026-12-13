import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { search } from '../api/search.api';
import SearchResults from '../components/search/SearchResults';
import '../styles/search.css';

export default function Search() {
  const [searchParams] = useSearchParams();

  const query = (searchParams.get('q') || '').trim();

  const [activeTab, setActiveTab] = useState('communities');
  const [result, setResult] = useState(null);

  const currentResult =
    result?.query === query ? result : null;

  const communities = currentResult?.communities || [];
  const users = currentResult?.users || [];
  const error = currentResult?.error || '';

  const loading = Boolean(query) && !currentResult;

  useEffect(() => {
    if (!query) return;

    let ignore = false;

    search(query)
      .then((data) => {
        if (!ignore) {
          setResult({
            query,
            communities: data.communities,
            users: data.users,
            error: '',
          });
        }
      })
      .catch((err) => {
        if (!ignore) {
          setResult({
            query,
            communities: [],
            users: [],
            error: err.message || 'Failed to search.',
          });
        }
      });

    return () => {
      ignore = true;
    };
  }, [query]);

  return (
    <div className="search-page">
      <h1>
        {query
          ? `Search results for "${query}"`
          : 'Search Reddit'}
      </h1>

      {!query && (
        <p className="search-status">
          Enter a keyword in the search bar to get started.
        </p>
      )}

      {loading && (
        <p className="search-status">
          Searching...
        </p>
      )}

      {error && (
        <p className="search-error" role="alert">
          {error}
        </p>
      )}

      {query && !loading && !error && (
        <>
          <div className="search-tabs">
            <button
              type="button"
              className={`search-tab ${
                activeTab === 'communities' ? 'active' : ''
              }`}
              aria-pressed={activeTab === 'communities'}
              onClick={() => setActiveTab('communities')}
            >
              Communities ({communities.length})
            </button>

            <button
              type="button"
              className={`search-tab ${
                activeTab === 'users' ? 'active' : ''
              }`}
              aria-pressed={activeTab === 'users'}
              onClick={() => setActiveTab('users')}
            >
              People ({users.length})
            </button>
          </div>

          <SearchResults
            communities={communities}
            users={users}
            activeTab={activeTab}
          />
        </>
      )}
    </div>
  );
}