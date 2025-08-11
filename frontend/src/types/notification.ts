export type Notifications = {
  id: string;
  type: string;
  createdAt: Date;
  sender: {
    id: string;
    firstName: string;
    lastName: string;
    avatarUrl: string;
  };
}[];
