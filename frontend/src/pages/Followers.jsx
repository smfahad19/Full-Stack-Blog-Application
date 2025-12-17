import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { usersAPI } from '../services/api';
import { ArrowLeft, Users, User, Mail, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const Followers = () => {
  const { id } = useParams();
  const [followers, setFollowers] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user: currentUser } = useAuth();

  useEffect(() => {
    fetchFollowersData();
  }, [id]);

  const fetchFollowersData = async () => {
    try {
      const [userResponse, followersResponse] = await Promise.all([
        usersAPI.getById(id),
        usersAPI.getFollowers(id)
      ]);

      setUser(userResponse.data);
      setFollowers(followersResponse.data);
    } catch (error) {
      toast.error('Failed to load followers');
      console.error('Error fetching followers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async (userId) => {
    if (!currentUser) {
      toast.error('Please login to follow users');
      return;
    }

    try {
      await usersAPI.follow(userId);
      toast.success('Follow status updated');
      // Refresh the list to update follow status
      fetchFollowersData();
    } catch (error) {
      toast.error('Failed to follow user');
    }
  };

  const isFollowingUser = (userId) => {
    // This would need to be implemented based on your data structure
    // For now, we'll return false as a placeholder
    return false;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center space-x-4 mb-6">
          <Link 
            to={`/profile/${id}`}
            className="flex items-center space-x-2 text-gray-300 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-white">
              {user?.username}'s Followers
            </h1>
            <p className="text-gray-400">
              {followers.length} {followers.length === 1 ? 'follower' : 'followers'}
            </p>
          </div>
        </div>

        {/* Followers List */}
        <div className="space-y-3">
          {followers.length > 0 ? (
            followers.map((follower) => (
              <div
                key={follower.id}
                className="bg-black border border-gray-800 rounded-xl p-4 hover:border-gray-700 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Link to={`/profile/${follower.id}`} className="flex-0">
                      <div className="w-12 h-12 bg-gray-800 rounded-full flex items-center justify-center border border-gray-700 hover:border-gray-600 transition-colors overflow-hidden">
                        {follower.avatar ? (
                          <>
                            <img 
                              src={follower.avatar} 
                              alt={follower.username}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.target.style.display = 'none';
                                e.target.nextSibling.style.display = 'flex';
                              }}
                            />
                            <div className="w-full h-full bg-gray-800 rounded-full flex items-center justify-center">
                              <span className="text-sm font-semibold text-white">
                                {follower.username?.charAt(0).toUpperCase()}
                              </span>
                            </div>
                          </>
                        ) : (
                          <span className="text-sm font-semibold text-white">
                            {follower.username?.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                    </Link>
                    
                    <div>
                      <Link 
                        to={`/profile/${follower.id}`}
                        className="font-semibold text-white hover:text-blue-400 transition-colors block"
                      >
                        {follower.username}
                      </Link>
                      {follower.email && (
                        <p className="text-sm text-gray-400 flex items-center space-x-1 mt-1">
                          <Mail className="w-3 h-3" />
                          <span className="truncate max-w-[150px]">{follower.email}</span>
                        </p>
                      )}
                      <p className="text-xs text-gray-500 flex items-center space-x-1 mt-1">
                        <Calendar className="w-3 h-3" />
                        <span>Joined {new Date(follower.created_at).toLocaleDateString()}</span>
                      </p>
                    </div>
                  </div>

                  {/* Follow Button */}
                  {currentUser && currentUser.id !== follower.id && (
                    <button
                      onClick={() => handleFollow(follower.id)}
                      className={`px-4 py-2 rounded-full font-medium transition-colors border text-sm ${
                        isFollowingUser(follower.id)
                          ? 'bg-gray-800 text-gray-300 border-gray-700 hover:bg-gray-700'
                          : 'bg-white text-black border-white hover:bg-gray-100'
                      }`}
                    >
                      {isFollowingUser(follower.id) ? 'Following' : 'Follow Back'}
                    </button>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12 bg-black border border-gray-800 rounded-xl">
              <Users className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">No followers yet</h3>
              <p className="text-gray-400 mb-4">
                {user?.id === currentUser?.id 
                  ? "You don't have any followers yet. Start posting to get noticed!"
                  : "This user doesn't have any followers yet."
                }
              </p>
              {user?.id === currentUser?.id && (
                <Link 
                  to="/create"
                  className="inline-flex items-center px-6 py-3 bg-white text-black rounded-full hover:bg-gray-100 transition-colors font-medium"
                >
                  Create Your First Post
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Followers;