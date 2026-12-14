import { useEffect, useState } from "react";
import { HeaderUp } from "../Header/Header";
import { UsersTable } from "../UsersTable/UsersTable";
import s from "./Github.module.css";
import { useQuery } from "@tanstack/react-query";
import { SelectedUserType, UserResponseType } from "../../types/input-types";
import { UserProfile } from "../UserInfo/UserProfile";
import { getUser, searchUsers, totalSearchPages } from "../../api/github";

type GitHubPropsType = {
  setDataIsLoaded: (value: boolean) => void;
};

export function Github({ setDataIsLoaded }: GitHubPropsType) {
  const [searchTerm, setSearchTerm] = useState<string>("");
  // the term that was actually submitted; typing does not trigger requests
  const [query, setQuery] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const [selectedLogin, setSelectedLogin] = useState<string | null>(null);
  const [openRepo, setOpenRepo] = useState(false);

  const { data: users, error: usersError } = useQuery<UserResponseType>({
    queryKey: ["users", query, page],
    queryFn: () => searchUsers(query, page),
    enabled: query.length > 2,
  });

  const { data: currentUser, error: userError } = useQuery<SelectedUserType>({
    queryKey: ["user", selectedLogin],
    queryFn: () => getUser(selectedLogin!),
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

  const totalPages = users ? totalSearchPages(users.total_count) : 0;
  const error = usersError ?? userError;

  return (
    <div className={s.container}>
      <HeaderUp setSearchTerm={setSearchTerm} searchTerm={searchTerm} onSearch={search} />
      {users && <UsersTable users={users} page={page} totalPages={totalPages} setPage={setPage} handleUserClick={handleUserClick} />}
      {/* key: start each profile on repository page 1 */}
      {currentUser && <UserProfile key={currentUser.login} userDetails={currentUser} openRepo={openRepo} setOpenRepo={setOpenRepo} />}
      {error && <h2 className="wrong">{error.message}</h2>}
    </div>
  );
}
