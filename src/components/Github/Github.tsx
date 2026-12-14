import { useEffect, useState } from "react";
import { HeaderUp } from "../Header/Header";
import { UsersTable } from "../UsersTable/UsersTable";
import s from "./Github.module.css";
import { useQuery } from "@tanstack/react-query";
import { SelectedUserType, UserResponseType } from "../../types/input-types";
import { UserProfile } from "../UserInfo/UserProfile";

type GitHubPropsType = {
  setDataIsLoaded: (value: boolean) => void;
};

// GitHub's search API returns at most 1000 results; later pages answer 422
const SEARCH_RESULTS_LIMIT = 1000;
const USERS_PER_PAGE = 15;

export function Github({ setDataIsLoaded }: GitHubPropsType) {
  const [searchTerm, setSearchTerm] = useState<string>("");
  // the term that was actually submitted; typing does not trigger requests
  const [query, setQuery] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const [selectedLogin, setSelectedLogin] = useState<string | null>(null);
  const [openRepo, setOpenRepo] = useState(false);

  const { data: users, error: usersError } = useQuery<UserResponseType>({
    queryKey: ["users", query, page],
    queryFn: async (): Promise<UserResponseType> => {
      const params = new URLSearchParams({ q: query, per_page: String(USERS_PER_PAGE), page: String(page) });
      const response = await fetch(`https://api.github.com/search/users?${params}`);
      if (!response.ok) {
        throw new Error("Network response was not ok");
      }
      return await response.json();
    },
    enabled: query.length > 2,
  });

  const { data: currentUser, error: userError } = useQuery<SelectedUserType>({
    queryKey: ["user", selectedLogin],
    queryFn: async (): Promise<SelectedUserType> => {
      const response = await fetch(`https://api.github.com/users/${encodeURIComponent(selectedLogin!)}`);
      if (!response.ok) {
        throw new Error("Network response was not ok");
      }
      return await response.json();
    },
    enabled: !!selectedLogin,
  });

  useEffect(() => {
    if (users) setDataIsLoaded(true);
  }, [users, setDataIsLoaded]);

  const search = () => {
    const term = searchTerm.trim();
    if (term.length > 2) {
      setQuery(term);
      setPage(1); // a new search starts from the first page
    }
  };

  const handleUserClick = (login: string) => {
    setOpenRepo(false);
    setSelectedLogin(login);
  };

  const totalPages = users ? Math.ceil(Math.min(users.total_count, SEARCH_RESULTS_LIMIT) / USERS_PER_PAGE) : 0;

  return (
    <div className={s.container}>
      <HeaderUp setSearchTerm={setSearchTerm} searchTerm={searchTerm} onSearch={search} />
      {users && <UsersTable users={users} page={page} totalPages={totalPages} setPage={setPage} handleUserClick={handleUserClick} />}
      {/* key: start each profile on repository page 1 */}
      {currentUser && <UserProfile key={currentUser.login} userDetails={currentUser} openRepo={openRepo} setOpenRepo={setOpenRepo} />}
      {(usersError || userError) && <h2 className="wrong">Something was wrong!</h2>}
    </div>
  );
}
