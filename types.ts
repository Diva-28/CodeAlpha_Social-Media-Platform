
export interface User {
  id: string;
  username: string;
  fullName: string;
  bio: string;
  avatar: string;
  banner: string;
  followers: string[]; // User IDs
  following: string[]; // User IDs
  joinDate: string;
}

export interface Post {
  id: string;
  userId: string;
  content: string;
  imageUrl?: string;
  likes: string[]; // User IDs
  comments: Comment[];
  createdAt: string;
}

export interface Comment {
  id: string;
  userId: string;
  content: string;
  createdAt: string;
}

export type AppView = 'home' | 'profile' | 'explore' | 'notifications';
