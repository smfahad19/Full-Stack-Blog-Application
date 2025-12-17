import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { profileAPI, usersAPI } from '../services/api';
import { ArrowLeft, Save, User, Mail, Link, FileText, Image as ImageIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const EditProfile = () => {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    bio: '',
    website: '',
    avatar: ''
  });

  useEffect(() => {
    fetchProfile();
  }, [user]);

  const fetchProfile = async () => {
    try {
      const response = await usersAPI.getById(user.id);
      const profile = response.data;
      
      console.log('Fetched profile:', profile);
      
      setFormData({
        username: profile.username || '',
        email: profile.email || '',
        bio: profile.bio || '',
        website: profile.website || '',
        avatar: profile.avatar || ''
      });
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast.error('Error loading profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.username.trim()) {
      toast.error('Username is required');
      return;
    }

    setSaving(true);

    try {
      console.log('Updating profile with data:', formData); // Debug log
      
      const response = await profileAPI.update(formData);
      console.log('Profile update response:', response.data); // Debug log
      
      toast.success('Profile updated successfully!');
      
      if (updateUser) {
        updateUser({
          ...user,
          username: formData.username,
          bio: formData.bio,
          avatar: formData.avatar,
          website: formData.website
        });
      }
      
      navigate(`/profile/${user.id}`);
    } catch (error) {
      console.error('Profile update error:', error);
      toast.error(error.response?.data?.error || 'Error updating profile');
    } finally {
      setSaving(false);
    }
  };

  // Test avatar URLs
  const testAvatars = [
    'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face'
  ];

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
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center space-x-2 text-gray-300 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back</span>
        </button>
      </div>

      <div className="bg-black border border-gray-800 rounded-xl p-6">
        <h1 className="text-2xl font-bold text-white mb-6">Edit Profile</h1>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3 items-center">
              <User className="w-4 h-4 mr-2" />
              Username *
            </label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white focus:border-white bg-gray-900 text-white placeholder-gray-400 transition-colors"
              placeholder="Enter your username"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3 items-center">
              <Mail className="w-4 h-4 mr-2" />
              Email (Read-only)
            </label>
            <input
              type="email"
              value={formData.email}
              readOnly
              className="w-full px-4 py-3 border border-gray-700 bg-gray-800 rounded-lg focus:outline-none cursor-not-allowed text-gray-400"
            />
            <p className="text-sm text-gray-500 mt-1">Email cannot be changed</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3 items-center">
              <FileText className="w-4 h-4 mr-2" />
              Bio
            </label>
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              rows="4"
              className="w-full px-4 py-3 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white focus:border-white bg-gray-900 text-white placeholder-gray-400 resize-none transition-colors"
              placeholder="Tell us about yourself..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3 items-center">
              <Link className="w-4 h-4 mr-2" />
              Website
            </label>
            <input
              type="url"
              name="website"
              value={formData.website}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white focus:border-white bg-gray-900 text-white placeholder-gray-400 transition-colors"
              placeholder="https://yourwebsite.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3 items-center">
              <ImageIcon className="w-4 h-4 mr-2" />
              Avatar URL
            </label>
            <input
              type="url"
              name="avatar"
              value={formData.avatar}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white focus:border-white bg-gray-900 text-white placeholder-gray-400 transition-colors"
              placeholder="https://example.com/avatar.jpg"
            />
            
            {/* Quick avatar options */}
            <div className="mt-3">
              <p className="text-sm text-gray-400 mb-2">Quick avatar options:</p>
              <div className="flex space-x-2">
                {testAvatars.map((avatarUrl, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, avatar: avatarUrl }))}
                    className="w-10 h-10 rounded-full overflow-hidden border-2 border-gray-600 hover:border-white transition-colors"
                  >
                    <img 
                      src={avatarUrl} 
                      alt={`Avatar ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {formData.avatar && (
            <div className="border border-gray-700 rounded-lg p-4 bg-gray-900">
              <p className="text-sm text-gray-400 mb-3">Avatar Preview:</p>
              <div className="flex items-center justify-center">
                <img 
                  src={formData.avatar} 
                  alt="Avatar Preview" 
                  className="w-24 h-24 rounded-full object-cover border border-gray-700"
                  onError={(e) => {
                    console.error('Avatar image failed to load:', formData.avatar);
                    e.target.style.display = 'none';
                    toast.error('Failed to load avatar image');
                  }}
                  onLoad={() => console.log('Avatar image loaded successfully')}
                />
              </div>
            </div>
          )}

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
              disabled={saving}
              className="flex items-center space-x-2 px-6 py-3 bg-white text-black rounded-lg hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-white disabled:opacity-50 transition-colors font-medium"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProfile;