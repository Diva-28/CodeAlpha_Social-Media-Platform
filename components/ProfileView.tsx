
import React, { useState } from 'react';
import { User, Post } from '../types';
import { db } from '../services/db';
import PostCard from './PostCard';

interface ProfileViewProps {
  user: User;
  currentUser: User;
  posts: Post[];
  onBack: () => void;
  onUpdateUser: (updatedUser: User) => void;
  onPostUpdate: (updatedPost: Post) => void;
  onAuthorClick: (userId: string) => void;
}

const ProfileView: React.FC<ProfileViewProps> = ({ 
  user, 
  currentUser, 
  posts, 
  onBack, 
  onUpdateUser, 
  onPostUpdate,
  onAuthorClick
}) => {
  const isOwnProfile = user.id === currentUser.id;
  const isFollowing = currentUser.following.includes(user.id);
  const [loading, setLoading] = useState(false);

  const handleFollowToggle = async () => {
    setLoading(true);
    try {
      const { target, current } = await db.toggleFollow(user.id, currentUser.id);
      onUpdateUser(target);
      // We also need to update the global current user in the parent App
    } finally {
      setLoading(false);
    }
  };

  const userPosts = posts.filter(p => p.userId === user.id);

  return (
    <div className="max-w-2xl mx-auto pb-10">
      {/* Header Nav */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-md px-4 py-3 flex items-center gap-6 border-b border-slate-200">
        <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
          <i className="fa-solid fa-arrow-left"></i>
        </button>
        <div>
          <h2 className="font-bold text-lg">{user.fullName}</h2>
          <p className="text-xs text-slate-500">{userPosts.length} Posts</p>
        </div>
      </div>

      {/* Banner */}
      <div className="h-48 bg-slate-200">
        <img src={user.banner} alt="Banner" className="w-full h-full object-cover" />
      </div>

      {/* Profile Info */}
      <div className="px-4 relative -mt-16 mb-6">
        <div className="flex justify-between items-end">
          <img
            src={user.avatar}
            alt={user.username}
            className="w-32 h-32 rounded-full border-4 border-white shadow-sm object-cover"
          />
          <div className="pb-4">
            {isOwnProfile ? (
              <button className="px-6 py-2 border border-slate-300 rounded-full font-semibold hover:bg-slate-50 transition-colors">
                Edit Profile
              </button>
            ) : (
              <button
                onClick={handleFollowToggle}
                disabled={loading}
                className={`px-6 py-2 rounded-full font-semibold transition-colors ${
                  isFollowing 
                    ? 'border border-slate-300 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200' 
                    : 'bg-indigo-600 text-white hover:bg-indigo-700'
                }`}
              >
                {isFollowing ? 'Unfollow' : 'Follow'}
              </button>
            )}
          </div>
        </div>

        <div className="mt-4">
          <h1 className="text-xl font-extrabold text-slate-900">{user.fullName}</h1>
          <p className="text-slate-500 text-sm">@{user.username}</p>
        </div>

        <p className="mt-4 text-slate-800 leading-relaxed">{user.bio}</p>

        <div className="mt-4 flex gap-4 text-sm">
          <p className="text-slate-500">
            <span className="font-bold text-slate-900">{user.following.length}</span> Following
          </p>
          <p className="text-slate-500">
            <span className="font-bold text-slate-900">{user.followers.length}</span> Followers
          </p>
          <p className="text-slate-500">
            <i className="fa-regular fa-calendar-days mr-1"></i>
            Joined {new Date(user.joinDate).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 mb-6">
        <button className="flex-1 py-4 font-bold border-b-4 border-indigo-600 text-indigo-600">Posts</button>
        <button className="flex-1 py-4 font-semibold text-slate-500 hover:bg-slate-50">Replies</button>
        <button className="flex-1 py-4 font-semibold text-slate-500 hover:bg-slate-50">Media</button>
        <button className="flex-1 py-4 font-semibold text-slate-500 hover:bg-slate-50">Likes</button>
      </div>

      {/* Posts */}
      <div className="space-y-4">
        {userPosts.length > 0 ? (
          userPosts.map(post => (
            <PostCard
              key={post.id}
              post={post}
              author={user}
              currentUser={currentUser}
              onPostUpdate={onPostUpdate}
              onAuthorClick={onAuthorClick}
            />
          ))
        ) : (
          <div className="text-center py-10 text-slate-500">
            <i className="fa-regular fa-note-sticky text-4xl mb-4 block"></i>
            No posts yet.
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfileView;
