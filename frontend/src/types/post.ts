export type TPostView = "gridView" | "listView";

export interface IPost {
  id: string;
  caption?: string;
  imageUrl?: string;
  privacy: string;
  createdAt: string;
  updatedAt: Date;
  author: {
    id: string;
    firstName: string;
    lastName: string;
    avatarUrl?: string;
  };
  reaction: {
    list: {
      userId: string;
      type: "like" | "love" | "haha" | "wow" | "sad" | "angry";
    }[];
    total: number;
    top: string[];
  };
  commentCount: number;
}

export interface IComment {
  id: string;
  content: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    avatarUrl: string;
  };
  createdAt: Date;
}
