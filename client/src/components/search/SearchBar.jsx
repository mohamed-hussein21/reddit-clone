import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { search } from '../../api/search.api';
import { useDebounce } from '../../hooks/useDebounce';
import '../../styles/search.css';

export default function SearchBar() {
  const navigate = useNavigate();
  const searchRef = useRef(null);

  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [result, setResult] = useState(null);

  const trimmedQuery = query.trim();
  const debouncedQuery = useDebounce(trimmedQuery, 300);

  const currentResult =
    result?.query === trimmedQuery ? result : null;

  const communities = currentResult?.communities || [];
  const users = currentResult?.users || [];
  const error = currentResult?.error || '';

  const loading =
    Boolean(trimmedQuery) && !currentResult;

  useEffect(() => {
    if (!debouncedQuery) return;

    let ignore = false;

    search(debouncedQuery)
      .then((data) => {
        if (!ignore) {
          setResult({
            query: debouncedQuery,
            communities: data.communities,
            users: data.users,
            error: '',
          });
        }
      })
      .catch((err) => {
        if (!ignore) {
          setResult({
            query: debouncedQuery,
            communities: [],
            users: [],
            error: err.message || 'Search failed.',
          });
        }
      });

    return () => {
      ignore = true;
    };
  }, [debouncedQuery]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (!searchRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);

    return () => {
      document.removeEventListener(
        'mousedown',
        handleOutsideClick
      );
    };
  }, []);

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!trimmedQuery) return;

    setIsOpen(false);

    navigate(
      `/search?q=${encodeURIComponent(trimmedQuery)}`
    );
  };

  return (
    <div className="search-bar" ref={searchRef}>
      <form onSubmit={handleSubmit}>
        <input
          type="search"
          placeholder="Search Reddit"
          aria-label="Search Reddit"
          value={query}
          maxLength={100}
          onChange={(event) => {
            setQuery(event.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              setIsOpen(false);
            }
          }}
        />
      </form>

      {isOpen && trimmedQuery && (
        <div className="search-dropdown">
          {loading && (
            <p className="search-status">Searching...</p>
          )}

          {error && (
            <p className="search-error" role="alert">
              {error}
            </p>
          )}

          {!loading && !error && (
            <>
              {communities.length > 0 && (
                <div className="search-suggestion-group">
                  <h4>Communities</h4>

                  {communities.slice(0, 5).map((community) => (
                    <Link
                      key={community._id}
                      to={`/r/${community.name}`}
                      className="search-suggestion"
                      onClick={() => setIsOpen(false)}
                    >
                      <span>r/{community.name}</span>
                      <small>{community.type}</small>
                    </Link>
                  ))}
                </div>
              )}

              {users.length > 0 && (
                <div className="search-suggestion-group">
                  <h4>Users</h4>

                  {users.slice(0, 5).map((user) => (
                    <Link
                      key={user._id}
                      to={`/user/${user.username}`}
                      className="search-suggestion"
                      onClick={() => setIsOpen(false)}
                    >
                      <span>u/{user.username}</span>
                    </Link>
                  ))}
                </div>
              )}

              {communities.length === 0 &&
                users.length === 0 && (
                  <p className="search-status">
                    No results found.
                  </p>
                )}

              <Link
                className="search-view-all"
                to={`/search?q=${encodeURIComponent(trimmedQuery)}`}
                onClick={() => setIsOpen(false)}
              >
                View all results for "{trimmedQuery}"
              </Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}