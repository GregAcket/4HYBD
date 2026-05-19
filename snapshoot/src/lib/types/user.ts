export type UserRegister = {
  email: string;
  password: string;
  confirmPassword: string;
  pseudo: string;
};

export type UserLogin = {
  email: string;
  password: string;
};

export interface UserProfile {
  uid: string;
  email: string;
  pseudo: string;
  avatarUrl?: string;
  bio?: string;
  location?: string;
  lat?: number;
  lng?: number;
  snapsCount?: number;
  friendsCount?: number;
  viewsCount?: number;
}

export type UpdateUserPayload = {
  pseudo?: string;
  bio?: string;
  location?: string;
  avatarUrl?: string;
  lat?: number;
  lng?: number;
};
