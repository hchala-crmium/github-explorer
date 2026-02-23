import type {
  GitHubUser,
  GitHubUserSearchResponse,
  GitHubRepo,
  GitHubIssue,
  GitHubErrorResponse,
} from '../types/github';

const GITHUB_API = 'https://api.github.com';

async function fetchWithErrorHandling<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      Accept: 'application/vnd.github.v3+json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const errorData: GitHubErrorResponse = await response.json().catch(() => ({
      message: response.statusText,
    }));

    if (response.status === 403) {
      const rateLimitRemaining = response.headers.get('x-ratelimit-remaining');
      if (rateLimitRemaining === '0') {
        throw new Error(
          'GitHub API rate limit exceeded. Please try again later.'
        );
      }
    }

    if (response.status === 404) {
      throw new Error('Not found');
    }

    throw new Error(errorData.message || `Request failed: ${response.status}`);
  }

  return response.json();
}

export async function searchUsers(
  query: string,
  page = 1,
  perPage = 10
): Promise<GitHubUserSearchResponse> {
  const params = new URLSearchParams({
    q: query,
    per_page: String(perPage),
    page: String(page),
  });
  return fetchWithErrorHandling<GitHubUserSearchResponse>(
    `${GITHUB_API}/search/users?${params}`
  );
}

export async function getUser(login: string): Promise<GitHubUser> {
  return fetchWithErrorHandling<GitHubUser>(`${GITHUB_API}/users/${login}`);
}

export async function getUserRepos(
  login: string,
  page = 1,
  perPage = 10
): Promise<GitHubRepo[]> {
  const params = new URLSearchParams({
    per_page: String(perPage),
    page: String(page),
    sort: 'updated',
  });
  return fetchWithErrorHandling<GitHubRepo[]>(
    `${GITHUB_API}/users/${login}/repos?${params}`
  );
}

export async function getRepo(
  owner: string,
  repo: string
): Promise<GitHubRepo> {
  return fetchWithErrorHandling<GitHubRepo>(
    `${GITHUB_API}/repos/${owner}/${repo}`
  );
}

export async function getRepoIssues(
  owner: string,
  repo: string,
  page = 1,
  perPage = 10
): Promise<GitHubIssue[]> {
  const params = new URLSearchParams({
    state: 'open',
    per_page: String(perPage),
    page: String(page),
  });
  return fetchWithErrorHandling<GitHubIssue[]>(
    `${GITHUB_API}/repos/${owner}/${repo}/issues?${params}`
  );
}
