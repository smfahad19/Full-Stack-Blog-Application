import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { usersAPI } from '../services/api';
import { ArrowLeft, Users, User, Mail, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const Following = () => {
  const { id } = useParams();
  const [following, setFollowing] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user: currentUser } = useAuth();

  useEffect(() => {
    fetchFollowingData();
  }, [id]);

  const fetchFollowingData = async () => {
    try {
      const [userResponse, followingResponse] = await Promise.all([
        usersAPI.getById(id),
        usersAPI.getFollowing(id)
      ]);

      setUser(userResponse.data);
      setFollowing(followingResponse.data);
    } catch (error) {
      toast.error('Failed to load following');
      console.error('Error fetching following:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUnfollow = async (userId) => {
    if (!currentUser) {
      toast.error('Please login to manage follows');
      return;
    }

    try {
      await usersAPI.follow(userId); // Toggle follow/unfollow
      toast.success('Unfollowed user');
      // Refresh the list
      fetchFollowingData();
    } catch (error) {
      toast.error('Failed to unfollow user');
    }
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
              {user?.username}'s Following
            </h1>
            <p className="text-gray-400">
              {following.length} {following.length === 1 ? 'user' : 'users'}
            </p>
          </div>
        </div>

        {/* Following List */}
        <div className="space-y-3">
          {following.length > 0 ? (
            following.map((followedUser) => (
              <div
                key={followedUser.id}
                className="bg-black border border-gray-800 rounded-xl p-4 hover:border-gray-700 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Link to={`/profile/${followedUser.id}`} className="flex-0">
                      <div className="w-12 h-12 bg-gray-800 rounded-full flex items-center justify-center border border-gray-700 hover:border-gray-600 transition-colors overflow-hidden">
                        {followedUser.avatar ? (
                          <>
                            <img 
                              src={followedUser.avatar} 
                              alt={followedUser.username}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.target.style.display = 'none';
                                e.target.nextSibling.style.display = 'flex';
                              }}
                            />
                            <div className="w-full h-full bg-gray-800 rounded-full flex items-center justify-center">
                              <span className="text-sm font-semibold text-white">
                                {followedUser.username?.charAt(0).toUpperCase()}
                              </span>
                            </div>
                          </>
                        ) : (
                          <span className="text-sm font-semibold text-white">
                            {followedUser.username?.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                    </Link>
                    
                    <div>
                      <Link 
                        to={`/profile/${followedUser.id}`}
                        className="font-semibold text-white hover:text-blue-400 transition-colors block"
                      >
                        {followedUser.username}
                      </Link>
                      {followedUser.email && (
                        <p className="text-sm text-gray-400 flex items-center space-x-1 mt-1">
                          <Mail className="w-3 h-3" />
                          <span className="truncate max-w-[150px]">{followedUser.email}</span>
                        </p>
                      )}
                      <p className="text-xs text-gray-500 flex items-center space-x-1 mt-1">
                        <Calendar className="w-3 h-3" />
                        <span>Joined {new Date(followedUser.created_at).toLocaleDateString()}</span>
                      </p>
                    </div>
                  </div>

                  {/* Unfollow Button (only show if current user is viewing their own following) */}
                  {currentUser && currentUser.id === parseInt(id) && (
                    <button
                      onClick={() => handleUnfollow(followedUser.id)}
                      className="px-4 py-2 rounded-full font-medium transition-colors border border-red-600 text-red-400 hover:bg-red-600/10 hover:border-red-500 text-sm"
                    >
                      Unfollow
                    </button>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12 bg-black border border-gray-800 rounded-xl">
              <Users className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">Not following anyone</h3>
              <p className="text-gray-400 mb-4">
                {user?.id === currentUser?.id 
                  ? "You're not following anyone yet. Discover users to follow!"
                  : "This user is not following anyone yet."
                }
              </p>
              <Link 
                to="/"
                className="inline-flex items-center px-6 py-3 bg-white text-black rounded-full hover:bg-gray-100 transition-colors font-medium"
              >
                Discover Users
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Following;