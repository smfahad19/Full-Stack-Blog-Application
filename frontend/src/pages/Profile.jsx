import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { usersAPI, postsAPI, jobsAPI } from "../services/api"; // ✅ jobsAPI import add karo
import {
  User,
  Users,
  Edit3,
  Mail,
  Calendar,
  Link as LinkIcon,
  FileText,
  Archive,
  BookOpen,
  Briefcase,
  MapPin,
  DollarSign,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

const Profile = () => {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [jobs, setJobs] = useState([]); // ✅ NEW: Jobs state
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);
  const { user: currentUser } = useAuth();

  useEffect(() => {
    fetchProfileData();
  }, [id, currentUser]);

  const fetchProfileData = async () => {
    try {
      const [
        userResponse,
        postsResponse,
        followersResponse,
        followingResponse,
        jobsResponse, // ✅ NEW: Fetch jobs
      ] = await Promise.all([
        usersAPI.getById(id),
        postsAPI.getAll({ user_id: id }),
        usersAPI.getFollowers(id),
        usersAPI.getFollowing(id),
        jobsAPI.getJobOpportunities(), // ✅ NEW: Fetch all jobs
      ]);

      setUser(userResponse.data);
      setPosts(postsResponse.data);
      setFollowers(followersResponse.data);
      setFollowing(followingResponse.data);
      setJobs(jobsResponse.data); // ✅ NEW: Set jobs data

      if (currentUser) {
        const isUserFollowing = followersResponse.data.some(
          (f) => f.id === currentUser.id
        );
        setIsFollowing(isUserFollowing);
      }
    } catch (error) {
      toast.error("Failed to load profile");
      console.error("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async () => {
    if (!currentUser) {
      toast.error("Please login to follow users");
      return;
    }

    try {
      const response = await usersAPI.follow(id);
      const { following } = response.data;

      setIsFollowing(following);
      await fetchProfileData();

      toast.success(following ? "User followed!" : "User unfollowed");
    } catch (error) {
      toast.error("Failed to follow user");
    }
  };

  // ✅ NEW: Check if post has job opportunity
  const getPostJob = (postId) => {
    return jobs.find(job => job.post_id === postId);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <User className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-4">User not found</h2>
          <Link
            to="/"
            className="bg-white text-black px-6 py-3 rounded-full hover:bg-gray-100 transition-colors font-medium"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const isOwnProfile = currentUser && currentUser.id === parseInt(id);

  return (
    <div className="min-h-screen bg-black">
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Profile Header - Mobile Responsive */}
        <div className="bg-black border border-gray-800 rounded-xl p-4 md:p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-start md:space-x-6 space-y-4 md:space-y-0">
            {/* Avatar Section */}
            <div className="flex flex-col items-center md:items-start space-y-4">
              <div className="w-20 h-20 md:w-24 md:h-24 bg-gray-800 rounded-full flex items-center justify-center border border-gray-700 overflow-hidden">
                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.username}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = "none";
                      e.target.nextSibling.style.display = "flex";
                    }}
                  />
                ) : null}
                <div
                  className={`w-full h-full bg-gray-800 rounded-full flex items-center justify-center ${
                    user.avatar ? "hidden" : "flex"
                  }`}
                >
                  <span className="text-xl md:text-2xl font-bold text-white">
                    {user.username.charAt(0).toUpperCase()}
                  </span>
                </div>
              </div>

              {/* Action Buttons - Mobile */}
              <div className="flex flex-col sm:flex-row gap-2 md:hidden w-full justify-center">
                {!isOwnProfile && currentUser && (
                  <button
                    onClick={handleFollow}
                    className={`px-4 py-2 rounded-full font-medium transition-colors border text-sm ${
                      isFollowing
                        ? "bg-gray-800 text-gray-300 border-gray-700 hover:bg-gray-700"
                        : "bg-white text-black border-white hover:bg-gray-100"
                    }`}
                  >
                    {isFollowing ? "Following" : "Follow"}
                  </button>
                )}
                {isOwnProfile && (
                  <div className="flex flex-col sm:flex-row gap-2 w-full">
                    <Link
                      to="/edit-profile"
                      className="flex items-center justify-center space-x-2 px-4 py-2 bg-white text-black rounded-full hover:bg-gray-100 transition-colors font-medium border border-white text-sm"
                    >
                      <Edit3 className="w-4 h-4" />
                      <span>Edit</span>
                    </Link>
                    <Link
                      to="/drafts"
                      className="flex items-center justify-center space-x-2 px-4 py-2 border border-gray-600 text-gray-300 rounded-full hover:bg-gray-800 hover:border-gray-500 transition-colors font-medium text-sm"
                    >
                      <FileText className="w-4 h-4" />
                      <span>Drafts</span>
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Profile Info Section */}
            <div className="flex-1 text-center md:text-left">
              {/* Username and Actions - Desktop */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4">
                <h1 className="text-xl md:text-2xl font-bold text-white mb-2 sm:mb-0">
                  {user.username}
                </h1>

                {/* Action Buttons - Desktop */}
                <div className="hidden md:flex items-center space-x-3">
                  {!isOwnProfile && currentUser && (
                    <button
                      onClick={handleFollow}
                      className={`px-4 py-2 rounded-full font-medium transition-colors border ${
                        isFollowing
                          ? "bg-gray-800 text-gray-300 border-gray-700 hover:bg-gray-700"
                          : "bg-white text-black border-white hover:bg-gray-100"
                      }`}
                    >
                      {isFollowing ? "Following" : "Follow"}
                    </button>
                  )}
                  {isOwnProfile && (
                    <div className="flex items-center space-x-3">
                      <Link
                        to="/edit-profile"
                        className="flex items-center space-x-2 px-4 py-2 bg-white text-black rounded-full hover:bg-gray-100 transition-colors font-medium border border-white"
                      >
                        <Edit3 className="w-4 h-4" />
                        <span>Edit Profile</span>
                      </Link>
                      <Link
                        to="/drafts"
                        className="flex items-center space-x-2 px-4 py-2 border border-gray-600 text-gray-300 rounded-full hover:bg-gray-800 hover:border-gray-500 transition-colors font-medium"
                      >
                        <FileText className="w-4 h-4" />
                        <span>Drafts</span>
                      </Link>
                      <Link
                        to="/my-posts"
                        className="flex items-center space-x-2 px-4 py-2 border border-gray-600 text-gray-300 rounded-full hover:bg-gray-800 hover:border-gray-500 transition-colors font-medium"
                      >
                        <Archive className="w-4 h-4" />
                        <span>My Posts</span>
                      </Link>
                    </div>
                  )}
                </div>
              </div>

              {/* Stats - Horizontal on mobile */}
              <div className="flex justify-center md:justify-start space-x-6 md:space-x-8 text-gray-400 mb-4">
                <div className="flex flex-col items-center md:items-start">
                  <span className="text-white font-bold text-lg">
                    {posts.length}
                  </span>
                  <span className="text-xs md:text-sm">Posts</span>
                </div>

                {/* Clickable Followers */}
                <Link
                  to={`/profile/${id}/followers`}
                  className="flex flex-col items-center md:items-start hover:text-white transition-colors cursor-pointer"
                >
                  <span className="text-white font-bold text-lg">
                    {followers.length}
                  </span>
                  <span className="text-xs md:text-sm">Followers</span>
                </Link>

                {/* Clickable Following */}
                <Link
                  to={`/profile/${id}/following`}
                  className="flex flex-col items-center md:items-start hover:text-white transition-colors cursor-pointer"
                >
                  <span className="text-white font-bold text-lg">
                    {following.length}
                  </span>
                  <span className="text-xs md:text-sm">Following</span>
                </Link>

                {/* ✅ NEW: Job Opportunities Count */}
                <div className="flex flex-col items-center md:items-start">
                  <span className="text-white font-bold text-lg">
                    {jobs.filter(job => job.post_id && posts.some(post => post.id === job.post_id)).length}
                  </span>
                  <span className="text-xs md:text-sm">Job Posts</span>
                </div>
              </div>

              {/* Bio and Info */}
              <div className="space-y-2 text-gray-300">
                {user.bio && (
                  <p className="text-sm text-center md:text-left leading-relaxed">
                    {user.bio}
                  </p>
                )}

                {/* Contact Info - Stack on mobile */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4 space-y-2 sm:space-y-0 text-sm justify-center md:justify-start">
                  {user.email && (
                    <div className="flex items-center space-x-1 justify-center md:justify-start">
                      <Mail className="w-4 h-4" />
                      <span className="truncate">{user.email}</span>
                    </div>
                  )}
                  <div className="flex items-center space-x-1 justify-center md:justify-start">
                    <Calendar className="w-4 h-4" />
                    <span>
                      Joined {new Date(user.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  {user.website && (
                    <div className="flex items-center space-x-1 justify-center md:justify-start">
                      <LinkIcon className="w-4 h-4" />
                      <a
                        href={user.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-white hover:text-gray-300 transition-colors truncate max-w-[150px]"
                      >
                        Website
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Management Section for Own Profile */}
        {isOwnProfile && (
          <div className="bg-black border border-gray-800 rounded-xl p-6 mb-6">
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center">
              <BookOpen className="w-5 h-5 mr-2" />
              Post Management
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Link
                to="/create"
                className="bg-gradient from-blue-600 to-purple-600 text-white p-4 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all transform hover:scale-105"
              >
                <div className="flex items-center space-x-2">
                  <Edit3 className="w-5 h-5" />
                  <span className="font-medium">Create New Post</span>
                </div>
                <p className="text-sm text-blue-100 mt-2">
                  Start writing a new post
                </p>
              </Link>

              <Link
                to="/drafts"
                className="bg-gradient from-yellow-600 to-orange-600 text-white p-4 rounded-lg hover:from-yellow-700 hover:to-orange-700 transition-all transform hover:scale-105"
              >
                <div className="flex items-center space-x-2">
                  <FileText className="w-5 h-5" />
                  <span className="font-medium">My Drafts</span>
                </div>
                <p className="text-sm text-yellow-100 mt-2">
                  Continue unfinished posts
                </p>
              </Link>

              <Link
                to="/my-posts"
                className="bg-gradient from-green-600 to-teal-600 text-white p-4 rounded-lg hover:from-green-700 hover:to-teal-700 transition-all transform hover:scale-105"
              >
                <div className="flex items-center space-x-2">
                  <Archive className="w-5 h-5" />
                  <span className="font-medium">All Posts</span>
                </div>
                <p className="text-sm text-green-100 mt-2">
                  Manage all your content
                </p>
              </Link>

              <Link
                to="/jobs"
                className="bg-gradient from-indigo-600 to-blue-600 text-white p-4 rounded-lg hover:from-indigo-700 hover:to-blue-700 transition-all transform hover:scale-105"
              >
                <div className="flex items-center space-x-2">
                  <Briefcase className="w-5 h-5" />
                  <span className="font-medium">Job Posts</span>
                </div>
                <p className="text-sm text-indigo-100 mt-2">
                  View job opportunities
                </p>
              </Link>
            </div>
          </div>
        )}

        {/* Posts Grid - Responsive */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
          {posts.map((post) => {
            const postJob = getPostJob(post.id); // ✅ NEW: Get job for this post
            
            return (
              <Link
                key={post.id}
                to={`/post/${post.id}`}
                className="bg-black border border-gray-800 rounded-xl overflow-hidden hover:border-gray-700 transition-colors group"
              >
                {/* ✅ NEW: Job Badge on Post Card */}
                {postJob && (
                  <div className="bg-blue-900/20 border-b border-blue-700/30 p-2">
                    <div className="flex items-center space-x-1">
                      <Briefcase className="w-3 h-3 text-blue-400" />
                      <span className="text-blue-400 font-medium text-xs">Job</span>
                    </div>
                    <p className="text-white font-semibold text-xs mt-1 line-clamp-1">
                      {postJob.job_title}
                    </p>
                  </div>
                )}

                {post.image_url ? (
                  <div className="aspect-square overflow-hidden">
                    <img
                      src={post.image_url}
                      alt={post.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                ) : (
                  <div className="aspect-square bg-gray-900 flex items-center justify-center border-b border-gray-800 group-hover:bg-gray-800 transition-colors">
                    <div className="text-center p-4">
                      <h3 className="font-semibold text-white mb-2 line-clamp-2 text-sm md:text-base">
                        {post.title}
                      </h3>
                      <p className="text-xs md:text-sm text-gray-400 line-clamp-3">
                        {post.content}
                      </p>
                    </div>
                  </div>
                )}

                <div className="p-3">
                  <div className="flex items-center justify-between text-xs md:text-sm text-gray-400">
                    <span className="flex items-center space-x-1">
                      <FileText className="w-3 h-3 md:w-4 md:h-4" />
                      <span>{post.like_count} likes</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Users className="w-3 h-3 md:w-4 md:h-4" />
                      <span>{post.comment_count} comments</span>
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Empty State */}
        {posts.length === 0 && (
          <div className="text-center py-12 bg-black border border-gray-800 rounded-xl">
            <FileText className="w-12 h-12 md:w-16 md:h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">
              No posts yet
            </h3>
            <p className="text-gray-400 text-sm md:text-base mb-4">
              {isOwnProfile
                ? "Create your first post to get started!"
                : "This user hasn't posted anything yet."}
            </p>
            {isOwnProfile && (
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  to="/create"
                  className="inline-flex items-center px-6 py-3 bg-white text-black rounded-full hover:bg-gray-100 transition-colors font-medium text-sm md:text-base"
                >
                  Create Post
                </Link>
                <Link
                  to="/drafts"
                  className="inline-flex items-center px-6 py-3 border border-gray-600 text-gray-300 rounded-full hover:bg-gray-800 transition-colors font-medium text-sm md:text-base"
                >
                  View Drafts
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;