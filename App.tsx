
import React, { useState, useEffect, useCallback } from 'react';
import { User, Post, AppView } from './types';
import { db } from './services/db';
import { CURRENT_USER_ID } from './constants';
import { geminiService } from './services/geminiService';
import PostCard from './components/PostCard';
import ProfileView from './components/ProfileView';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [currentView, setCurrentView] = useState<AppView>('home');
  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(null);
  const [newPostContent, setNewPostContent] = useState('');
  const [isCreatingPost, setIsCreatingPost] = useState(false);
  const [isImprovingCaption, setIsImprovingCaption] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [allUsers, allPosts] = await Promise.all([
        db.fetchUsers(),
        db.fetchPosts()
      ]);
      setUsers(allUsers);
      setPosts(allPosts);
      const current = allUsers.find(u => u.id === CURRENT_USER_ID);
      if (current) setCurrentUser(current);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostContent.trim() || !currentUser) return;
    setIsCreatingPost(true);
    try {
      const newPost = await db.createPost(currentUser.id, newPostContent);
      setPosts(prev => [newPost, ...prev]);
      setNewPostContent('');
    } finally {
      setIsCreatingPost(false);
    }
  };

  const handleImproveCaption = async () => {
    if (!newPostContent.trim()) return;
    setIsImprovingCaption(true);
    try {
      const improved = await geminiService.improveCaption(newPostContent);
      setNewPostContent(improved);
    } finally {
      setIsImprovingCaption(false);
    }
  };

  const handlePostUpdate = (updatedPost: Post) => {
    setPosts(prev => prev.map(p => p.id === updatedPost.id ? updatedPost : p));
  };

  const navigateToProfile = (userId: string) => {
    setSelectedProfileId(userId);
    setCurrentView('profile');
  };

  const handleUserUpdate = (updatedUser: User) => {
    setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
    if (updatedUser.id === currentUser?.id) {
      setCurrentUser(updatedUser);
    }
    // Also update target profile if currently viewing
    if (selectedProfileId === updatedUser.id) {
      // Re-load to ensure sync
      loadData();
    }
  };

  if (isLoading || !currentUser) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-slate-50">
        <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-slate-600 font-medium">Brewing your social feed...</p>
      </div>
    );
  }

  const viewingUser = selectedProfileId ? users.find(u => u.id === selectedProfileId) : currentUser;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Mobile Nav Header */}
      <header className="md:hidden sticky top-0 z-20 bg-white/80 backdrop-blur-md px-4 py-3 flex justify-between items-center border-b border-slate-200">
        <h1 className="text-xl font-black text-indigo-600 tracking-tighter">VIBESHARE</h1>
        <img src={currentUser.avatar} alt="Profile" className="w-8 h-8 rounded-full border border-indigo-100" />
      </header>

      <div className="max-w-7xl mx-auto flex">
        {/* Left Sidebar - Navigation */}
        <aside className="hidden md:flex flex-col w-64 lg:w-72 h-screen sticky top-0 p-4 border-r border-slate-200">
          <div className="px-4 py-6">
            <h1 className="text-2xl font-black text-indigo-600 tracking-tighter">VIBESHARE</h1>
          </div>
          <nav className="flex-1 space-y-2">
            <button 
              onClick={() => setCurrentView('home')}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-full text-lg font-semibold transition-colors ${currentView === 'home' ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-slate-100'}`}
            >
              <i className="fa-solid fa-house"></i> Home
            </button>
            <button className="w-full flex items-center gap-4 px-4 py-3 rounded-full text-lg font-semibold hover:bg-slate-100 transition-colors">
              <i className="fa-solid fa-hashtag"></i> Explore
            </button>
            <button className="w-full flex items-center gap-4 px-4 py-3 rounded-full text-lg font-semibold hover:bg-slate-100 transition-colors">
              <i className="fa-solid fa-bell"></i> Notifications
            </button>
            <button 
              onClick={() => navigateToProfile(currentUser.id)}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-full text-lg font-semibold transition-colors ${currentView === 'profile' && selectedProfileId === currentUser.id ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-slate-100'}`}
            >
              <i className="fa-solid fa-user"></i> Profile
            </button>
          </nav>

          <div className="p-4 bg-indigo-600 rounded-2xl text-white">
            <p className="text-sm font-medium opacity-80">Welcome back,</p>
            <p className="text-lg font-bold">{currentUser.fullName}</p>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 min-h-screen border-r border-slate-200">
          {currentView === 'home' ? (
            <div className="max-w-2xl mx-auto">
              {/* Home Header */}
              <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-md px-4 py-4 border-b border-slate-200">
                <h2 className="text-xl font-bold">Home</h2>
              </div>

              {/* Create Post */}
              <div className="p-4 bg-white border-b border-slate-200">
                <div className="flex gap-4">
                  <img src={currentUser.avatar} alt="Me" className="w-12 h-12 rounded-full object-cover" />
                  <div className="flex-1">
                    <textarea
                      value={newPostContent}
                      onChange={(e) => setNewPostContent(e.target.value)}
                      placeholder="What's happening?"
                      className="w-full bg-transparent text-xl resize-none focus:outline-none border-none py-2"
                      rows={2}
                    ></textarea>
                    
                    <div className="flex justify-between items-center pt-3 border-t border-slate-100">
                      <div className="flex gap-2 text-indigo-600">
                        <button className="p-2 hover:bg-indigo-50 rounded-full transition-colors"><i className="fa-regular fa-image"></i></button>
                        <button className="p-2 hover:bg-indigo-50 rounded-full transition-colors"><i className="fa-solid fa-list-ul"></i></button>
                        <button className="p-2 hover:bg-indigo-50 rounded-full transition-colors"><i className="fa-regular fa-face-smile"></i></button>
                        <button 
                          onClick={handleImproveCaption}
                          disabled={isImprovingCaption || !newPostContent.trim()}
                          className={`flex items-center gap-2 p-2 hover:bg-indigo-50 rounded-full transition-colors ${isImprovingCaption ? 'animate-pulse' : ''}`}
                          title="Improve with AI"
                        >
                          <i className="fa-solid fa-wand-magic-sparkles"></i>
                        </button>
                      </div>
                      <button
                        onClick={handleCreatePost}
                        disabled={isCreatingPost || !newPostContent.trim()}
                        className="bg-indigo-600 text-white px-6 py-2 rounded-full font-bold hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                      >
                        {isCreatingPost ? 'Posting...' : 'Post'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Feed */}
              <div className="divide-y divide-slate-100">
                {posts.map(post => {
                  const author = users.find(u => u.id === post.userId);
                  if (!author) return null;
                  return (
                    <PostCard
                      key={post.id}
                      post={post}
                      author={author}
                      currentUser={currentUser}
                      onPostUpdate={handlePostUpdate}
                      onAuthorClick={navigateToProfile}
                    />
                  );
                })}
              </div>
            </div>
          ) : currentView === 'profile' && viewingUser ? (
            <ProfileView
              user={viewingUser}
              currentUser={currentUser}
              posts={posts}
              onBack={() => setCurrentView('home')}
              onUpdateUser={handleUserUpdate}
              onPostUpdate={handlePostUpdate}
              onAuthorClick={navigateToProfile}
            />
          ) : null}
        </main>

        {/* Right Sidebar - Trends & Suggestions */}
        <aside className="hidden lg:flex flex-col w-80 lg:w-96 h-screen sticky top-0 p-4 space-y-4">
          <div className="bg-slate-100 rounded-2xl p-4">
            <h3 className="text-xl font-bold mb-4">Trends for you</h3>
            <div className="space-y-4">
              {['#ReactConf2025', '#AIRevolution', '#GeminiAPI', '#TailwindCSS', '#TypeScript'].map(tag => (
                <div key={tag} className="group cursor-pointer">
                  <p className="text-xs text-slate-500">Trending</p>
                  <p className="font-bold group-hover:underline">{tag}</p>
                  <p className="text-xs text-slate-500">{(Math.random() * 10).toFixed(1)}K posts</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-100 rounded-2xl p-4">
            <h3 className="text-xl font-bold mb-4">Who to follow</h3>
            <div className="space-y-4">
              {users.filter(u => u.id !== currentUser.id && !currentUser.following.includes(u.id)).slice(0, 3).map(user => (
                <div key={user.id} className="flex items-center justify-between group">
                  <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigateToProfile(user.id)}>
                    <img src={user.avatar} alt={user.username} className="w-10 h-10 rounded-full object-cover" />
                    <div className="overflow-hidden">
                      <p className="font-bold text-sm truncate">{user.fullName}</p>
                      <p className="text-xs text-slate-500 truncate">@{user.username}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => navigateToProfile(user.id)}
                    className="bg-slate-900 text-white text-xs font-bold px-4 py-2 rounded-full hover:bg-slate-800"
                  >
                    View
                  </button>
                </div>
              ))}
            </div>
          </div>

          <footer className="px-4 text-xs text-slate-500">
            <div className="flex flex-wrap gap-x-4 gap-y-1 mb-2">
              <a href="#" className="hover:underline">Privacy Policy</a>
              <a href="#" className="hover:underline">Terms of Service</a>
              <a href="#" className="hover:underline">Cookies</a>
              <a href="#" className="hover:underline">More</a>
            </div>
            <p>© 2025 VibeShare Corp.</p>
          </footer>
        </aside>
      </div>

      {/* Mobile Tab Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-6 py-3 flex justify-between items-center z-20">
        <button 
          onClick={() => setCurrentView('home')}
          className={`text-2xl ${currentView === 'home' ? 'text-indigo-600' : 'text-slate-400'}`}
        >
          <i className="fa-solid fa-house"></i>
        </button>
        <button className="text-2xl text-slate-400">
          <i className="fa-solid fa-magnifying-glass"></i>
        </button>
        <button className="bg-indigo-600 text-white w-12 h-12 rounded-full shadow-lg -mt-8 flex items-center justify-center text-xl">
          <i className="fa-solid fa-plus"></i>
        </button>
        <button className="text-2xl text-slate-400">
          <i className="fa-solid fa-bell"></i>
        </button>
        <button 
          onClick={() => navigateToProfile(currentUser.id)}
          className={`text-2xl ${currentView === 'profile' && selectedProfileId === currentUser.id ? 'text-indigo-600' : 'text-slate-400'}`}
        >
          <i className="fa-solid fa-user"></i>
        </button>
      </div>
    </div>
  );
};

export default App;
