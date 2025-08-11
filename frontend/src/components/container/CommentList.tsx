import { useEffect, useRef, useState, type FormEvent } from "react";
import { useAuthContext } from "../../contexts/AuthContext";
import { useGetComments } from "../../hooks/post/useGetComments";
import Avatar from "../atoms/Avatar";
import { useCommentPost } from "../../hooks/post/useCommentPost";
import moment from "moment";

interface CommentListProps {
  authorId: string;
  postId: string;
}

const CommentList = ({ postId, authorId }: CommentListProps) => {
  const { user } = useAuthContext();
  const { data, isFetching } = useGetComments(postId);
  const { mutate: comment, isPending } = useCommentPost();
  const comments = data || [];

  const commentInputRef = useRef<HTMLTextAreaElement>(null);
  const commentsContainerRef = useRef<HTMLDivElement>(null);
  const [commentValue, setCommentValue] = useState<string>("");

  const handleCommentPost = (e: FormEvent) => {
    e.preventDefault();
    if (commentValue.trim() === "") return;

    comment(
      {
        authorId,
        postId,
        content: commentValue,
      },
      {
        onSuccess: () => {
          setCommentValue("");
        },
      }
    );
  };

  useEffect(() => {
    if (!isFetching) {
      commentInputRef.current?.focus();
    }
  }, [isFetching]);

  useEffect(() => {
    if (commentsContainerRef.current) {
      commentsContainerRef.current.scrollTop =
        commentsContainerRef.current.scrollHeight;
    }
  }, [comments]);

  if (isFetching) {
    return (
      <div className="pt-2 pb-4 pl-3 pr-10 border-t border-gray-200 flex flex-col gap-4">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="flex gap-1.5 animate-pulse">
            <div className="rounded-full bg-gray-300 size-8"></div>

            <div className="flex flex-col gap-2">
              <div className="bg-gray-300 rounded w-24 h-3"></div>
              <div className="bg-gray-300 rounded w-36 h-4"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <>
      {comments.length === 0 ? (
        <div className="text-gray-primary border-t border-gray-300 flex flex-col items-center">
          <i className="fa-solid fa-message-lines text-gray-400 text-[50px]"></i>
          <p className="font-medium text-xl">No comments yet</p>
          <p className="text-[17px]">Be the first to commment.</p>
        </div>
      ) : (
        <div
          ref={commentsContainerRef}
          className="max-h-[300px] overflow-auto pt-2 pb-4 pl-3 pr-10 border-t border-gray-200 flex flex-col gap-4"
        >
          {comments.map((comment) => (
            <div key={comment.id} className="flex gap-1.5">
              <Avatar
                userId={comment.user.id}
                url={comment.user.avatarUrl}
                size={8}
              />

              <div>
                <div className="bg-[#f0f2f5] rounded-2xl px-3 py-2 text-dark">
                  <p className="text-[13px] font-semibold leading-none">
                    {comment.user.firstName} {comment.user.lastName}
                  </p>
                  <p className="text-normal">{comment.content}</p>
                </div>

                <p className="mt-1 text-gray-primary flex gap-3 items-center text-xs pl-2">
                  <span className="font-medium">
                    {moment(comment.createdAt).fromNow()}
                  </span>
                  <span className="font-bold">Like</span>
                  <span>Reply</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-1.5 p-3 border-t-2 border-gray-200">
        <Avatar userId={user?.id!} url={user?.avatarUrl} size={8} />
        <form onSubmit={handleCommentPost} className="w-full flex gap-2">
          <textarea
            name="comment"
            id="comment"
            placeholder="Enter your comment here..."
            className="w-full px-3 py-2 resize-none bg-[#f0f2f5] text-normal focus:outline-none rounded-2xl"
            ref={commentInputRef}
            value={commentValue}
            onChange={(e) => setCommentValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleCommentPost(e);
              }
            }}
          />

          <button
            type="submit"
            disabled={isPending || !commentValue.trim()}
            className={`size-9 flex items-center justify-center rounded-full cursor-pointer hover:bg-gray-100 ${
              !commentValue.trim() ? "text-gray-400" : "text-primary"
            }`}
          >
            <i className="fa-solid fa-paper-plane-top text-lg"></i>
          </button>
        </form>
      </div>
    </>
  );
};

export default CommentList;
