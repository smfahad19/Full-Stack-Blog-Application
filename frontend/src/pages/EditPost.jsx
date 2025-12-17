import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { postsAPI } from '../services/api';
import { ArrowLeft, Save, Trash2, Calendar, Clock, Archive, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const EditPost = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    image_url: '',
    status: 'published',
    scheduled_for: '',
    archive_after_days: ''
  });

  useEffect(() => {
    fetchPost();
  }, [id]);

  const fetchPost = async () => {
    try {
      const response = await postsAPI.getById(id);
      const post = response.data;
      
      // Check if user owns the post
      if (post.author_id !== user.id) {
        toast.error('You can only edit your own posts');
        navigate('/');
        return;
      }

      // Format scheduled_for for datetime-local input
      let scheduledFor = '';
      if (post.scheduled_for) {
        const date = new Date(post.scheduled_for);
        scheduledFor = date.toISOString().slice(0, 16);
      }

      setFormData({
        title: post.title,
        content: post.content,
        image_url: post.image_url || '',
        status: post.status || 'published',
        scheduled_for: scheduledFor,
        archive_after_days: post.archive_after_days || ''
      });
    } catch (error) {
      console.error('Error fetching post:', error);
      toast.error('Error loading post');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.content.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    // Validate scheduled date
    if (formData.status === 'scheduled' && !formData.scheduled_for) {
      toast.error('Please select a schedule date and time');
      return;
    }

    if (formData.status === 'scheduled' && new Date(formData.scheduled_for) <= new Date()) {
      toast.error('Scheduled date must be in the future');
      return;
    }

    setLoading(true);

    try {
      const postData = {
        title: formData.title,
        content: formData.content,
        image_url: formData.image_url || null,
        status: formData.status,
        scheduled_for: formData.status === 'scheduled' ? formData.scheduled_for : null,
        archive_after_days: formData.archive_after_days || null
      };

      await postsAPI.update(id, postData);
      
      if (formData.status === 'scheduled') {
        toast.success(`Post scheduled for ${new Date(formData.scheduled_for).toLocaleString()}`);
      } else if (formData.status === 'draft') {
        toast.success('Post saved as draft');
      } else {
        toast.success('Post updated successfully!');
      }
      
      navigate(`/post/${id}`);
    } catch (error) {
      console.error('Update post error:', error);
      toast.error(error.response?.data?.error || 'Error updating post');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this post? This action cannot be undone.')) {
      return;
    }

    setDeleting(true);

    try {
      await postsAPI.delete(id);
      toast.success('Post deleted successfully!');
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Error deleting post');
    } finally {
      setDeleting(false);
    }
  };

  const getMinDate = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + 5);
    return now.toISOString().slice(0, 16);
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto py-6 px-4">
        <div className="flex justify-center items-center min-h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-6 px-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center space-x-2 text-gray-300 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back</span>
        </button>
        
        <div className="flex items-center space-x-4">
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="flex items-center space-x-2 px-4 py-2 text-red-400 border border-red-400 rounded-lg hover:bg-red-400/10 hover:border-red-300 disabled:opacity-50 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>{deleting ? 'Deleting...' : 'Delete'}</span>
          </button>
        </div>
      </div>

      <div className="bg-black border border-gray-800 rounded-xl p-6">
        <h1 className="text-2xl font-bold text-white mb-6">Edit Post</h1>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">
              Title *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white focus:border-white bg-gray-900 text-white placeholder-gray-400 transition-colors"
              placeholder="What's your post about?"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">
              Content *
            </label>
            <textarea
              name="content"
              value={formData.content}
              onChange={handleChange}
              required
              rows="12"
              className="w-full px-4 py-3 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white focus:border-white bg-gray-900 text-white placeholder-gray-400 resize-none transition-colors"
              placeholder="Share your thoughts..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">
              Image URL (Optional)
            </label>
            <input
              type="url"
              name="image_url"
              value={formData.image_url}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white focus:border-white bg-gray-900 text-white placeholder-gray-400 transition-colors"
              placeholder="https://example.com/image.jpg"
            />
          </div>

          {formData.image_url && (
            <div className="border border-gray-700 rounded-lg p-4 bg-gray-900">
              <p className="text-sm text-gray-400 mb-3">Image Preview:</p>
              <img 
                src={formData.image_url} 
                alt="Preview" 
                className="max-h-48 rounded-lg mx-auto border border-gray-700"
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            </div>
          )}

          {/* Advanced Options */}
          <div className="border-t border-gray-800 pt-6">
            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="flex items-center space-x-2 text-gray-300 hover:text-white transition-colors mb-4"
            >
              <Calendar className="w-4 h-4" />
              <span className="font-medium">Advanced Publishing Options</span>
              <span className={`transform transition-transform ${showAdvanced ? 'rotate-180' : ''}`}>
                ▼
              </span>
            </button>

            {showAdvanced && (
              <div className="space-y-4 bg-gray-900 p-4 rounded-lg border border-gray-700">
                {/* Post Status */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Post Status
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setFormData({...formData, status: 'published'})}
                      className={`p-3 rounded-lg border transition-colors ${
                        formData.status === 'published' 
                          ? 'bg-green-500/10 border-green-500 text-green-400' 
                          : 'border-gray-600 text-gray-400 hover:border-gray-500'
                      }`}
                    >
                      <Send className="w-4 h-4 mx-auto mb-1" />
                      <span className="text-xs">Publish Now</span>
                    </button>
                    
                    <button
                      type="button"
                      onClick={() => setFormData({...formData, status: 'draft'})}
                      className={`p-3 rounded-lg border transition-colors ${
                        formData.status === 'draft' 
                          ? 'bg-yellow-500/10 border-yellow-500 text-yellow-400' 
                          : 'border-gray-600 text-gray-400 hover:border-gray-500'
                      }`}
                    >
                      <Save className="w-4 h-4 mx-auto mb-1" />
                      <span className="text-xs">Save Draft</span>
                    </button>
                    
                    <button
                      type="button"
                      onClick={() => setFormData({...formData, status: 'scheduled'})}
                      className={`p-3 rounded-lg border transition-colors ${
                        formData.status === 'scheduled' 
                          ? 'bg-blue-500/10 border-blue-500 text-blue-400' 
                          : 'border-gray-600 text-gray-400 hover:border-gray-500'
                      }`}
                    >
                      <Clock className="w-4 h-4 mx-auto mb-1" />
                      <span className="text-xs">Schedule</span>
                    </button>
                  </div>
                </div>

                {/* Scheduled Date */}
                {formData.status === 'scheduled' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      <Clock className="w-4 h-4 inline mr-2" />
                      Schedule Date & Time *
                    </label>
                    <input
                      type="datetime-local"
                      name="scheduled_for"
                      value={formData.scheduled_for}
                      onChange={handleChange}
                      required
                      min={getMinDate()}
                      className="w-full px-4 py-2 border border-gray-600 rounded-lg bg-gray-800 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <p className="text-xs text-gray-400 mt-1">
                      Post will be published automatically at the scheduled time
                    </p>
                  </div>
                )}

                {/* Auto Archive */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    <Archive className="w-4 h-4 inline mr-2" />
                    Auto Archive (Optional)
                  </label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="number"
                      name="archive_after_days"
                      value={formData.archive_after_days}
                      onChange={handleChange}
                      min="1"
                      max="365"
                      placeholder="30"
                      className="w-24 px-3 py-2 border border-gray-600 rounded-lg bg-gray-800 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <span className="text-gray-400">days after publishing</span>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    Post will be automatically archived after specified days
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between pt-6 border-t border-gray-800">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-6 py-3 border border-gray-700 text-gray-300 rounded-lg hover:bg-gray-800 hover:text-white hover:border-gray-600 transition-colors font-medium"
            >
              Cancel
            </button>
            
            <button
              type="submit"
              disabled={loading}
              className="flex items-center space-x-2 px-6 py-3 bg-white text-black rounded-lg hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-white disabled:opacity-50 transition-colors font-medium"
            >
              {formData.status === 'published' && <Send className="w-4 h-4" />}
              {formData.status === 'draft' && <Save className="w-4 h-4" />}
              {formData.status === 'scheduled' && <Clock className="w-4 h-4" />}
              <span>
                {loading ? (
                  'Saving...'
                ) : formData.status === 'published' ? (
                  'Update Post'
                ) : formData.status === 'draft' ? (
                  'Save Draft'
                ) : (
                  'Schedule Post'
                )}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditPost;