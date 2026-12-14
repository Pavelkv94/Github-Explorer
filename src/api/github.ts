import { RepoType, SelectedUserType, UserResponseType } from "../types/input-types";

const API_URL = "https://api.github.com";

export const USERS_PER_PAGE = 15;
export const REPOS_PER_PAGE = 30;
// GitHub's search API returns at most 1000 results; later pages answer 422
export const SEARCH_RESULTS_LIMIT = 1000;

export class GitHubApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "GitHubApiError";
  }
}

function describeFailure(response: Response): string {
  const remaining = response.headers.get("x-ratelimit-remaining");
  if ((response.status === 403 || response.status === 429) && remaining === "0") {
    const reset = Number(response.headers.get("x-ratelimit-reset"));
    const at = reset ? ` Try again after ${new Date(reset * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}.` : "";
    return `GitHub API rate limit exceeded.${at}`;
  }

  switch (response.status) {
    case 404:
      return "Not found on GitHub.";
    case 422:
      return "GitHub could not process this search query.";
    default:
      return `GitHub API error (${response.status}).`;
  }
}

export async function githubRequest<T>(path: string, params?: Record<string, string | number>, fetchImpl: typeof fetch = fetch): Promise<T> {
  const query = params ? `?${new URLSearchParams(Object.entries(params).map(([key, value]) => [key, String(value)]))}` : "";

  let response: Response;
  try {
    response = await fetchImpl(`${API_URL}${path}${query}`, { headers: { Accept: "application/vnd.github+json" } });
  } catch {
    throw new GitHubApiError("Network error: GitHub is unreachable.", 0);
  }

  if (!response.ok) {
    throw new GitHubApiError(describeFailure(response), response.status);
  }
  return (await response.json()) as T;
}

export const searchUsers = (query: string, page: number, fetchImpl?: typeof fetch) =>
  githubRequest<UserResponseType>("/search/users", { q: query, per_page: USERS_PER_PAGE, page }, fetchImpl);

export const getUser = (login: string, fetchImpl?: typeof fetch) =>
  githubRequest<SelectedUserType>(`/users/${encodeURIComponent(login)}`, undefined, fetchImpl);

export const getUserRepos = (login: string, page: number, fetchImpl?: typeof fetch) =>
  githubRequest<RepoType[]>(`/users/${encodeURIComponent(login)}/repos`, { per_page: REPOS_PER_PAGE, page }, fetchImpl);

export const totalSearchPages = (totalCount: number) => Math.ceil(Math.min(totalCount, SEARCH_RESULTS_LIMIT) / USERS_PER_PAGE);
