
import React, { useState } from 'react';
import { Post, User } from '../types';
import { db } from '../services/db';
import { geminiService } from '../services/geminiService';

interface PostCardProps {
  post: Post;
  author: User;
  currentUser: User;
  onPostUpdate: (updatedPost: Post) => void;
  onAuthorClick: (userId: string) => void;
}

const PostCard: React.FC<PostCardProps> = ({ post, author, currentUser, onPostUpdate, onAuthorClick }) => {
  const [commentText, setCommentText] = useState('');
  const [isLiking, setIsLiking] = useState(false);
  const [isCommenting, setIsCommenting] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);

  const isLiked = post.likes.includes(currentUser.id);

  const handleLike = async () => {
    setIsLiking(true);
    try {
      const updated = await db.toggleLike(post.id, currentUser.id);
      onPostUpdate(updated);
    } finally {
      setIsLiking(false);
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setIsCommenting(true);
    try {
      const updated = await db.addComment(post.id, currentUser.id, commentText);
      onPostUpdate(updated);
      setCommentText('');
    } finally {
      setIsCommenting(false);
    }
  };

  const handleAiSuggestComment = async () => {
    setIsSuggesting(true);
    try {
      const suggestion = await geminiService.suggestComment(post.content);
      setCommentText(suggestion.replace(/^"(.*)"$/, '$1')); // Strip quotes if any
    } finally {
      setIsSuggesting(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 mb-6 overflow-hidden">
      {/* Post Header */}
      <div className="p-4 flex items-center gap-3">
        <img
          src={author.avatar}
          alt={author.username}
          className="w-10 h-10 rounded-full cursor-pointer object-cover"
          onClick={() => onAuthorClick(author.id)}
        />
        <div>
          <h3 className="font-semibold text-slate-900 cursor-pointer hover:underline" onClick={() => onAuthorClick(author.id)}>
            {author.fullName}
          </h3>
          <p className="text-xs text-slate-500">@{author.username} • {new Date(post.createdAt).toLocaleDateString()}</p>
        </div>
      </div>

      {/* Post Content */}
      <div className="px-4 pb-3">
        <p className="text-slate-800 whitespace-pre-wrap">{post.content}</p>
      </div>

      {/* Post Image */}
      {post.imageUrl && (
        <div className="border-y border-slate-100">
          <img src={post.imageUrl} alt="Post media" className="w-full max-h-[500px] object-cover" />
        </div>
      )}

      {/* Post Actions */}
      <div className="px-4 py-2 flex items-center gap-6 border-t border-slate-50">
        <button
          onClick={handleLike}
          disabled={isLiking}
          className={`flex items-center gap-2 text-sm font-medium transition-colors ${
            isLiked ? 'text-rose-500' : 'text-slate-600 hover:text-rose-500'
          }`}
        >
          <i className={`${isLiked ? 'fa-solid' : 'fa-regular'} fa-heart text-lg`}></i>
          {post.likes.length}
        </button>
        <button className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors">
          <i className="fa-regular fa-comment text-lg"></i>
          {post.comments.length}
        </button>
        <button className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-sky-600 transition-colors">
          <i className="fa-solid fa-share-nodes text-lg"></i>
        </button>
      </div>

      {/* Comments Section */}
      <div className="bg-slate-50 px-4 py-4 border-t border-slate-100">
        {post.comments.length > 0 && (
          <div className="space-y-3 mb-4">
            {post.comments.map(comment => (
              <div key={comment.id} className="flex gap-2">
                <div className="flex-1 bg-white p-2 rounded-lg border border-slate-200 text-sm">
                  <span className="font-semibold text-indigo-600 mr-2">@{comment.userId === currentUser.id ? 'me' : comment.userId}</span>
                  <span className="text-slate-700">{comment.content}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleComment} className="flex items-center gap-2">
          <input
            type="text"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Write a comment..."
            className="flex-1 bg-white border border-slate-200 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          />
          <button
            type="button"
            onClick={handleAiSuggestComment}
            disabled={isSuggesting}
            className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors"
            title="AI Suggest Comment"
          >
            <i className={`fa-solid fa-wand-magic-sparkles ${isSuggesting ? 'animate-pulse' : ''}`}></i>
          </button>
          <button
            type="submit"
            disabled={isCommenting || !commentText.trim()}
            className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors disabled:opacity-50"
          >
            <i className="fa-solid fa-paper-plane"></i>
          </button>
        </form>
      </div>
    </div>
  );
};

export default PostCard;
