import React from "react";
import s from "./UsersTable.module.css";
import { UserResponseType } from "../../types/input-types";
import UsersCell from "./UsersCell/UsersCell";
import Paginator from "../Paginator/Paginator";

type UsersTablePropsType = {
  users: UserResponseType;
  page: number;
  totalPages: number;
  setPage: (page: number) => void;
  handleUserClick: (login: string) => void;
};

export const UsersTable: React.FC<UsersTablePropsType> = ({ users, page, totalPages, setPage, handleUserClick }) => {

  return users.total_count !== 0 ? (
    <>
      <div className={s.usersList}>
        {users.items.map((user) => (
          <UsersCell key={user.id} user={user} handleUserClick={handleUserClick} />
        ))}
      </div>
      <Paginator page={page} totalPages={totalPages} setPage={setPage} />
    </>
  ) : (
    <p className={s.noSearch}>No search results.</p>
  );
};
