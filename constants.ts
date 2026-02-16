
import { User, Post } from './types';

export const INITIAL_USERS: User[] = [
  {
    id: 'user_1',
    username: 'alex_codes',
    fullName: 'Alex Rivera',
    bio: 'Building the future of the web. React enthusiast & coffee lover. ☕️🚀',
    avatar: 'https://picsum.photos/id/64/200/200',
    banner: 'https://picsum.photos/id/122/800/300',
    followers: ['user_2', 'user_3'],
    following: ['user_2'],
    joinDate: '2023-01-15',
  },
  {
    id: 'user_2',
    username: 'sarah_design',
    fullName: 'Sarah Chen',
    bio: 'UI/UX Designer | Nature Photographer | Minimalist',
    avatar: 'https://picsum.photos/id/65/200/200',
    banner: 'https://picsum.photos/id/111/800/300',
    followers: ['user_1'],
    following: ['user_1', 'user_3'],
    joinDate: '2023-02-20',
  },
  {
    id: 'user_3',
    username: 'tech_explorer',
    fullName: 'Jordan Smith',
    bio: 'Exploring AI and Machine Learning. Forever a student.',
    avatar: 'https://picsum.photos/id/103/200/200',
    banner: 'https://picsum.photos/id/110/800/300',
    followers: ['user_2'],
    following: ['user_1'],
    joinDate: '2023-03-05',
  },
];

export const INITIAL_POSTS: Post[] = [
  {
    id: 'post_1',
    userId: 'user_1',
    content: 'Just launched my new React project! The Gemini API integration is working like a charm. 💎✨ #webdev #reactjs',
    imageUrl: 'https://picsum.photos/id/1/600/400',
    likes: ['user_2', 'user_3'],
    comments: [
      { id: 'c1', userId: 'user_2', content: 'Looks amazing, Alex! Can\'t wait to see the code.', createdAt: new Date().toISOString() }
    ],
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: 'post_2',
    userId: 'user_2',
    content: 'Morning hike at the Redwoods. There\'s nothing quite like fresh air to clear your head. 🌲⛰️',
    imageUrl: 'https://picsum.photos/id/10/600/400',
    likes: ['user_1'],
    comments: [],
    createdAt: new Date(Date.now() - 7200000).toISOString(),
  }
];

export const CURRENT_USER_ID = 'user_1';
