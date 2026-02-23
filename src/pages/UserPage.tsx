import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getUser, getUserRepos } from '../api/github';
import { ProfileSkeleton, RepoCardSkeleton } from '../components/Skeleton';
import { ErrorMessage } from '../components/ErrorMessage';
import { useFavoritesContext } from '../context/FavoritesContext';
import { useState } from 'react';
import './UserPage.css';

const REPOS_PER_PAGE = 10;

export function UserPage() {
  const { login } = useParams<{ login: string }>();
  const [repoPage, setRepoPage] = useState(1);
  const { isFavorite, addFavorite, removeFavorite } = useFavoritesContext();

  const {
    data: user,
    isLoading: userLoading,
    isError: userError,
    error: userErrorObj,
    refetch: refetchUser,
  } = useQuery({
    queryKey: ['user', login],
    queryFn: () => getUser(login!),
    enabled: !!login,
    staleTime: 5 * 60 * 1000,
  });

  const {
    data: repos = [],
    isLoading: reposLoading,
    isError: reposError,
    error: reposErrorObj,
    refetch: refetchRepos,
  } = useQuery({
    queryKey: ['userRepos', login, repoPage],
    queryFn: () => getUserRepos(login!, repoPage, REPOS_PER_PAGE),
    enabled: !!login,
    staleTime: 5 * 60 * 1000,
  });

  if (!login) {
    return (
      <div className="user-page">
        <ErrorMessage message="User not found" />
      </div>
    );
  }

  if (userLoading || userError) {
    return (
      <div className="user-page">
        <Link to="/" className="back-link">← Back to search</Link>
        {userLoading && <ProfileSkeleton />}
        {userError && (
          <ErrorMessage
            message={userErrorObj instanceof Error ? userErrorObj.message : 'Failed to load user'}
            onRetry={() => refetchUser()}
          />
        )}
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="user-page">
      <Link to="/" className="back-link">← Back to search</Link>

      <section className="user-profile">
        <img
          src={user.avatar_url}
          alt={user.login}
          className="user-profile-avatar"
        />
        <div className="user-profile-info">
          <h1>{user.name || user.login}</h1>
          <a
            href={user.html_url}
            target="_blank"
            rel="noopener noreferrer"
            className="user-profile-login"
          >
            @{user.login}
          </a>
          {user.bio && <p className="user-profile-bio">{user.bio}</p>}
          <div className="user-profile-stats">
            <span>{user.public_repos} repos</span>
            <span>{user.followers} followers</span>
            <span>{user.following} following</span>
          </div>
        </div>
      </section>

      <section className="user-repos">
        <h2>Repositories</h2>

        {reposLoading && (
          <div className="repo-list">
            {Array.from({ length: 5 }).map((_, i) => (
              <RepoCardSkeleton key={i} />
            ))}
          </div>
        )}

        {reposError && (
          <ErrorMessage
            message={reposErrorObj instanceof Error ? reposErrorObj.message : 'Failed to load repos'}
            onRetry={() => refetchRepos()}
          />
        )}

        {!reposLoading && !reposError && (
          <>
            <div className="repo-list">
              {repos.map((repo) => (
                <div key={repo.id} className="repo-card">
                  <div className="repo-card-header">
                    <Link
                      to={`/repo/${repo.owner.login}/${repo.name}`}
                      className="repo-card-name"
                    >
                      {repo.name}
                    </Link>
                    <button
                      type="button"
                      className={`favorite-btn ${isFavorite(repo.full_name) ? 'active' : ''}`}
                      onClick={() =>
                        isFavorite(repo.full_name)
                          ? removeFavorite(repo.full_name)
                          : addFavorite(repo.owner.login, repo.name)
                      }
                      title={isFavorite(repo.full_name) ? 'Remove from favorites' : 'Add to favorites'}
                    >
                      ★
                    </button>
                  </div>
                  {repo.description && (
                    <p className="repo-card-desc">{repo.description}</p>
                  )}
                  <div className="repo-card-meta">
                    <span>⭐ {repo.stargazers_count}</span>
                    <span>🍴 {repo.forks_count}</span>
                    {repo.language && <span>{repo.language}</span>}
                  </div>
                </div>
              ))}
            </div>

            <div className="pagination">
              <button
                type="button"
                disabled={repoPage <= 1}
                onClick={() => setRepoPage((p) => p - 1)}
              >
                Previous
              </button>
              <span>Page {repoPage}</span>
              <button
                type="button"
                disabled={repos.length < REPOS_PER_PAGE}
                onClick={() => setRepoPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
