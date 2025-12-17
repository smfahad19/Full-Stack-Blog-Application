import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { postsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { FileText, Edit, Send, Clock, Archive, Trash2, Plus, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

const Drafts = () => {
  const [drafts, setDrafts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [publishing, setPublishing] = useState({});
  const [deleting, setDeleting] = useState({});
  const { user } = useAuth();

  useEffect(() => {
    fetchDrafts();
  }, []);

  const fetchDrafts = async () => {
    try {
      setError(null);
      console.log('🔄 Fetching drafts for user...');
      const response = await postsAPI.getDrafts();
      console.log('✅ Drafts API Response:', response.data);
      setDrafts(response.data);
    } catch (error) {
      console.error('❌ Error fetching drafts:', error);
      console.log('Error details:', error.response?.data);
      setError(error.response?.data?.error || 'Failed to load drafts');
      toast.error('Failed to load drafts');
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async (draftId) => {
    setPublishing(prev => ({ ...prev, [draftId]: true }));
    
    try {
      console.log('🔄 Publishing draft:', draftId);
      await postsAPI.publishDraft(draftId);
      toast.success('Post published successfully!');
      // Remove the published draft from the list
      setDrafts(prev => prev.filter(draft => draft.id !== draftId));
    } catch (error) {
      console.error('❌ Error publishing draft:', error);
      toast.error('Failed to publish draft');
    } finally {
      setPublishing(prev => ({ ...prev, [draftId]: false }));
    }
  };

  const handleDelete = async (draftId) => {
    if (!window.confirm('Are you sure you want to delete this draft? This action cannot be undone.')) {
      return;
    }

    setDeleting(prev => ({ ...prev, [draftId]: true }));
    
    try {
      await postsAPI.delete(draftId);
      toast.success('Draft deleted successfully!');
      setDrafts(prev => prev.filter(draft => draft.id !== draftId));
    } catch (error) {
      console.error('❌ Error deleting draft:', error);
      toast.error('Failed to delete draft');
    } finally {
      setDeleting(prev => ({ ...prev, [draftId]: false }));
    }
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

  // Debug info
  console.log('📊 Current drafts state:', {
    loading,
    error,
    draftsCount: drafts.length,
    drafts: drafts
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <FileText className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Error Loading Drafts</h2>
          <p className="text-gray-400 mb-4">{error}</p>
          <div className="flex flex-col sm:flex-row gap-2 justify-center">
            <button
              onClick={fetchDrafts}
              className="bg-white text-black px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              Try Again
            </button>
            <Link
              to="/create"
              className="border border-gray-600 text-gray-300 px-4 py-2 rounded-lg hover:bg-gray-800 transition-colors"
            >
              Create New Post
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <Link 
              to="/"
              className="flex items-center space-x-2 text-gray-300 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Home</span>
            </Link>
            <h1 className="text-2xl font-bold text-white">My Drafts</h1>
            <span className="bg-gray-800 text-gray-300 px-3 py-1 rounded-full text-sm">
              {drafts.length} {drafts.length === 1 ? 'draft' : 'drafts'}
            </span>
          </div>
          
          <Link
            to="/create"
            className="flex items-center space-x-2 bg-white text-black px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors font-medium"
          >
            <Plus className="w-4 h-4" />
            <span>Create New</span>
          </Link>
        </div>

        {/* Debug Info */}
        {process.env.NODE_ENV === 'development' && (
          <div className="bg-yellow-900/20 border border-yellow-600 rounded-lg p-4 mb-4">
            <div className="text-yellow-400 text-sm">
              <strong>Debug Info:</strong> Found {drafts.length} drafts
            </div>
          </div>
        )}

        {/* Drafts List */}
        {drafts.length > 0 ? (
          <div className="grid gap-4">
            {drafts.map((draft) => (
              <div
                key={draft.id}
                className="bg-black border border-gray-800 rounded-xl p-6 hover:border-gray-700 transition-colors"
              >
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                  {/* Draft Content */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="text-xl font-semibold text-white line-clamp-2">
                        {draft.title || 'Untitled Draft'}
                      </h3>
                      <span className="bg-yellow-500/20 text-yellow-400 px-2 py-1 rounded text-xs font-medium ml-2 flex-0">
                        Draft
                      </span>
                    </div>
                    
                    {draft.content && (
                      <p className="text-gray-400 mb-4 line-clamp-3">
                        {draft.content}
                      </p>
                    )}
                    
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                      <div className="flex items-center space-x-1">
                        <FileText className="w-4 h-4" />
                        <span>{draft.content?.length || 0} characters</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Clock className="w-4 h-4" />
                        <span>Last updated: {formatDate(draft.updated_at)}</span>
                      </div>
                      {draft.image_url && (
                        <div className="flex items-center space-x-1">
                          <span>📷 Has image</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col sm:flex-row lg:flex-col gap-2">
                    <button
                      onClick={() => handlePublish(draft.id)}
                      disabled={publishing[draft.id]}
                      className="flex items-center justify-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors font-medium text-sm"
                    >
                      <Send className="w-4 h-4" />
                      <span>{publishing[draft.id] ? 'Publishing...' : 'Publish'}</span>
                    </button>
                    
                    <Link
                      to={`/edit/${draft.id}`}
                      className="flex items-center justify-center space-x-2 px-4 py-2 border border-gray-600 text-gray-300 rounded-lg hover:bg-gray-800 hover:border-gray-500 transition-colors font-medium text-sm"
                    >
                      <Edit className="w-4 h-4" />
                      <span>Edit</span>
                    </Link>
                    
                    <button
                      onClick={() => handleDelete(draft.id)}
                      disabled={deleting[draft.id]}
                      className="flex items-center justify-center space-x-2 px-4 py-2 border border-red-600 text-red-400 rounded-lg hover:bg-red-600/10 hover:border-red-500 disabled:opacity-50 transition-colors font-medium text-sm"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>{deleting[draft.id] ? 'Deleting...' : 'Delete'}</span>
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
            <h3 className="text-xl font-semibold text-white mb-2">No drafts yet</h3>
            <p className="text-gray-400 mb-6 max-w-md mx-auto">
              You haven't saved any drafts yet. Start writing a new post and save it as a draft to see it here.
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
                onClick={fetchDrafts}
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

export default Drafts;