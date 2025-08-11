import { useSearchParams } from "react-router-dom";
import { useSearchUsers } from "../hooks/user/useSearchUsers";
import { UserCard } from "../components/elements/UserCard";
import { useEffect } from "react";

const menuItems = [
  { icon: "fa-border-all", label: "All" },
  { icon: "fa-newspaper", label: "Posts" },
  { icon: "fa-user-group", label: "Everyone" },
  { icon: "fa-clapperboard-play", label: "Video" },
  { icon: "fa-shop", label: "Marketplace" },
  { icon: "fa-flag-swallowtail", label: "Page" },
  { icon: "fa-users-medical", label: "Group" },
  { icon: "fa-calendar-star", label: "Events" },
];

const SearchPage = () => {
  const position = sessionStorage.getItem("position");
  const [searchParams] = useSearchParams();
  const kw = searchParams.get("kw") || "";
  const { isFetching: isSearching, data } = useSearchUsers(kw);
  const searchResults = data || [];

  useEffect(() => {
    if (position) {
      window.scrollTo(0, Number(position));
    }

    return () => sessionStorage.setItem("position", scrollY.toString());
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [kw]);

  return (
    <div>
      {/* SIDETAB */}
      <div className="w-[360px] h-screen px-2 fixed bg-white text-dark">
        <p className="pl-1 py-3 text-2xl font-bold border-b border-gray-200">
          Search results
        </p>

        <div className="pt-3">
          <p className="font-medium text-[17px] mb-1 pl-1">Filters</p>
          <div className="*:p-2 *:cursor-pointer *:rounded-md *:hover:bg-[#f2f4f7] *:flex *:items-center *:gap-3">
            {menuItems.map((item) => (
              <div key={item.label}>
                <div className="size-9 flex items-center justify-center bg-[#e2e5e9] rounded-full">
                  <i
                    className={`fa-solid ${item.icon} text-[#1d1f23] text-lg`}
                  ></i>
                </div>
                <span className="text-normal font-medium">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SEARCH RESULTS */}
      <div className="ml-[360px] flex flex-col gap-4 justify-center items-center pt-8 bg-[#f2f4f7]">
        {isSearching ? (
          Array.from({ length: 5 }).map((_, index) => (
            <UserSkeleton key={index} />
          ))
        ) : searchResults.length > 0 ? (
          <div>
            {searchResults.map((user) => (
              <UserCard key={user.id} user={user} />
            ))}
          </div>
        ) : (
          <h1>No results</h1>
        )}
      </div>
    </div>
  );
};

export default SearchPage;

const UserSkeleton = () => (
  <div className="w-[680px] p-4 flex items-center justify-between gap-3 bg-white rounded-xl animate-pulse">
    <div className="flex gap-2">
      <div className="size-15 rounded-full bg-gray-300 mt-1" />

      <div className="space-y-2">
        <div className="h-4 w-[200px] bg-gray-300 rounded" />
        <div className="h-4 w-[420px] bg-gray-200 rounded" />

        <div className="flex items-center gap-2 mt-2">
          <div className="relative w-[60px] h-6">
            <div className="size-6 rounded-full bg-gray-300 absolute left-0 z-30" />
            <div className="size-6 rounded-full bg-gray-300 absolute left-5 z-20" />
            <div className="size-6 rounded-full bg-gray-300 absolute left-10 z-10" />
          </div>
          <div className="h-4 w-[100px] bg-gray-200 rounded" />
        </div>
      </div>
    </div>

    <div className="w-[120px] h-9 bg-gray-300 rounded-md" />
  </div>
);
