import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { GitHubApiError } from "./api/github";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // 4xx answers (rate limit, not found, invalid query) won't change on retry,
      // so show them immediately; retry network and 5xx errors twice
      retry: (failureCount, error) => !(error instanceof GitHubApiError && error.status >= 400 && error.status < 500) && failureCount < 2,
    },
  },
});

createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={queryClient}>
    <App />
  </QueryClientProvider>
);
