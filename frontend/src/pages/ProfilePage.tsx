import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useSearchParams } from "react-router-dom";
import PostContainer from "../components/container/PostList";
import { useGetUserProfile } from "../hooks/user/useGetUserProfile";
import type { TPostView } from "../types/post";
import PageNotFound from "./NotFoundPage";
import SelectAvatarModal from "../components/elements/SelectAvatarModal";
import Avatar from "../components/atoms/Avatar";
import { useAuthContext } from "../contexts/AuthContext";
import CreatePostBox from "../components/elements/CreatePostBox";
import { getButtonText } from "../utils/getButtonLabel";
import { useChatWindow } from "../contexts/ChatWindowContext";

const tabList = [
  { key: "posts", label: "Posts" },
  { key: "about", label: "About" },
  { key: "friends", label: "Friends" },
  { key: "photos", label: "Photos" },
  { key: "videos", label: "Videos" },
  { key: "checkin", label: "Check in" },
  { key: "seemore", label: "See more" },
];

const ProfilePage = () => {
  const { user: currentUser } = useAuthContext();
  const { openChat } = useChatWindow();
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTab = searchParams.get("tab") || "posts";
  const userId = searchParams.get("id");
  const { data: user, isFetching } = useGetUserProfile(userId, currentUser?.id);

  const [editBio, setEditBio] = useState<boolean>(false);
  const [bioValue, setBioValue] = useState<string>("");
  const [postsView, setPostsView] = useState<TPostView>("listView");
  const [previewUrl, setPreviewUrl] = useState<string | undefined>(undefined);
  const [openAvatarModal, setOpenAvatarModal] = useState<boolean>(false);

  const imageInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user?.avatarUrl) {
      setPreviewUrl(user.avatarUrl);
    }
  }, [user?.avatarUrl]);

  if (isFetching) {
    return <ProfilePageSkeleton />;
  }

  if (!user) {
    return <PageNotFound />;
  }

  const handleTabChange = (tab: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (tab === "posts") {
      newParams.delete("tab");
    } else {
      newParams.set("tab", tab);
    }
    setSearchParams(newParams);
  };

  const handleUploadImage = (e: ChangeEvent<HTMLInputElement>) => {
    setOpenAvatarModal(true);
    const file = e.target.files?.[0];
    if (!file) return;

    setPreviewUrl(URL.createObjectURL(file));
  };

  return (
    <div className="h-full text-dark">
      <div className="bg-white dark:bg-neutral-800 shadow">
        <div className="mx-auto h-full max-w-6xl rounded-md bg-white dark:bg-neutral-800">
          <div
            className="relative h-[405px] w-full rounded-lg bg-gray-300"
            style={{
              backgroundImage: `url('https://random.imagecdn.app/1920/1080')`,
              backgroundRepeat: "no-repeat",
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <button className="absolute bottom-[30px] right-[30px] cursor-pointer rounded-md bg-white px-3 py-2 text-sm font-semibold hover:bg-gray-50 focus:outline-none">
              <i className="fas fa-camera mr-2"></i>Edit Cover Photo
            </button>
          </div>
          <div className="mx-auto h-full px-10">
            <div className="pb-4 flex items-center gap-5 border-b border-gray-300 dark:border-stone-700">
              <div className="relative size-[168px] z-10 -mt-10">
                <Avatar userId={user.id} url={previewUrl} size={42} ring />
                {user.id === currentUser?.id && (
                  <div
                    className="absolute right-2 bottom-1 cursor-pointer size-9 flex items-center justify-center bg-[#E2E5E9] hover:bg-gray-300 rounded-full"
                    onClick={() => imageInputRef.current?.click()}
                  >
                    <i className="fa-solid fa-camera text-xl"></i>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      ref={imageInputRef}
                      onChange={handleUploadImage}
                    />
                  </div>
                )}
              </div>
              <div className="flex-1 flex justify-between">
                <div>
                  <p className="text-[2rem] font-bold text-black dark:text-gray-200">
                    {user?.firstName} {user?.lastName}
                  </p>
                  <p className="cursor-pointer text-sm font-semibold text-[#65686c] hover:underline dark:text-gray-300">
                    258 friends
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {user.id === currentUser?.id && (
                    <div className="flex items-center gap-2 *:cursor-pointer">
                      <button className="rounded-md bg-primary px-3 py-2 text-sm font-semibold text-white hover:bg-blue-600 focus:outline-none">
                        <i className="fas fa-plus-circle mr-2"></i>Add to Story
                      </button>
                      <button className="rounded-md bg-gray-200 px-3 py-2 text-sm font-semibold text-black hover:bg-gray-300 focus:outline-none dark:bg-neutral-700 dark:text-gray-200 dark:hover:bg-neutral-600">
                        <i className="fas fa-pen mr-2"></i>Edit Profile
                      </button>
                    </div>
                  )}
                  {user.relationship === "FRIEND" && (
                    <div className="bg-gray-200 h-fit px-3 py-2 rounded-lg flex items-center gap-1.5 text-dark text-normal font-semibold">
                      <i className="fa-solid fa-user-check"></i>
                      <span>Friends</span>
                    </div>
                  )}
                  {user.id === currentUser?.id ? null : user.relationship !==
                    "FRIEND" ? (
                    <button className="bg-[#ebf5ff] flex gap-2 items-center hover:bg-blue-100 text-normal text-[#0064d1] cursor-pointer px-3 py-2 h-fit font-medium rounded-lg disabled:opacity-70">
                      {getButtonText(user)}
                    </button>
                  ) : (
                    <button
                      className="bg-[#0866ff] hover:bg-blue-600 flex gap-2 items-center text-normal text-white cursor-pointer px-3 py-2 h-fit font-medium rounded-lg disabled:opacity-70"
                      onClick={() => openChat(user)}
                    >
                      <i className="fab fa-facebook-messenger"></i>
                      <span>Message</span>
                    </button>
                  )}
                  <button className="bg-gray-200 hover:bg-gray-300 py-2 px-4 rounded-lg cursor-pointer">
                    <i className="fa-solid fa-angle-down"></i>
                  </button>
                </div>
              </div>
            </div>
            <div className="mt-1 flex items-center justify-between">
              <div className="flex items-center">
                {tabList.map((tab) => (
                  <div
                    key={tab.key}
                    className={
                      currentTab === tab.key
                        ? "border-b-primary border-b-[3.5px] text-primary"
                        : "border-b-[3.5px] border-transparent text-[#65686C]"
                    }
                  >
                    <button
                      onClick={() => handleTabChange(tab.label)}
                      className={`text-normal rounded-md px-4 py-3 text-sm font-semibold hover:bg-gray-100 cursor-pointer`}
                    >
                      {tab.label}
                    </button>
                  </div>
                ))}
              </div>
              <button className="bg-gray-100 px-3 py-1.5 text-sm font-semibold cursor-pointer rounded-sm hover:bg-gray-200 focus:outline-none dark:bg-neutral-700 dark:text-gray-200 dark:hover:bg-neutral-600">
                <i className="fas fa-ellipsis-h"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
      {/* After bio content */}
      <div className="mx-auto my-3 h-full max-w-6xl">
        <div className="grid grid-cols-5 gap-4">
          <div className="col-span-2 flex flex-col gap-4">
            <div className="flex flex-col gap-4 rounded-lg bg-white p-3 shadow dark:bg-neutral-800 dark:text-gray-300">
              <p className="text-xl font-bold dark:text-gray-300">Intro</p>
              {!editBio ? (
                <div className="flex flex-col items-center gap-2">
                  {user?.bio && <p className="text-normal">{user?.bio}</p>}
                  {user?.bio ? (
                    <button
                      className="cursor-pointer w-full rounded-md bg-[#e2e5e9] hover:bg-gray-300 px-3 py-1.5 text-sm font-semibold focus:outline-none dark:bg-neutral-700 dark:hover:bg-neutral-600"
                      onClick={() => {
                        setEditBio(true);
                        setBioValue(user.bio!);
                      }}
                    >
                      Edit bio
                    </button>
                  ) : (
                    <button
                      className="cursor-pointer w-full rounded-md bg-[#e2e5e9] hover:bg-gray-300 px-3 py-1.5 text-sm font-semibold focus:outline-none dark:bg-neutral-700 dark:hover:bg-neutral-600"
                      onClick={() => setEditBio(true)}
                    >
                      Add bio
                    </button>
                  )}
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  <textarea
                    name="bio"
                    id="bio"
                    value={bioValue}
                    rows={3}
                    placeholder="Write something about you"
                    className="text-center font-medium border-[1px] placeholder:text-[#65686c] placeholder:font-medium w-full rounded-md max-h-30"
                    onChange={(e) => setBioValue(e.target.value)}
                  />
                  <div className="flex justify-between items-center">
                    <p className="flex items-center gap-2">
                      <i className="fa-solid fa-earth-americas"></i>
                      <span>Public</span>
                    </p>
                    <div className="flex gap-1 items-center *:px-3 *:py-2 *:bg-[#e2e5e9] *:text-normal *:rounded-lg *:font-medium *:cursor-pointer *:hover:bg-gray-300">
                      <button onClick={() => setEditBio(false)}>Cancel</button>
                      <button>Save</button>
                    </div>
                  </div>
                </div>
              )}
              <div className="flex flex-col space-y-4 text-sm">
                {user?.work && (
                  <div className="flex items-center gap-2">
                    <span>
                      <i className="fas fa-briefcase text-[1.25rem] text-gray-400"></i>
                    </span>
                    <p>
                      Work at <span className="font-semibold">{user.work}</span>
                    </p>
                  </div>
                )}
                <div className="flex items-center space-x-2">
                  <span>
                    <i className="fas fa-graduation-cap text-[1.25rem] text-gray-400"></i>
                  </span>
                  <p>
                    Studied Business English at{" "}
                    <span className="font-semibold">
                      Foreign Trade University
                    </span>
                  </p>
                </div>
                {user?.currentCity && (
                  <div className="flex items-center gap-2">
                    <span>
                      <i className="fas fa-home text-[1.25rem] text-gray-400"></i>
                    </span>
                    <p>
                      Lives in <span className="font-semibold">Ha Noi</span>
                    </p>
                  </div>
                )}
                {user?.hometown && (
                  <div className="flex items-center gap-2">
                    <span>
                      <i className="fas fa-map-marker-alt text-[1.25rem] text-gray-400"></i>
                    </span>
                    <p>
                      From{" "}
                      <span className="font-semibold">
                        Nam Truc, Nam Dinh, Viet Nam
                      </span>
                    </p>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <span>
                    <i className="fas fa-heart text-[1.25rem] text-gray-400"></i>
                  </span>
                  <p>Single</p>
                </div>
                <div className="flex items-center gap-2">
                  <i className="fab fa-instagram text-[1.25rem] text-gray-400"></i>
                  <a
                    className="text-primary hover:underline"
                    target="_blank"
                    rel="noopener noreferrer"
                    href={"https://instagram.com/_shiha6"}
                  >
                    doanhoangnj
                  </a>
                </div>
              </div>

              <button className="w-full rounded-md cursor-pointer bg-[#e2e5e9] px-3 py-1.5 text-sm font-semibold hover:bg-gray-300 focus:outline-none dark:bg-neutral-700 dark:hover:bg-neutral-600">
                Edit details
              </button>
            </div>
            <div className="flex flex-col gap-4 rounded-lg bg-white p-3 text-gray-600 shadow dark:bg-neutral-800">
              <div className="flex items-center justify-between">
                <p className="text-xl font-bold text-gray-800 dark:text-gray-300">
                  Photos
                </p>
                <a className="cursor-pointer text-sm text-primary hover:underline">
                  See all photos
                </a>
              </div>
              {/* <div className="grid grid-cols-3 gap-1 overflow-hidden rounded-md">
                <img
                  className="w-full"
                  alt="photo"
                  src="https://random.imagecdn.app/125/125"
                />
                <img
                  className="w-full"
                  alt="photo"
                  src="https://random.imagecdn.app/125/124"
                />
                <img
                  className="w-full"
                  alt="photo"
                  src="https://random.imagecdn.app/125/123"
                />
                <img
                  className="w-full"
                  alt="photo"
                  src="https://random.imagecdn.app/125/122"
                />
                <img
                  className="w-full"
                  alt="photo"
                  src="https://random.imagecdn.app/125/121"
                />
                <img
                  className="w-full"
                  alt="photo"
                  src="https://random.imagecdn.app/125/120"
                />
                <img
                  className="w-full"
                  alt="photo"
                  src="https://random.imagecdn.app/125/119"
                />
                <img
                  className="w-full"
                  alt="photo"
                  src="https://random.imagecdn.app/125/118"
                />
                <img
                  className="w-full"
                  alt="photo"
                  src="https://random.imagecdn.app/125/117"
                />
              </div> */}
            </div>
            {/* FRIENDS */}
            <div className="flex flex-col gap-4 rounded-lg bg-white p-3 shadow dark:bg-neutral-800">
              <div className="flex justify-between">
                <div>
                  <p className="text-xl font-bold text-gray-800 dark:text-gray-300">
                    Friends
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    528 friends
                  </p>
                </div>
                <a className="cursor-pointer text-sm text-primary hover:underline">
                  See all friends
                </a>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <img
                    className="w-full rounded-md"
                    alt="photo"
                    src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSF29P8e86pRSHPGdG0jQ08KaTBDYZm02TnVw&s"
                  />
                  <p className="mt-2 text-sm text-black dark:text-gray-200">
                    Friend 1
                  </p>
                </div>
                <div>
                  <img
                    className="w-full rounded-md"
                    alt="photo"
                    src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSF29P8e86pRSHPGdG0jQ08KaTBDYZm02TnVw&s"
                  />
                  <p className="mt-2 text-sm text-black dark:text-gray-200">
                    Friend 2
                  </p>
                </div>
                <div>
                  <img
                    className="w-full rounded-md"
                    alt="photo"
                    src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSF29P8e86pRSHPGdG0jQ08KaTBDYZm02TnVw&s"
                  />
                  <p className="mt-2 text-sm text-black dark:text-gray-200">
                    Friend 3
                  </p>
                </div>
                <div>
                  <img
                    className="w-full rounded-md"
                    alt="photo"
                    src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSF29P8e86pRSHPGdG0jQ08KaTBDYZm02TnVw&s"
                  />
                  <p className="mt-2 text-sm text-black dark:text-gray-200">
                    Friend 4
                  </p>
                </div>
                <div>
                  <img
                    className="w-full rounded-md"
                    alt="photo"
                    src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSF29P8e86pRSHPGdG0jQ08KaTBDYZm02TnVw&s"
                  />
                  <p className="mt-2 text-sm text-black dark:text-gray-200">
                    Friend 5
                  </p>
                </div>
                <div>
                  <img
                    className="w-full rounded-md"
                    alt="photo"
                    src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSF29P8e86pRSHPGdG0jQ08KaTBDYZm02TnVw&s"
                  />
                  <p className="mt-2 text-sm text-black dark:text-gray-200">
                    Friend 6
                  </p>
                </div>
                <div>
                  <img
                    className="w-full rounded-md"
                    alt="photo"
                    src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSF29P8e86pRSHPGdG0jQ08KaTBDYZm02TnVw&s"
                  />
                  <p className="mt-2 text-sm text-black dark:text-gray-200">
                    Friend 7
                  </p>
                </div>
                <div>
                  <img
                    className="w-full rounded-md"
                    alt="photo"
                    src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSF29P8e86pRSHPGdG0jQ08KaTBDYZm02TnVw&s"
                  />
                  <p className="mt-2 text-sm text-black dark:text-gray-200">
                    Friend 8
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="col-span-3">
            {/* Create post */}
            <CreatePostBox />
            {/* post filter box */}
            <div className="mt-4 rounded-md bg-white p-2 px-3 text-sm shadow dark:bg-neutral-800">
              <div className="flex items-center justify-between border-b pb-2 dark:border-neutral-700">
                <div>
                  <p className="text-xl font-bold text-gray-700 dark:text-gray-300">
                    Posts
                  </p>
                </div>
                <div className="flex items-center gap-2 *:cursor-pointer">
                  <button className="rounded-md bg-gray-200 px-3 py-1.5 text-sm font-semibold text-black hover:bg-gray-200 focus:outline-none dark:bg-neutral-700 dark:text-gray-200 dark:hover:bg-neutral-600">
                    <i className="fas fa-sliders-h mr-2"></i>Filters
                  </button>
                  {user.id === currentUser?.id && (
                    <button className="rounded-md bg-gray-200 px-3 py-1.5 text-sm font-semibold text-black hover:bg-gray-200 focus:outline-none dark:bg-neutral-700 dark:text-gray-200 dark:hover:bg-neutral-600">
                      <i className="fas fa-cog mr-2"></i>Manage Posts
                    </button>
                  )}
                </div>
              </div>
              <div className="pt-2 flex gap-3 *:cursor-pointer">
                <button
                  className={`h-8 flex-1 justify-center space-x-2 rounded-md font-semibold text-gray-500 hover:bg-gray-100 focus:outline-none dark:text-gray-300 dark:hover:bg-neutral-700 ${
                    postsView === "listView"
                      ? "bg-gray-200 dark:bg-neutral-700"
                      : undefined
                  }`}
                  onClick={() => setPostsView("listView")}
                >
                  <i className="fas fa-bars mr-2"></i>List View
                </button>
                <button
                  className={`h-8 flex-1 justify-center space-x-2 rounded-md font-semibold text-gray-500 hover:bg-gray-100 focus:outline-none dark:text-gray-300 dark:hover:bg-neutral-700 ${
                    postsView === "gridView"
                      ? "bg-gray-200 dark:bg-neutral-700"
                      : undefined
                  }`}
                  onClick={() => setPostsView("gridView")}
                >
                  <i className="fas fa-th-large mr-2"></i>Grid View
                </button>
              </div>
            </div>

            {/* user posts */}
            <PostContainer postsView={postsView} />
          </div>
        </div>
      </div>

      {openAvatarModal && (
        <SelectAvatarModal
          imageUrl={previewUrl}
          onClose={() => {
            setOpenAvatarModal(false);
            if (imageInputRef.current) {
              imageInputRef.current.value = "";
            }
          }}
          setOpenAvatarModal={() => {
            setOpenAvatarModal(false);
            if (imageInputRef.current) {
              imageInputRef.current.value = "";
            }
          }}
          setPreviewUrl={() => setPreviewUrl}
        />
      )}
    </div>
  );
};

const ProfilePageSkeleton = () => {
  return (
    <div className="bg-white dark:bg-neutral-800 shadow">
      <div className="mx-auto h-full max-w-6xl rounded-md bg-white dark:bg-neutral-800">
        {/* Cover photo skeleton */}
        <div className="relative h-[405px] w-full rounded-lg bg-gray-300 dark:bg-neutral-700 animate-pulse">
          <div className="absolute bottom-[30px] right-[30px] h-9 w-36 rounded-md bg-white dark:bg-neutral-600 animate-pulse" />
        </div>

        <div className="mx-auto h-full px-10">
          {/* Avatar and name section */}
          <div className="pb-4 flex items-center gap-5 border-b border-gray-300 dark:border-stone-700">
            {/* Avatar skeleton */}
            <div className="z-10 -mt-10 size-[168px] rounded-full bg-gray-300 dark:bg-neutral-700 animate-pulse" />

            <div className="flex-1 flex justify-between">
              <div>
                {/* Name skeleton */}
                <div className="w-52 h-8 bg-gray-300 dark:bg-neutral-700 rounded mb-2 animate-pulse" />
                <div className="w-24 h-4 bg-gray-200 dark:bg-neutral-600 rounded animate-pulse" />
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2">
                <div className="w-36 h-9 rounded-md bg-gray-200 animate-pulse" />
                <div className="w-36 h-9 rounded-md bg-gray-200 dark:bg-neutral-700 animate-pulse" />
              </div>
            </div>
          </div>

          {/* Tabs Skeleton */}
          <div className="mt-1 flex items-center justify-between">
            <div className="flex items-center gap-4">
              {Array(6)
                .fill(0)
                .map((_, i) => (
                  <div
                    key={i}
                    className="w-20 h-7 bg-gray-200 dark:bg-neutral-700 rounded-md animate-pulse"
                  />
                ))}
            </div>
            <div className="w-9 h-9 bg-gray-200 dark:bg-neutral-700 rounded-sm animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
