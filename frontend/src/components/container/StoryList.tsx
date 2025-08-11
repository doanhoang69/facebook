import { useGetStories } from "../../hooks/story/useGetStories";
import Story from "../elements/Story";
import StorySkeleton from "../elements/StorySkeleton";

const StoryList = () => {
  const { data: stories = [], isLoading } = useGetStories();

  if (isLoading) {
    return (
      <>
        {[...Array(5)].map((_, index) => (
          <StorySkeleton key={index} />
        ))}
      </>
    );
  }

  if (stories.length === 0) {
    return <p>No stories available</p>;
  }

  return (
    <>
      {stories.map((story) => (
        <Story key={story.id} story={story} />
      ))}
    </>
  );
};

export default StoryList;
