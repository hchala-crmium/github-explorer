import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useDebounce } from '../hooks/useDebounce';
import { searchUsers } from '../api/github';
import { UserCardSkeleton } from '../components/Skeleton';
import { ErrorMessage } from '../components/ErrorMessage';
import type { GitHubUserSearchItem } from '../types/github';
import './SearchPage.css';

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryFromUrl = searchParams.get('q') ?? '';
  const [inputValue, setInputValue] = useState(queryFromUrl);
  const debouncedQuery = useDebounce(inputValue, 400);

  useEffect(() => {
    if (debouncedQuery) {
      setSearchParams({ q: debouncedQuery }, { replace: true });
    } else if (queryFromUrl && !debouncedQuery) {
      setSearchParams({}, { replace: true });
    }
  }, [debouncedQuery, setSearchParams, queryFromUrl]);

  useEffect(() => {
    setInputValue(queryFromUrl);
  }, [queryFromUrl]);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['searchUsers', debouncedQuery],
    queryFn: () => searchUsers(debouncedQuery),
    enabled: debouncedQuery.length >= 2,
    staleTime: 5 * 60 * 1000,
  });

  return (
    <div className="search-page">
      <header className="search-header">
        <h1>GitHub Explorer</h1>
        <div className="search-input-wrapper">
          <input
            type="search"
            placeholder="Search users..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            className="search-input"
            autoFocus
          />
        </div>
      </header>

      <main className="search-results">
        {!debouncedQuery && (
          <p className="search-hint">Enter at least 2 characters to search</p>
        )}

        {debouncedQuery.length < 2 && debouncedQuery.length > 0 && (
          <p className="search-hint">Type more to search</p>
        )}

        {isLoading && (
          <div className="user-grid">
            {Array.from({ length: 6 }).map((_, i) => (
              <UserCardSkeleton key={i} />
            ))}
          </div>
        )}

        {isError && (
          <ErrorMessage
            message={error instanceof Error ? error.message : 'Search failed'}
            onRetry={() => refetch()}
          />
        )}

        {data && !isLoading && !isError && (
          <>
            <p className="search-count">
              {data.total_count.toLocaleString()} user{data.total_count !== 1 ? 's' : ''} found
            </p>
            <div className="user-grid">
              {data.items.map((user: GitHubUserSearchItem) => (
                <Link
                  key={user.id}
                  to={`/user/${user.login}`}
                  className="user-card"
                >
                  <img
                    src={user.avatar_url}
                    alt={user.login}
                    className="user-card-avatar"
                  />
                  <span className="user-card-login">{user.login}</span>
                </Link>
              ))}
            </div>
            {data.items.length === 0 && (
              <p className="search-empty">No users found</p>
            )}
          </>
        )}
      </main>
    </div>
  );
}
