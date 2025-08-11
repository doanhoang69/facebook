import type { IUserPreview } from "../types/user";

export const getButtonText = (user: IUserPreview) => {
  switch (user.relationship) {
    case "NONE":
      return "Add friend";
    case "ISPENDING":
      return "Cancel request";
    case "ISRECEIVED":
      return "Accept request";
  }
};
