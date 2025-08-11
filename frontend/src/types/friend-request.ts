export interface FriendRequestNotification {
  id: string;
  type: string;
  createdAt: Date;
  sender: {
    id: string;
    firstName: string;
    lastName: string;
    avatar: string;
  };
}
