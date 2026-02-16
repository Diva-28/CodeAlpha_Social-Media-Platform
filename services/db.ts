
import { User, Post, Comment } from '../types';
import { INITIAL_USERS, INITIAL_POSTS } from '../constants';

const USERS_KEY = 'vibeshare_users';
const POSTS_KEY = 'vibeshare_posts';

class DatabaseService {
  constructor() {
    if (!localStorage.getItem(USERS_KEY)) {
      localStorage.setItem(USERS_KEY, JSON.stringify(INITIAL_USERS));
    }
    if (!localStorage.getItem(POSTS_KEY)) {
      localStorage.setItem(POSTS_KEY, JSON.stringify(INITIAL_POSTS));
    }
  }

  private getUsers(): User[] {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  }

  private saveUsers(users: User[]) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  private getPosts(): Post[] {
    return JSON.parse(localStorage.getItem(POSTS_KEY) || '[]');
  }

  private savePosts(posts: Post[]) {
    localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
  }

  // --- API Methods ---

  async fetchUsers(): Promise<User[]> {
    return this.getUsers();
  }

  async fetchUser(id: string): Promise<User | undefined> {
    return this.getUsers().find(u => u.id === id);
  }

  async fetchPosts(): Promise<Post[]> {
    return this.getPosts().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async createPost(userId: string, content: string, imageUrl?: string): Promise<Post> {
    const newPost: Post = {
      id: `post_${Date.now()}`,
      userId,
      content,
      imageUrl,
      likes: [],
      comments: [],
      createdAt: new Date().toISOString()
    };
    const posts = [newPost, ...this.getPosts()];
    this.savePosts(posts);
    return newPost;
  }

  async toggleLike(postId: string, userId: string): Promise<Post> {
    const posts = this.getPosts();
    const postIndex = posts.findIndex(p => p.id === postId);
    if (postIndex === -1) throw new Error('Post not found');

    const post = posts[postIndex];
    if (post.likes.includes(userId)) {
      post.likes = post.likes.filter(id => id !== userId);
    } else {
      post.likes.push(userId);
    }

    posts[postIndex] = post;
    this.savePosts(posts);
    return post;
  }

  async addComment(postId: string, userId: string, content: string): Promise<Post> {
    const posts = this.getPosts();
    const postIndex = posts.findIndex(p => p.id === postId);
    if (postIndex === -1) throw new Error('Post not found');

    const post = posts[postIndex];
    const newComment: Comment = {
      id: `c_${Date.now()}`,
      userId,
      content,
      createdAt: new Date().toISOString()
    };
    post.comments.push(newComment);
    posts[postIndex] = post;
    this.savePosts(posts);
    return post;
  }

  async toggleFollow(targetId: string, currentUserId: string): Promise<{ target: User, current: User }> {
    const users = this.getUsers();
    const targetIdx = users.findIndex(u => u.id === targetId);
    const currentIdx = users.findIndex(u => u.id === currentUserId);

    if (targetIdx === -1 || currentIdx === -1) throw new Error('User not found');

    const target = users[targetIdx];
    const current = users[currentIdx];

    if (current.following.includes(targetId)) {
      current.following = current.following.filter(id => id !== targetId);
      target.followers = target.followers.filter(id => id !== currentUserId);
    } else {
      current.following.push(targetId);
      target.followers.push(currentUserId);
    }

    this.saveUsers(users);
    return { target, current };
  }
}

export const db = new DatabaseService();
