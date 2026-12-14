import { describe, expect, it, vi } from "vitest";
import { getUser, getUserRepos, GitHubApiError, searchUsers, totalSearchPages } from "./github";

const json = (body: unknown, init: ResponseInit = {}) => new Response(JSON.stringify(body), { status: 200, ...init });

function mockFetch(response: Response | Error) {
  return vi.fn<typeof fetch>().mockImplementation(async () => {
    if (response instanceof Error) throw response;
    return response;
  });
}

const requestedUrl = (fetchImpl: ReturnType<typeof mockFetch>) => new URL(String(fetchImpl.mock.calls[0][0]));

describe("request URLs", () => {
  it("encodes the search query and paging", async () => {
    const fetchImpl = mockFetch(json({ total_count: 0, items: [], incomplete_results: false }));

    await searchUsers("c++ dev&x", 3, fetchImpl);

    const url = requestedUrl(fetchImpl);
    expect(url.pathname).toBe("/search/users");
    expect(Object.fromEntries(url.searchParams)).toEqual({ q: "c++ dev&x", per_page: "15", page: "3" });
  });

  it("encodes the login in user and repository paths", async () => {
    const fetchImpl = mockFetch(json({}));
    await getUser("a/b", fetchImpl);
    expect(String(fetchImpl.mock.calls[0][0])).toBe("https://api.github.com/users/a%2Fb");

    const reposFetch = mockFetch(json([]));
    await getUserRepos("octocat", 2, reposFetch);
    expect(String(reposFetch.mock.calls[0][0])).toBe("https://api.github.com/users/octocat/repos?per_page=30&page=2");
  });
});

describe("errors", () => {
  it("explains an exhausted rate limit with the reset time", async () => {
    const reset = Math.floor(new Date(2024, 0, 1, 14, 5).getTime() / 1000);
    const fetchImpl = mockFetch(
      json({ message: "API rate limit exceeded" }, { status: 403, headers: { "x-ratelimit-remaining": "0", "x-ratelimit-reset": String(reset) } }),
    );

    const error = await getUser("octocat", fetchImpl).catch((e) => e);

    expect(error).toBeInstanceOf(GitHubApiError);
    expect(error.status).toBe(403);
    expect(error.message).toMatch(/^GitHub API rate limit exceeded\. Try again after .*05/);
  });

  it("treats a 403 with remaining quota as a regular error", async () => {
    const fetchImpl = mockFetch(json({}, { status: 403, headers: { "x-ratelimit-remaining": "42" } }));
    await expect(getUser("octocat", fetchImpl)).rejects.toThrow("GitHub API error (403).");
  });

  it.each([
    [404, "Not found on GitHub."],
    [422, "GitHub could not process this search query."],
    [500, "GitHub API error (500)."],
  ])("maps HTTP %i to a readable message", async (status, message) => {
    await expect(searchUsers("abc", 1, mockFetch(json({}, { status })))).rejects.toThrow(message);
  });

  it("reports network failures", async () => {
    const error = await searchUsers("abc", 1, mockFetch(new TypeError("Failed to fetch"))).catch((e) => e);
    expect(error).toBeInstanceOf(GitHubApiError);
    expect(error.status).toBe(0);
    expect(error.message).toBe("Network error: GitHub is unreachable.");
  });
});

describe("totalSearchPages", () => {
  it.each([
    [0, 0],
    [1, 1],
    [15, 1],
    [16, 2],
    [1000, 67],
    [50_000, 67],
  ])("%i results -> %i pages", (total, pages) => {
    expect(totalSearchPages(total)).toBe(pages);
  });
});
