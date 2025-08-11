const StorySkeleton = () => {
  return (
    <div className="relative bg-[rgba(0,0,0,.6)] h-full cursor-pointer rounded-xl flex items-center">
      <div className="w-full h-full bg-gray-300 animate-pulse rounded-xl"></div>

      <div className="absolute top-3 left-3 border-4 border-gray-300 rounded-full overflow-hidden">
        <div className="w-8 h-8 bg-gray-300 animate-pulse rounded-full"></div>
      </div>

      <div className="absolute w-full px-3 bottom-2">
        <div className="w-20 h-3 bg-gray-300 animate-pulse rounded"></div>
      </div>
    </div>
  );
};

export default StorySkeleton;
