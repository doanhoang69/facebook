export interface FriendRequestNotificationDto {
  id: string;
  message: string;
  type: string;
  createdAt: Date;
  sender: {
    id: string;
    firstName: string;
    lastName: string;
    avatar: string;
  };
}
