import moment from "../../utils/moment-config";
import type { IPost } from "../../types/post";
import { ReactButton } from "./ReactButton";
import Avatar from "../atoms/Avatar";
import { useAuthContext } from "../../contexts/AuthContext";
import { useEffect, useRef, useState } from "react";
import CreatePostModal from "./CreatePostModal";
import ConfirmModal from "./ConfirmModal";
import { useNavigate } from "react-router-dom";
import { useDeletePost } from "../../hooks/post/useDeletePost";
import CommentList from "../container/CommentList";

interface Props {
  post: IPost;
}

type Reaction = {
  userId: string;
  type: "like" | "love" | "haha" | "wow" | "sad" | "angry";
};

const reactionIconMap: Record<string, string> = {
  like: "/assets/like.svg",
  love: "/assets/love.svg",
  haha: "/assets/haha.svg",
  wow: "/assets/wow.svg",
  sad: "/assets/sad.svg",
  angry: "/assets/angry.svg",
};

function getUserReactionType(
  reactions: Reaction[] | [],
  userId: string
): Reaction["type"] | null {
  const reaction = reactions.find((r) => r.userId === userId);
  return reaction?.type || null;
}

const Post = ({ post }: Props) => {
  const { user } = useAuthContext();
  const navigate = useNavigate();

  const [openPostDialog, setOpenPostDialog] = useState<boolean>(false);
  const [openEditPost, setOpenEditPost] = useState<boolean>(false);
  const [openConfirmModal, setOpenConfirmModal] = useState<boolean>(false);
  const [openComment, setOpenComment] = useState<boolean>(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  const [postCaption, setPostCaption] = useState<string>(post.caption || "");
  const [postImage, setPostImage] = useState<string | null>(post.imageUrl!);

  const { mutate: deletePost } = useDeletePost();

  const userReactionType = post.reaction?.list?.length
    ? getUserReactionType(post.reaction.list, user?.id!)
    : null;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dialogRef.current &&
        !dialogRef.current.contains(event.target as Node)
      ) {
        setOpenPostDialog(false);
      }
    }

    if (openPostDialog) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [openPostDialog]);

  return (
    <div className="h-auto w-full rounded-md bg-white shadow dark:bg-neutral-800">
      <div className="flex items-center gap-2 p-2.5 px-4">
        <Avatar
          userId={post.author.id}
          url={post.author.avatarUrl}
          onClick={() => {
            navigate(`/profile?id=${post.author.id}`);
          }}
        />
        <div className="flex flex-grow flex-col gap-0.5">
          <p
            className="text-normal w-fit font-semibold text-dark dark:text-gray-300 hover:underline cursor-pointer"
            onClick={() => navigate(`/profile?id=${post.author.id}`)}
          >
            {post.author.firstName} {post.author.lastName}
          </p>
          <p className="text-xs font-semibold text-gray-primary flex items-center gap-2">
            <span>{moment(post.createdAt).fromNow()}</span>
            {post.privacy === "public" && (
              <i className="fa-solid fa-earth-americas"></i>
            )}
          </p>
        </div>
        <button
          className="size-9 relative cursor-pointer rounded-full text-gray-primary hover:bg-gray-100 focus:outline-none dark:text-gray-500 dark:hover:bg-neutral-700"
          onClick={() => setOpenPostDialog(true)}
        >
          <i className="fas fa-ellipsis-h text-xl"></i>

          {openPostDialog && (
            <div
              ref={dialogRef}
              className="absolute z-1 w-[250px] top-8 -right-[300%] shadow-[0_8px_15px_rgba(0,0,0,0.5)] flex flex-col p-2 rounded-xl bg-white text-normal text-dark *:flex *:gap-2 *:items-center *:p-2 *:hover:bg-gray-100 *:rounded-md"
            >
              <div>
                <div className="size-5 flex justify-center items-center">
                  <i className="fa-solid fa-bookmark text-lg"></i>
                </div>
                <p className="font-semibold">Save post</p>
              </div>

              <div
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenPostDialog(false);
                  setOpenEditPost(true);
                }}
              >
                <div className="size-5 flex justify-center items-center">
                  <i className="fa-solid fa-pen text-lg"></i>
                </div>
                <p className="font-semibold">Edit post</p>
              </div>

              <div>
                <div className="size-5 flex justify-center items-center">
                  <i className="fa-regular fa-gear text-lg text-gray-primary"></i>
                </div>
                <p className="font-semibold">Edit Audience</p>
              </div>

              <div
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenPostDialog(false);
                  setOpenConfirmModal(true);
                }}
              >
                <div className="size-5 flex justify-center items-center">
                  <i className="fa-solid fa-trash-can text-lg"></i>
                </div>
                <p className="font-semibold">Move to trash</p>
              </div>
            </div>
          )}
        </button>
      </div>

      {openConfirmModal && (
        <ConfirmModal
          onCancel={() => setOpenConfirmModal(false)}
          onConfirm={() => {
            deletePost(post.id);
            setOpenConfirmModal(false);
          }}
        />
      )}

      {openEditPost && (
        <CreatePostModal
          setIsModalOpen={setOpenEditPost}
          setPostCaption={setPostCaption}
          setPostImage={setPostImage}
          postInfo={{
            id: post.id,
            caption: postCaption,
            image: postImage,
          }}
        />
      )}

      {postCaption && (
        <p
          className={`mb-2 whitespace-pre-line px-3 text-dark text-2xl dark:text-gray-300 ${
            postImage && "text-normal"
          }`}
        >
          {postCaption}
        </p>
      )}
      {postImage !== null && (
        <img src={postImage} alt="postImage" className="w-full" />
      )}

      {(post.reaction.total > 0 || post.commentCount > 0) && (
        <div className="flex items-center justify-between px-3 py-2 text-sm dark:border-neutral-700 *:flex *:items-center">
          {post.reaction.top.length > 0 && (
            <div className="flex gap-1.5">
              <div className="flex">
                {post.reaction.top.map((reaction, index) => (
                  <img
                    key={reaction}
                    src={reactionIconMap[reaction]}
                    alt={`${reaction}_icon`}
                    className={`size-[18px] ${
                      index > 0 ? "-ml-[1.5px]" : ""
                    } z-${10 - index} ring-[1.5px] ring-white rounded-full`}
                  />
                ))}
              </div>
              <span className="text-gray-primary">{post.reaction.total}</span>
            </div>
          )}
          <div className="gap-2">
            {post.commentCount > 0 && (
              <button className="text-gray-500 dark:text-gray-300">
                {post.commentCount} Comments
              </button>
            )}
            {/* <button className="text-gray-500 dark:text-gray-300">
              125 Shares
            </button> */}
          </div>
        </div>
      )}
      {/* POST ACTIONS */}
      <div className="flex px-2 py-1 gap-3 border-t border-gray-300 font-thin text-gray-500 *:flex-1 *:flex *:items-center *:justify-center *:gap-2 *:py-1.5 *:cursor-pointer *:rounded-md *:hover:bg-gray-100 *:focus:bg-gray-200 *:focus:outline-none">
        <ReactButton
          defaultType={userReactionType}
          postId={post.id}
          authorId={post.author.id}
        />
        <div onClick={() => setOpenComment(true)}>
          <i className="fa-regular fa-comment text-xl"></i>
          <span className="font-semibold text-normal">Comment</span>
        </div>
        <div>
          <i className="fa-regular fa-bookmark text-xl"></i>
          <span className="font-semibold text-normal">Save</span>
        </div>
      </div>

      {openComment && (
        <CommentList postId={post.id} authorId={post.author.id} />
      )}
    </div>
  );
};

