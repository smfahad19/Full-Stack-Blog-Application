import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { postsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  FileText, Edit, Send, Clock, Archive, Trash2, Plus, 
  ArrowLeft, Eye, EyeOff, Calendar, Filter 
} from 'lucide-react';
import toast from 'react-hot-toast';

const MyPosts = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [actionLoading, setActionLoading] = useState({});
  const { user } = useAuth();

  const tabs = [
    { key: 'all', label: 'All Posts', count: 0 },
    { key: 'published', label: 'Published', count: 0 },
    { key: 'draft', label: 'Drafts', count: 0 },
    { key: 'scheduled', label: 'Scheduled', count: 0 },
    { key: 'archived', label: 'Archived', count: 0 },
  ];

  useEffect(() => {
    fetchPosts();
  }, [activeTab]);

  const fetchPosts = async () => {
    try {
      console.log('🔄 Fetching posts for tab:', activeTab);
      const status = activeTab === 'all' ? 'all' : activeTab;
      const response = await postsAPI.getMyPosts(status);
      console.log('✅ MyPosts API Response:', response.data);
      setPosts(response.data);
      
      // Update counts
      updateTabCounts(response.data);
    } catch (error) {
      console.error('❌ Error fetching posts:', error);
      console.log('Error details:', error.response?.data);
      toast.error('Failed to load posts');
    } finally {
      setLoading(false);
    }
  };

  const updateTabCounts = (postsData) => {
    const counts = {
      all: postsData.length,
      published: postsData.filter(p => p.status === 'published').length,
      draft: postsData.filter(p => p.status === 'draft').length,
      scheduled: postsData.filter(p => p.status === 'scheduled').length,
      archived: postsData.filter(p => p.status === 'archived').length,
    };
    
    // Update tab counts
    tabs.forEach(tab => {
      tab.count = counts[tab.key];
    });
  };

  const handlePublish = async (postId) => {
    setActionLoading(prev => ({ ...prev, [postId]: 'publishing' }));
    
    try {
      console.log('🔄 Publishing post:', postId);
      await postsAPI.publishDraft(postId);
      toast.success('Post published successfully!');
      fetchPosts(); // Refresh the list
    } catch (error) {
      console.error('❌ Error publishing post:', error);
      toast.error('Failed to publish post');
    } finally {
      setActionLoading(prev => ({ ...prev, [postId]: null }));
    }
  };

  const handleArchive = async (postId) => {
    setActionLoading(prev => ({ ...prev, [postId]: 'archiving' }));
    
    try {
      await postsAPI.update(postId, { status: 'archived' });
      toast.success('Post archived successfully!');
      fetchPosts();
    } catch (error) {
      console.error('❌ Error archiving post:', error);
      toast.error('Failed to archive post');
    } finally {
      setActionLoading(prev => ({ ...prev, [postId]: null }));
    }
  };

  const handleUnarchive = async (postId) => {
    setActionLoading(prev => ({ ...prev, [postId]: 'unarchiving' }));
    
    try {
      await postsAPI.update(postId, { status: 'published' });
      toast.success('Post unarchived successfully!');
      fetchPosts();
    } catch (error) {
      console.error('❌ Error unarchiving post:', error);
      toast.error('Failed to unarchive post');
    } finally {
      setActionLoading(prev => ({ ...prev, [postId]: null }));
    }
  };

  const handleDelete = async (postId) => {
    if (!window.confirm('Are you sure you want to delete this post? This action cannot be undone.')) {
      return;
    }

    setActionLoading(prev => ({ ...prev, [postId]: 'deleting' }));
    
    try {
      await postsAPI.delete(postId);
      toast.success('Post deleted successfully!');
      setPosts(prev => prev.filter(post => post.id !== postId));
    } catch (error) {
      console.error('❌ Error deleting post:', error);
      toast.error('Failed to delete post');
    } finally {
      setActionLoading(prev => ({ ...prev, [postId]: null }));
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      published: { color: 'bg-green-500/20 text-green-400', label: 'Published' },
      draft: { color: 'bg-yellow-500/20 text-yellow-400', label: 'Draft' },
      scheduled: { color: 'bg-blue-500/20 text-blue-400', label: 'Scheduled' },
      archived: { color: 'bg-gray-500/20 text-gray-400', label: 'Archived' },
    };
    
    const config = statusConfig[status] || statusConfig.draft;
    return (
      <span className={`px-2 py-1 rounded text-xs font-medium ${config.color}`}>
        {config.label}
      </span>
    );
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getScheduledTime = (post) => {
    if (post.status === 'scheduled' && post.scheduled_for) {
      return formatDate(post.scheduled_for);
    }
    return null;
  };

  // Debug info
  console.log('📊 Current MyPosts state:', {
    loading,
    activeTab,
    postsCount: posts.length,
    posts: posts
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6 gap-4">
          <div className="flex items-center space-x-4">
            <Link 
              to="/"
              className="flex items-center space-x-2 text-gray-300 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Home</span>
            </Link>
            <h1 className="text-2xl font-bold text-white">My Posts</h1>
          </div>
          
          <Link
            to="/create"
            className="flex items-center space-x-2 bg-white text-black px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors font-medium"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Post</span>
          </Link>
        </div>

        {/* Debug Info */}
        {process.env.NODE_ENV === 'development' && (
          <div className="bg-blue-900/20 border border-blue-600 rounded-lg p-4 mb-4">
            <div className="text-blue-400 text-sm">
              <strong>Debug Info:</strong> Active Tab: {activeTab} | Found {posts.length} posts
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg border transition-colors font-medium ${
                activeTab === tab.key
                  ? 'bg-white text-black border-white'
                  : 'border-gray-700 text-gray-300 hover:border-gray-600 hover:text-white'
              }`}
            >
              <span>{tab.label}</span>
              <span className="bg-gray-800 text-gray-300 px-2 py-1 rounded-full text-xs">
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Posts List */}
        {posts.length > 0 ? (
          <div className="grid gap-4">
            {posts.map((post) => (
              <div
                key={post.id}
                className="bg-black border border-gray-800 rounded-xl p-6 hover:border-gray-700 transition-colors"
              >
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                  {/* Post Content */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-start space-x-3">
                        <h3 className="text-xl font-semibold text-white line-clamp-2">
                          {post.title || 'Untitled'}
                        </h3>
                        {getStatusBadge(post.status)}
                      </div>
                      
                      {/* Stats */}
                      <div className="flex items-center space-x-4 text-sm text-gray-500 flex-0">
                        <span className="flex items-center space-x-1">
                          <Eye className="w-4 h-4" />
                          <span>{post.like_count} likes</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <FileText className="w-4 h-4" />
                          <span>{post.comment_count} comments</span>
                        </span>
                      </div>
                    </div>
                    
                    {post.content && (
                      <p className="text-gray-400 mb-4 line-clamp-3">
                        {post.content}
                      </p>
                    )}
                    
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                      <div className="flex items-center space-x-1">
                        <Clock className="w-4 h-4" />
                        <span>
                          {post.status === 'scheduled' && post.scheduled_for
                            ? `Scheduled: ${getScheduledTime(post)}`
                            : `Updated: ${formatDate(post.updated_at)}`
                          }
                        </span>
                      </div>
                      
                      {post.image_url && (
                        <div className="flex items-center space-x-1">
                          <span>📷 Has image</span>
                        </div>
                      )}
                      
                      {post.archive_after_days && (
                        <div className="flex items-center space-x-1">
                          <Archive className="w-4 h-4" />
                          <span>Auto-archive after {post.archive_after_days} days</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col sm:flex-row lg:flex-col gap-2">
                    {/* View/Edit */}
                    {post.status === 'published' ? (
                      <Link
                        to={`/post/${post.id}`}
                        className="flex items-center justify-center space-x-2 px-4 py-2 border border-gray-600 text-gray-300 rounded-lg hover:bg-gray-800 hover:border-gray-500 transition-colors font-medium text-sm"
                      >
                        <Eye className="w-4 h-4" />
                        <span>View</span>
                      </Link>
                    ) : (
                      <Link
                        to={`/edit/${post.id}`}
                        className="flex items-center justify-center space-x-2 px-4 py-2 border border-gray-600 text-gray-300 rounded-lg hover:bg-gray-800 hover:border-gray-500 transition-colors font-medium text-sm"
                      >
                        <Edit className="w-4 h-4" />
                        <span>Edit</span>
                      </Link>
                    )}

                    {/* Status Actions */}
                    {post.status === 'draft' && (
                      <button
                        onClick={() => handlePublish(post.id)}
                        disabled={actionLoading[post.id]}
                        className="flex items-center justify-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors font-medium text-sm"
                      >
                        <Send className="w-4 h-4" />
                        <span>{actionLoading[post.id] === 'publishing' ? 'Publishing...' : 'Publish'}</span>
                      </button>
                    )}

                    {post.status === 'published' && (
                      <button
                        onClick={() => handleArchive(post.id)}
                        disabled={actionLoading[post.id]}
                        className="flex items-center justify-center space-x-2 px-4 py-2 border border-orange-600 text-orange-400 rounded-lg hover:bg-orange-600/10 hover:border-orange-500 disabled:opacity-50 transition-colors font-medium text-sm"
                      >
                        <Archive className="w-4 h-4" />
                        <span>{actionLoading[post.id] === 'archiving' ? 'Archiving...' : 'Archive'}</span>
                      </button>
                    )}

                    {post.status === 'archived' && (
                      <button
                        onClick={() => handleUnarchive(post.id)}
                        disabled={actionLoading[post.id]}
                        className="flex items-center justify-center space-x-2 px-4 py-2 border border-green-600 text-green-400 rounded-lg hover:bg-green-600/10 hover:border-green-500 disabled:opacity-50 transition-colors font-medium text-sm"
                      >
                        <Eye className="w-4 h-4" />
                        <span>{actionLoading[post.id] === 'unarchiving' ? 'Unarchiving...' : 'Unarchive'}</span>
                      </button>
                    )}

                    {/* Delete */}
                    <button
                      onClick={() => handleDelete(post.id)}
                      disabled={actionLoading[post.id]}
                      className="flex items-center justify-center space-x-2 px-4 py-2 border border-red-600 text-red-400 rounded-lg hover:bg-red-600/10 hover:border-red-500 disabled:opacity-50 transition-colors font-medium text-sm"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>{actionLoading[post.id] === 'deleting' ? 'Deleting...' : 'Delete'}</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="text-center py-16 bg-black border-2 border-dashed border-gray-800 rounded-xl">
            <FileText className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">
              {activeTab === 'all' ? 'No posts yet' : `No ${activeTab} posts`}
            </h3>
            <p className="text-gray-400 mb-6 max-w-md mx-auto">
              {activeTab === 'all' 
                ? "You haven't created any posts yet. Start writing to share your thoughts with the world."
                : `You don't have any ${activeTab} posts at the moment.`
              }
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                to="/create"
                className="inline-flex items-center space-x-2 bg-white text-black px-6 py-3 rounded-lg hover:bg-gray-100 transition-colors font-medium"
              >
                <Plus className="w-5 h-5" />
                <span>Create Your First Post</span>
              </Link>
              <button
                onClick={fetchPosts}
                className="inline-flex items-center space-x-2 border border-gray-600 text-gray-300 px-6 py-3 rounded-lg hover:bg-gray-800 transition-colors font-medium"
              >
                <span>Refresh</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyPosts;