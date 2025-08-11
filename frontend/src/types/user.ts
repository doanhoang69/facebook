import type { IPost } from "./post";

export type Gender = "male" | "female";

export type IUserPreview = {
  id: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string;
  relationship: "NONE" | "FRIEND" | "ISPENDING" | "ISRECEIVED";
};

export type IFriend = {
  id: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string;
};

export type IUser = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  nickname: string;
  avatarUrl?: string;
  coverUrl?: string;
  bio?: string;
  gender: Gender;
  hometown?: string;
  currentCity?: string;
  work?: string;
  education?: string;
  website?: string;
  posts: IPost[];
  relationship: "NONE" | "FRIEND" | "ISPENDING" | "ISRECEIVED";
};
