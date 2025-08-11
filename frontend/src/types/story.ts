export type IStory = {
  id: string;
  image: string;
  author: {
    firstName: string;
    lastName: string;
    avatarUrl: string;
  };
  isSeen: boolean;
  createdAt: Date;
};
