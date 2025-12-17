import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { feedAPI, postsAPI, jobsAPI } from '../services/api'; // ✅ jobsAPI import add karo
import { Heart, MessageCircle, Share, Users, Edit3, Clock, Briefcase, MapPin, DollarSign } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import TTSPlayer from '../components/TTSPlayer';

const Feed = () => {
  const [posts, setPosts] = useState([]);
  const [jobs, setJobs] = useState([]); // ✅ NEW: Jobs state
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchFeed();
  }, []);

  const fetchFeed = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      const [feedResponse, jobsResponse] = await Promise.all([
        feedAPI.getFeed(),
        jobsAPI.getJobOpportunities() // ✅ NEW: Fetch jobs
      ]);
      setPosts(feedResponse.data);
      setJobs(jobsResponse.data); // ✅ NEW: Set jobs data
    } catch (error) {
      toast.error('Failed to load feed');
      console.error('Error fetching feed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (postId) => {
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

  // ✅ NEW: Check if post has job opportunity
  const getPostJob = (postId) => {
    return jobs.find(job => job.post_id === postId);
  };

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-4 text-center">
        <Users className="w-16 h-16 text-gray-600 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-white mb-4">Welcome to Your Feed</h2>
        <p className="text-gray-400 mb-6">Follow users to see their posts in your personalized feed</p>
        <Link 
          to="/login" 
          className="bg-white text-black px-6 py-3 rounded-full hover:bg-gray-100 transition-colors font-medium"
        >
          Login to View Feed
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto py-6 px-4">
        <div className="flex justify-center items-center min-h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-6 px-4">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Your Feed</h1>
        <p className="text-gray-400">Posts from users you follow</p>
      </div>

      <div className="space-y-6">
        {posts.map((post) => {
          const postJob = getPostJob(post.id); // ✅ NEW: Get job for this post
          
          return (
            <div key={post.id} className="bg-black border border-gray-800 rounded-xl overflow-hidden hover:border-gray-700 transition-colors">
              {/* Post Header */}
              <div className="flex items-center justify-between p-4 border-b border-gray-800">
                <div className="flex items-center space-x-3">
                  <Link to={`/profile/${post.author_id}`}>
                    <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center border border-gray-700 hover:border-gray-600 transition-colors">
                      <span className="text-sm font-semibold text-white">
                        {post.username?.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  </Link>
                  <div>
                    <Link 
                      to={`/profile/${post.author_id}`}
                      className="font-semibold text-white hover:text-gray-300 transition-colors"
                    >
                      {post.username}
                    </Link>
                    <div className="flex items-center space-x-1 text-xs text-gray-400">
                      <Clock className="w-3 h-3" />
                      <span>
                        {new Date(post.created_at).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                </div>
                
                {/* Edit Button for Post Owner */}
                {user && user.id === post.author_id && (
                  <Link 
                    to={`/edit-post/${post.id}`}
                    className="flex items-center space-x-1 px-2 py-1 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors border border-gray-700 hover:border-gray-600"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span className="text-xs">Edit</span>
                  </Link>
                )}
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

              {/* TTS Player */}
              <TTSPlayer 
                postId={post.id}
                title={post.title}
                content={post.content}
              />

              {/* Post Image */}
              {post.image_url && (
                <div className="border-b border-gray-800">
                  <img 
                    src={post.image_url} 
                    alt={post.title}
                    className="w-full h-64 object-cover"
                  />
                </div>
              )}

              {/* Post Content */}
              <div className="p-4">
                <Link to={`/post/${post.id}`}>
                  <h2 className="text-lg font-semibold text-white mb-2 hover:text-gray-300 transition-colors">
                    {post.title}
                  </h2>
                </Link>
                <p className="text-gray-300 leading-relaxed whitespace-pre-line line-clamp-3">
                  {post.content}
                </p>
              </div>

              {/* Post Stats */}
              <div className="px-4 py-3 border-b border-gray-800">
                <div className="flex items-center justify-between text-sm text-gray-400">
                  <div className="flex items-center space-x-4">
                    <span>{post.like_count} likes</span>
                    <span>{post.comment_count} comments</span>
                  </div>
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

                  <button className="flex items-center space-x-2 px-4 py-2 rounded-lg hover:text-green-400 hover:bg-gray-800 border border-transparent hover:border-gray-700 transition-all">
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
          <Users className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">No posts in your feed</h3>
          <p className="text-gray-400 mb-4">Follow some users to see their posts here!</p>
          <Link 
            to="/"
            className="inline-flex items-center px-6 py-3 bg-white text-black rounded-full hover:bg-gray-100 transition-colors font-medium"
          >
            Discover Users
          </Link>
        </div>
      )}
    </div>
  );
};

export default Feed;