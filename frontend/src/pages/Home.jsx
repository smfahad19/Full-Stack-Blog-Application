import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { postsAPI, usersAPI, jobsAPI } from '../services/api'; // ✅ jobsAPI import add karo
import { Heart, MessageCircle, Share, MoreHorizontal, Clock, User, Copy, Check, Briefcase, MapPin, DollarSign } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]); // ✅ NEW: Jobs state
  const [loading, setLoading] = useState(true);
  const [showShareOptions, setShowShareOptions] = useState({});
  const [copiedPostId, setCopiedPostId] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [postsResponse, usersResponse, jobsResponse] = await Promise.all([
        postsAPI.getAll(),
        usersAPI.getAll(),
        jobsAPI.getJobOpportunities() // ✅ NEW: Fetch jobs
      ]);
      
      console.log('Users data:', usersResponse.data);
      console.log('Posts data:', postsResponse.data);
      console.log('Jobs data:', jobsResponse.data); // ✅ NEW: Log jobs
      
      // Create a map of user IDs to their avatars and profiles
      const userProfileMap = {};
      usersResponse.data.forEach(userItem => {
        userProfileMap[userItem.id] = {
          avatar: userItem.avatar,
          username: userItem.username,
          bio: userItem.bio,
          website: userItem.website
        };
      });
      
      // Add user profiles to posts
      const postsWithProfiles = postsResponse.data.map(post => ({
        ...post,
        userProfile: userProfileMap[post.author_id] || null
      }));
      
      // 🔄 RANDOMIZE USERS ORDER
      const shuffledUsers = [...usersResponse.data].sort(() => Math.random() - 0.5);
      
      setPosts(postsWithProfiles);
      setUsers(shuffledUsers);
      setJobs(jobsResponse.data); // ✅ NEW: Set jobs data
    } catch (error) {
      toast.error('Failed to load data');
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (postId) => {
    if (!user) {
      toast.error('Please login to like posts');
      return;
    }

    try {
      const response = await postsAPI.like(postId);
      const { liked } = response.data;
      
      setPosts(posts.map(post => 
        post.id === postId 
          ? { 
              ...post, 
              like_count: liked ? post.like_count + 1 : post.like_count - 1,
              is_liked: liked 
            } 
          : post
      ));
      
      toast.success(liked ? 'Post liked!' : 'Post unliked');
    } catch (error) {
      toast.error('Failed to like post');
    }
  };

  const toggleShareOptions = (postId) => {
    setShowShareOptions(prev => ({
      ...prev,
      [postId]: !prev[postId]
    }));
  };

  const copyPostLink = async (postId) => {
    const postLink = `${window.location.origin}/post/${postId}`;
    try {
      await navigator.clipboard.writeText(postLink);
      setCopiedPostId(postId);
      toast.success('Post link copied to clipboard!');
      
      // Reset copied state after 2 seconds
      setTimeout(() => {
        setCopiedPostId(null);
      }, 2000);
    } catch (error) {
      console.error('Failed to copy link:', error);
      toast.error('Failed to copy link');
    }
  };

  const shareOnSocialMedia = (platform, postId) => {
    const postLink = `${window.location.origin}/post/${postId}`;
    const postTitle = posts.find(p => p.id === postId)?.title || 'Check out this post';
    
    const shareUrls = {
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(postTitle)}&url=${encodeURIComponent(postLink)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(postLink)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(postLink)}`,
      whatsapp: `https://wa.me/?text=${encodeURIComponent(`${postTitle} ${postLink}`)}`,
      telegram: `https://t.me/share/url?url=${encodeURIComponent(postLink)}&text=${encodeURIComponent(postTitle)}`
    };

    if (shareUrls[platform]) {
      window.open(shareUrls[platform], '_blank', 'width=600,height=400');
    }
    
    setShowShareOptions(prev => ({ ...prev, [postId]: false }));
    toast.success(`Sharing on ${platform.charAt(0).toUpperCase() + platform.slice(1)}`);
  };

  const shareViaEmail = (postId) => {
    const postLink = `${window.location.origin}/post/${postId}`;
    const postTitle = posts.find(p => p.id === postId)?.title || 'Check out this post';
    
    const subject = encodeURIComponent(postTitle);
    const body = encodeURIComponent(`Check out this post: ${postLink}`);
    
    window.open(`mailto:?subject=${subject}&body=${body}`, '_self');
    setShowShareOptions(prev => ({ ...prev, [postId]: false }));
  };

  // ✅ NEW: Check if post has job opportunity
  const getPostJob = (postId) => {
    return jobs.find(job => job.post_id === postId);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-6 px-4">
      {/* Stories/Users Section */}
      <div className="bg-black border border-gray-800 rounded-xl p-4 mb-6">
        <h3 className="text-white font-semibold mb-4">Discover Users</h3>
        <div className="flex space-x-6 overflow-x-auto pb-2">
          {users.slice(0, 7).map((userItem) => (
            <Link 
              key={userItem.id} 
              to={`/profile/${userItem.id}`}
              className="flex flex-col items-center space-y-2 shrink-0 group"
            >
              <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center border-2 border-gray-700 hover:border-blue-500 transition-colors overflow-hidden">
                {userItem.avatar ? (
                  <>
                    <img 
                      src={userItem.avatar} 
                      alt={userItem.username}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                      }}
                    />
                    <div className="w-full h-full bg-gray-800 rounded-full flex items-center justify-center">
                      <span className="text-lg font-semibold text-white">
                        {userItem.username.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  </>
                ) : (
                  <span className="text-lg font-semibold text-white">
                    {userItem.username.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <span className="text-xs text-gray-300 truncate max-w-16 group-hover:text-white transition-colors">
                {userItem.username}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* Posts Section */}
      <div className="space-y-6">
        {posts.map((post) => {
          const postJob = getPostJob(post.id); // ✅ NEW: Get job for this post
          
          return (
            <div key={post.id} className="bg-black border border-gray-800 rounded-xl overflow-hidden hover:border-gray-700 transition-colors">
              {/* Post Header */}
              <div className="flex items-center justify-between p-4 border-b border-gray-800">
                <div className="flex items-center space-x-3">
                  <Link to={`/profile/${post.author_id}`} className="group">
                    <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center border-2 border-gray-700 hover:border-blue-500 transition-colors overflow-hidden">
                      {post.userProfile?.avatar ? (
                        <>
                          <img 
                            src={post.userProfile.avatar} 
                            alt={post.username}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.style.display = 'none';
                              e.target.nextSibling.style.display = 'flex';
                            }}
                          />
                          <div className="w-full h-full bg-gray-800 rounded-full flex items-center justify-center">
                            <span className="text-sm font-semibold text-white">
                              {post.username?.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        </>
                      ) : (
                        <span className="text-sm font-semibold text-white">
                          {post.username?.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>
                  </Link>
                  <div>
                    <Link 
                      to={`/profile/${post.author_id}`}
                      className="font-semibold text-white hover:text-blue-400 transition-colors block"
                    >
                      {post.username}
                    </Link>
                    <div className="flex items-center space-x-1 text-xs text-gray-400">
                      <Clock className="w-3 h-3" />
                      <span>
                        {new Date(post.created_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                  </div>
                </div>
                
                {/* Share Dropdown */}
                <div className="relative">
                  <button 
                    onClick={() => toggleShareOptions(post.id)}
                    className="text-gray-400 hover:text-white transition-colors p-1 rounded-lg hover:bg-gray-800"
                  >
                    <MoreHorizontal className="w-5 h-5" />
                  </button>
                  
                  {showShareOptions[post.id] && (
                    <div className="absolute right-0 mt-2 w-48 bg-gray-900 border border-gray-700 rounded-lg shadow-lg z-10">
                      <div className="p-2">
                        <h4 className="text-sm font-medium text-white mb-2">Share this post</h4>
                        
                        {/* Copy Link */}
                        <button
                          onClick={() => copyPostLink(post.id)}
                          className="flex items-center space-x-2 w-full px-3 py-2 text-sm text-gray-300 hover:bg-gray-800 rounded-lg transition-colors"
                        >
                          {copiedPostId === post.id ? (
                            <Check className="w-4 h-4 text-green-500" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                          <span>{copiedPostId === post.id ? 'Copied!' : 'Copy Link'}</span>
                        </button>
                        
                        {/* Social Media Sharing */}
                        <div className="grid grid-cols-2 gap-1 mt-2">
                          <button
                            onClick={() => shareOnSocialMedia('twitter', post.id)}
                            className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-300 hover:bg-blue-500/20 rounded-lg transition-colors"
                          >
                            <span className="text-blue-400">𝕏</span>
                            <span>Twitter</span>
                          </button>
                          
                          <button
                            onClick={() => shareOnSocialMedia('facebook', post.id)}
                            className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-300 hover:bg-blue-600/20 rounded-lg transition-colors"
                          >
                            <span className="text-blue-500">f</span>
                            <span>Facebook</span>
                          </button>
                          
                          <button
                            onClick={() => shareOnSocialMedia('whatsapp', post.id)}
                            className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-300 hover:bg-green-500/20 rounded-lg transition-colors"
                          >
                            <span className="text-green-500">𝑾</span>
                            <span>WhatsApp</span>
                          </button>
                          
                          <button
                            onClick={() => shareOnSocialMedia('telegram', post.id)}
                            className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-300 hover:bg-blue-400/20 rounded-lg transition-colors"
                          >
                            <span className="text-blue-400">✈️</span>
                            <span>Telegram</span>
                          </button>
                        </div>
                        
                        {/* Email Share */}
                        <button
                          onClick={() => shareViaEmail(post.id)}
                          className="flex items-center space-x-2 w-full px-3 py-2 text-sm text-gray-300 hover:bg-gray-800 rounded-lg transition-colors mt-1"
                        >
                          <span>📧</span>
                          <span>Share via Email</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* ✅ NEW: Job Opportunity Badge */}
              {postJob && (
                <div className="bg-blue-900/20 border-b border-blue-700/30 p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Briefcase className="w-4 h-4 text-blue-400" />
                      <span className="text-blue-400 font-medium text-sm">Job Opportunity</span>
                    </div>
                    <Link 
                      to={`/jobs`}
                      className="text-xs text-blue-300 hover:text-blue-200 transition-colors"
                    >
                      View All Jobs →
                    </Link>
                  </div>
                  
                  <div className="mt-2 space-y-1">
                    <h4 className="text-white font-semibold text-sm">{postJob.job_title}</h4>
                    <div className="flex items-center space-x-4 text-xs text-gray-300">
                      {postJob.company_name && (
                        <span>{postJob.company_name}</span>
                      )}
                      {postJob.location && (
                        <span className="flex items-center space-x-1">
                          <MapPin className="w-3 h-3" />
                          <span>{postJob.location}</span>
                        </span>
                      )}
                      {postJob.salary_range && (
                        <span className="flex items-center space-x-1">
                          <DollarSign className="w-3 h-3" />
                          <span>{postJob.salary_range}</span>
                        </span>
                      )}
                    </div>
                    {postJob.job_description && (
                      <p className="text-xs text-gray-400 line-clamp-2 mt-1">
                        {postJob.job_description}
                      </p>
                    )}
                  </div>
                  
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-xs text-blue-300 capitalize">
                      {postJob.job_type.replace('_', ' ')}
                    </span>
                    <div className="flex space-x-2">
                      {postJob.application_url ? (
                        <a
                          href={postJob.application_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-xs transition-colors"
                        >
                          Apply Now
                        </a>
                      ) : (
                        <Link
                          to={`/post/${post.id}`}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-xs transition-colors"
                        >
                          View Details
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Post Content */}
              <div className="p-4">
                <Link to={`/post/${post.id}`}>
                  <h2 className="text-lg font-semibold text-white mb-2 hover:text-blue-400 transition-colors">
                    {post.title}
                  </h2>
                </Link>
                <p className="text-gray-300 leading-relaxed whitespace-pre-line line-clamp-3">
                  {post.content}
                </p>
              </div>

              {/* Post Image */}
              {post.image_url && (
                <div className="border-t border-b border-gray-800">
                  <img 
                    src={post.image_url} 
                    alt={post.title}
                    className="w-full h-96 object-cover"
                  />
                </div>
              )}

              {/* Post Stats */}
              <div className="px-4 py-3 border-b border-gray-800">
                <div className="flex items-center justify-between text-sm text-gray-400">
                  <div className="flex items-center space-x-4">
                    <span className="flex items-center space-x-1">
                      <Heart className="w-4 h-4" />
                      <span>{post.like_count} likes</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <MessageCircle className="w-4 h-4" />
                      <span>{post.comment_count} comments</span>
                    </span>
                  </div>
                  <Link 
                    to={`/profile/${post.author_id}`}
                    className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
                  >
                    View Profile →
                  </Link>
                </div>
              </div>

              {/* Post Actions */}
              <div className="px-4 py-3">
                <div className="flex items-center justify-between text-gray-400">
                  <button
                    onClick={() => handleLike(post.id)}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all ${
                      post.is_liked 
                        ? 'text-red-500 bg-red-500/10 border border-red-500/20' 
                        : 'hover:text-red-500 hover:bg-gray-800 border border-transparent hover:border-gray-700'
                    }`}
                  >
                    <Heart className={`w-5 h-5 ${post.is_liked ? 'fill-current' : ''}`} />
                    <span className="font-medium">Like</span>
                  </button>

                  <Link 
                    to={`/post/${post.id}`}
                    className="flex items-center space-x-2 px-4 py-2 rounded-lg hover:text-blue-400 hover:bg-gray-800 border border-transparent hover:border-gray-700 transition-all"
                  >
                    <MessageCircle className="w-5 h-5" />
                    <span className="font-medium">Comment</span>
                  </Link>

                  <button 
                    onClick={() => toggleShareOptions(post.id)}
                    className="flex items-center space-x-2 px-4 py-2 rounded-lg hover:text-green-400 hover:bg-gray-800 border border-transparent hover:border-gray-700 transition-all"
                  >
                    <Share className="w-5 h-5" />
                    <span className="font-medium">Share</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {posts.length === 0 && (
        <div className="text-center py-12 border border-gray-800 rounded-xl">
          <div className="w-24 h-24 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-700">
            <MessageCircle className="w-10 h-10 text-gray-600" />
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">No posts yet</h3>
          <p className="text-gray-400 mb-4">Be the first to create a post!</p>
          {user && (
            <Link 
              to="/create"
              className="inline-flex items-center px-6 py-3 bg-white text-black rounded-full hover:bg-gray-100 transition-colors font-medium"
            >
              Create Post
            </Link>
          )}
        </div>
      )}
    </div>
  );
};

export default Home;