import { Fragment, useEffect, useRef } from "react";
import { cn } from "../../utils";
import Post, { PostSkeleton } from "../elements/Post";
import type { TPostView } from "../../types/post";
import { useInfiniteFeeds } from "../../hooks/post/useFeeds";

interface IProps {
  postsView?: TPostView;
}

const PostList = ({ postsView }: IProps) => {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
    useInfiniteFeeds();
  const posts = data?.pages.flatMap((page) => page) || [];

  const observerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!observerRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 1.0 }
    );

    observer.observe(observerRef.current);

    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage]);

  return (
    <div className="mt-4">
      <div
        className={cn(
          "grid gap-2",
          postsView === "gridView" ? "grid-cols-2" : "grid-cols-1"
        )}
      >
        {isLoading ? (
          Array.from({ length: 2 }).map((_, index) => (
            <PostSkeleton key={index} />
          ))
        ) : posts.length ? (
          posts.map((post, index) => (
            <Fragment key={post.id}>
              <Post post={post} />
              {index === posts.length - 2 && <div ref={observerRef} />}
            </Fragment>
          ))
        ) : (
          <p className="text-gray-500 dark:text-gray-400 text-center col-span-full">
            No posts yet!
          </p>
        )}

        {isFetchingNextPage &&
          Array.from({ length: 2 }).map((_, index) => (
            <PostSkeleton key={`loading-${index}`} />
          ))}
      </div>
    </div>
  );
};

export default PostList;