export const PostSkeleton = () => {
  return (
    <div className="h-auto w-full rounded-md bg-white shadow dark:bg-neutral-800 animate-pulse">
      {/* Header Skeleton */}
      <div className="flex items-center space-x-2 p-2.5 px-4">
        <div className="size-10 rounded-full bg-gray-300 dark:bg-neutral-700" />
        <div className="flex flex-col gap-1 flex-grow">
          <div className="h-4 w-32 rounded bg-gray-300 dark:bg-neutral-700" />
          <div className="h-3 w-20 rounded bg-gray-200 dark:bg-neutral-600" />
        </div>
        <div className="size-8 rounded-full bg-gray-200 dark:bg-neutral-600" />
      </div>

      {/* Caption Skeleton */}
      <div className="mb-2 px-3">
        <div className="h-4 w-3/4 rounded bg-gray-300 dark:bg-neutral-700" />
      </div>

      {/* Image Skeleton */}
      <div className="h-76 max-h-100 w-full bg-gray-300 dark:bg-neutral-700" />

      {/* Reaction/Comment Skeleton */}
      <div className="flex items-center justify-between border-b border-gray-300 py-2 text-sm dark:border-neutral-700 px-3">
        <div className="flex space-x-1">
          <div className="size-[18px] rounded-full bg-gray-400 ring-2 ring-white" />
          <div className="size-[18px] rounded-full bg-gray-400 ring-2 ring-white -ml-1" />
          <div className="size-[18px] rounded-full bg-gray-400 ring-2 ring-white -ml-1" />
        </div>
        <div className="h-4 w-16 rounded bg-gray-300 dark:bg-neutral-700" />
      </div>
    </div>
  );
};

export default Post;
