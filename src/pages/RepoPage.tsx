import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getRepo, getRepoIssues } from '../api/github';
import { RepoCardSkeleton, IssueCardSkeleton } from '../components/Skeleton';
import { ErrorMessage } from '../components/ErrorMessage';
import { useFavoritesContext } from '../context/FavoritesContext';
import { useState } from 'react';
import './RepoPage.css';

const ISSUES_PER_PAGE = 10;

export function RepoPage() {
  const { owner, repo } = useParams<{ owner: string; repo: string }>();
  const [issuesPage, setIssuesPage] = useState(1);
  const { isFavorite, addFavorite, removeFavorite } = useFavoritesContext();
  const fullName = owner && repo ? `${owner}/${repo}` : '';

  const {
    data: repoData,
    isLoading: repoLoading,
    isError: repoError,
    error: repoErrorObj,
    refetch: refetchRepo,
  } = useQuery({
    queryKey: ['repo', owner, repo],
    queryFn: () => getRepo(owner!, repo!),
    enabled: !!owner && !!repo,
    staleTime: 5 * 60 * 1000,
  });

  const {
    data: issues = [],
    isLoading: issuesLoading,
    isError: issuesError,
    error: issuesErrorObj,
    refetch: refetchIssues,
  } = useQuery({
    queryKey: ['repoIssues', owner, repo, issuesPage],
    queryFn: () => getRepoIssues(owner!, repo!, issuesPage, ISSUES_PER_PAGE),
    enabled: !!owner && !!repo,
    staleTime: 2 * 60 * 1000,
  });

  if (!owner || !repo) {
    return (
      <div className="repo-page">
        <ErrorMessage message="Repository not found" />
      </div>
    );
  }

  if (repoLoading || repoError) {
    return (
      <div className="repo-page">
        <Link to={`/user/${owner}`} className="back-link">← Back to user</Link>
        {repoLoading && <RepoCardSkeleton />}
        {repoError && (
          <ErrorMessage
            message={repoErrorObj instanceof Error ? repoErrorObj.message : 'Failed to load repo'}
            onRetry={() => refetchRepo()}
          />
        )}
      </div>
    );
  }

  if (!repoData) return null;

  return (
    <div className="repo-page">
      <Link to={`/user/${owner}`} className="back-link">← Back to user</Link>

      <section className="repo-header">
        <div className="repo-header-top">
          <h1>{repoData.full_name}</h1>
          <button
            type="button"
            className={`favorite-btn ${isFavorite(fullName) ? 'active' : ''}`}
            onClick={() =>
              isFavorite(fullName)
                ? removeFavorite(fullName)
                : addFavorite(owner, repo)
            }
            title={isFavorite(fullName) ? 'Remove from favorites' : 'Add to favorites'}
          >
            ★ {isFavorite(fullName) ? 'Favorited' : 'Add to favorites'}
          </button>
        </div>
        {repoData.description && (
          <p className="repo-description">{repoData.description}</p>
        )}
        <div className="repo-stats">
          <span>⭐ {repoData.stargazers_count}</span>
          <span>🍴 {repoData.forks_count}</span>
          <span>📋 {repoData.open_issues_count} open issues</span>
          {repoData.language && <span>{repoData.language}</span>}
        </div>
        <a
          href={repoData.html_url}
          target="_blank"
          rel="noopener noreferrer"
          className="repo-link"
        >
          View on GitHub →
        </a>
      </section>

      <section className="repo-issues">
        <h2>Open Issues</h2>

        {issuesLoading && (
          <div className="issue-list">
            {Array.from({ length: 5 }).map((_, i) => (
              <IssueCardSkeleton key={i} />
            ))}
          </div>
        )}

        {issuesError && (
          <ErrorMessage
            message={issuesErrorObj instanceof Error ? issuesErrorObj.message : 'Failed to load issues'}
            onRetry={() => refetchIssues()}
          />
        )}

        {!issuesLoading && !issuesError && (
          <>
            <div className="issue-list">
              {issues
                .filter((issue) => !issue.html_url.includes('/pull/'))
                .map((issue) => (
                  <div key={issue.id} className="issue-card">
                    <a
                      href={issue.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="issue-title"
                    >
                      #{issue.number} {issue.title}
                    </a>
                    <div className="issue-meta">
                      <img
                        src={issue.user.avatar_url}
                        alt={issue.user.login}
                        className="issue-avatar"
                      />
                      <span>{issue.user.login}</span>
                      <span>•</span>
                      <span>{new Date(issue.created_at).toLocaleDateString()}</span>
                      {issue.comments > 0 && (
                        <>
                          <span>•</span>
                          <span>{issue.comments} comments</span>
                        </>
                      )}
                    </div>
                  </div>
                ))}
            </div>

            {issues.filter((i) => !i.html_url.includes('/pull/')).length === 0 &&
              issues.length === 0 && (
                <p className="no-issues">No open issues</p>
              )}

            {issues.filter((i) => !i.html_url.includes('/pull/')).length > 0 && (
              <div className="pagination">
                <button
                  type="button"
                  disabled={issuesPage <= 1}
                  onClick={() => setIssuesPage((p) => p - 1)}
                >
                  Previous
                </button>
                <span>Page {issuesPage}</span>
                <button
                  type="button"
                  disabled={issues.length < ISSUES_PER_PAGE}
                  onClick={() => setIssuesPage((p) => p + 1)}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
