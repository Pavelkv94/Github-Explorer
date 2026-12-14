import React from "react";
import s from "./Header.module.css";
import searchIcon from "../../assets/search.svg";

type HeaderPropsType = {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  onSearch: () => void;
};

export const HeaderUp: React.FC<HeaderPropsType> = ({ searchTerm, setSearchTerm, onSearch }) => {
  return (
    <div className={s.header}>
      <div className={s.searchContent}>
        <a href="https://github.com/" target="_blank" rel="noreferrer">
          <div className={s.logo}></div>
        </a>
        <div className={s.searchWrapper}>
          <input
            className={s.search}
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.currentTarget.value);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                onSearch();
              }
            }}
          />
          <div
            className={s.searchBtn}
            onClick={onSearch}
          >
            <img src={searchIcon} width={26} />
          </div>
        </div>
      </div>
    </div>
  );
};
