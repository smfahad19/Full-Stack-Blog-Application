import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { postsAPI, commentsAPI, jobsAPI } from "../services/api"; // ✅ jobsAPI import add karo
import { Heart, MessageCircle, Share, Send, Edit3, Clock, ArrowLeft, Briefcase, MapPin, DollarSign, Users } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import TTSPlayer from "../components/TTSPlayer";

const BlogPost = () => {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [job, setJob] = useState(null); // ✅ NEW: Job state
  const [loading, setLoading] = useState(true);
  const [commentForm, setCommentForm] = useState({ content: "" });
  const [submitting, setSubmitting] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    fetchPostAndComments();
  }, [id]);

  const fetchPostAndComments = async () => {
    try {
      setLoading(true);
      console.log("Fetching post and comments for ID:", id);

      const [postResponse, commentsResponse, jobsResponse] = await Promise.all([
        postsAPI.getById(id),
        commentsAPI.getByPost(id),
        jobsAPI.getJobOpportunitiesByPost(id) // ✅ NEW: Fetch job for this post
      ]);

      console.log("Post data:", postResponse.data);
      console.log("Comments data:", commentsResponse.data);
      console.log("Job data:", jobsResponse.data); // ✅ NEW: Log job data

      setPost(postResponse.data);
      setComments(commentsResponse.data);
      
      // ✅ NEW: Set job data (take first job if exists)
      if (jobsResponse.data && jobsResponse.data.length > 0) {
        setJob(jobsResponse.data[0]);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Error loading post");
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    if (!user) {
      toast.error("Please login to like posts");
      return;
    }

    try {
      const response = await postsAPI.like(id);
      const { liked } = response.data;

      setPost((prev) => ({
        ...prev,
        like_count: liked ? prev.like_count + 1 : prev.like_count - 1,
        is_liked: liked,
      }));

      toast.success(liked ? "Post liked!" : "Post unliked");
    } catch (error) {
      toast.error("Failed to like post");
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      toast.error("Please login to comment");
      return;
    }

    if (!commentForm.content.trim()) {
      toast.error("Please enter a comment");
      return;
    }

    setSubmitting(true);

    try {
      console.log("Submitting comment for post:", id);

      const response = await commentsAPI.create({
        post_id: parseInt(id),
        content: commentForm.content.trim(),
      });

      console.log("Comment response:", response.data);
      toast.success("Comment added successfully!");
      setCommentForm({ content: "" });

      // Refresh comments
      const commentsResponse = await commentsAPI.getByPost(id);
      setComments(commentsResponse.data);
    } catch (error) {
      console.error("Comment submission error:", error);
      toast.error(error.response?.data?.error || "Error adding comment");
    } finally {
      setSubmitting(false);
    }
  };

  // ✅ NEW: Handle job application
  const handleApplyJob = () => {
    if (!user) {
      toast.error("Please login to apply for this job");
      return;
    }

    if (job.application_url) {
      window.open(job.application_url, '_blank', 'noopener,noreferrer');
      toast.success('Redirecting to application page...');
    } else {
      toast.info('Contact the employer directly for application details');
    }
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

  if (!post) {
    return (
      <div className="max-w-4xl mx-auto py-12 px-4 text-center">
        <h2 className="text-2xl font-bold text-white">Post not found</h2>
        <Link
          to="/"
          className="inline-block mt-4 bg-white text-black px-6 py-3 rounded-full hover:bg-gray-100 transition-colors font-medium"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  const isOwnPost = user && user.id === post.author_id;

  return (
    <div className="max-w-4xl mx-auto py-6 px-4">
      {/* Back Button */}
      <Link 
        to="/" 
        className="inline-flex items-center space-x-2 text-gray-300 hover:text-white mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Home</span>
      </Link>

      {/* Post */}
      <div className="bg-black border border-gray-800 rounded-xl overflow-hidden mb-6">
        {/* Post Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-800">
          <div className="flex items-center space-x-4">
            <Link to={`/profile/${post.author_id}`}>
              <div className="w-12 h-12 bg-gray-800 rounded-full flex items-center justify-center border border-gray-700 hover:border-gray-600 transition-colors">
                <span className="text-lg font-semibold text-white">
                  {post.username?.charAt(0).toUpperCase()}
                </span>
              </div>
            </Link>
            <div>
              <Link
                to={`/profile/${post.author_id}`}
                className="font-semibold text-white hover:text-gray-300 transition-colors block"
              >
                {post.username}
              </Link>
              <div className="flex items-center space-x-2 text-sm text-gray-400">
                <Clock className="w-4 h-4" />
                <span>
                  {new Date(post.created_at).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            </div>
          </div>
          
          {/* Edit Button for Post Owner */}
          {isOwnPost && (
            <Link 
              to={`/edit-post/${post.id}`}
              className="flex items-center space-x-2 px-4 py-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors border border-gray-700 hover:border-gray-600"
            >
              <Edit3 className="w-4 h-4" />
              <span className="text-sm font-medium">Edit</span>
            </Link>
          )}
        </div>

        {/* ✅ NEW: Job Opportunity Section */}
        {job && (
          <div className="bg-blue-900/20 border-b border-blue-700/30 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <Briefcase className="w-6 h-6 text-blue-400" />
                <div>
                  <h2 className="text-xl font-bold text-white">Job Opportunity</h2>
                  <p className="text-blue-300 text-sm">Attached to this post</p>
                </div>
              </div>
              <Link 
                to="/jobs"
                className="text-blue-300 hover:text-blue-200 transition-colors text-sm"
              >
                View All Jobs →
              </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Job Details */}
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-white mb-2">{job.job_title}</h3>
                  {job.company_name && (
                    <p className="text-blue-300 font-medium">{job.company_name}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center space-x-2">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-300">
                      {job.location || 'Not specified'}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <DollarSign className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-300">
                      {job.salary_range || 'Salary not disclosed'}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Briefcase className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-300 capitalize">
                      {job.job_type.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Users className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-300">
                      Posted by {job.username}
                    </span>
                  </div>
                </div>

                {job.contact_email && (
                  <div className="text-sm">
                    <span className="text-gray-400">Contact: </span>
                    <a 
                      href={`mailto:${job.contact_email}`}
                      className="text-blue-400 hover:text-blue-300 transition-colors"
                    >
                      {job.contact_email}
                    </a>
                  </div>
                )}
              </div>

              {/* Job Description & Apply Section */}
              <div className="space-y-4">
                {job.job_description && (
                  <div>
                    <h4 className="text-white font-semibold mb-2">Job Description</h4>
                    <p className="text-gray-300 text-sm leading-relaxed">
                      {job.job_description}
                    </p>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-3 pt-4">
                  {job.application_url ? (
                    <button
                      onClick={handleApplyJob}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2"
                    >
                      <Briefcase className="w-4 h-4" />
                      <span>Apply Now</span>
                    </button>
                  ) : (
                    <button
                      onClick={handleApplyJob}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2"
                    >
                      <Send className="w-4 h-4" />
                      <span>Contact to Apply</span>
                    </button>
                  )}
                  
                  <Link
                    to="/jobs"
                    className="flex-1 border border-gray-600 text-gray-300 hover:bg-gray-800 hover:text-white px-6 py-3 rounded-lg font-medium transition-colors text-center"
                  >
                    Browse More Jobs
                  </Link>
                </div>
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

        {/* Post Content */}
        <div className="p-6">
          <h1 className="text-3xl font-bold text-white mb-6">
            {post.title}
          </h1>
          <div className="text-gray-300 leading-relaxed whitespace-pre-line text-lg">
            {post.content}
          </div>
        </div>

        {/* Post Image */}
        {post.image_url && (
          <div className="border-t border-b border-gray-800">
            <img
              src={post.image_url}
              alt={post.title}
              className="w-full max-h-96 object-cover"
            />
          </div>
        )}

        {/* Post Stats */}
        <div className="px-6 py-4 border-b border-gray-800">
          <div className="flex items-center justify-between text-sm text-gray-400">
            <div className="flex items-center space-x-6">
              <span>{post.like_count} likes</span>
              <span>{post.comment_count} comments</span>
              {/* ✅ NEW: Job badge in stats */}
              {job && (
                <span className="flex items-center space-x-1 text-blue-400">
                  <Briefcase className="w-4 h-4" />
                  <span>Job Opportunity</span>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Post Actions */}
        <div className="px-6 py-4">
          <div className="flex items-center justify-between text-gray-400">
            <button
              onClick={handleLike}
              className={`flex items-center space-x-3 px-6 py-3 rounded-lg transition-all ${
                post.is_liked
                  ? "text-red-500 bg-red-500/10 border border-red-500/20"
                  : "hover:text-red-500 hover:bg-gray-800 border border-transparent hover:border-gray-700"
              }`}
            >
              <Heart
                className={`w-5 h-5 ${post.is_liked ? "fill-current" : ""}`}
              />
              <span className="font-medium">Like</span>
            </button>

            <button className="flex items-center space-x-3 px-6 py-3 rounded-lg hover:text-blue-400 hover:bg-gray-800 border border-transparent hover:border-gray-700 transition-all">
              <MessageCircle className="w-5 h-5" />
              <span className="font-medium">Comment</span>
            </button>

            <button className="flex items-center space-x-3 px-6 py-3 rounded-lg hover:text-green-400 hover:bg-gray-800 border border-transparent hover:border-gray-700 transition-all">
              <Share className="w-5 h-5" />
              <span className="font-medium">Share</span>
            </button>

            {/* ✅ NEW: Quick Job Apply Button */}
            {job && (
              <button
                onClick={handleApplyJob}
                className="flex items-center space-x-3 px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white border border-blue-600 transition-all"
              >
                <Briefcase className="w-5 h-5" />
                <span className="font-medium">Apply Now</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Comments Section */}
      <div className="bg-black border border-gray-800 rounded-xl p-6">
        <h3 className="text-xl font-bold text-white mb-6">
          Comments ({comments.length})
        </h3>

        {/* Comment Form */}
        {user && (
          <form onSubmit={handleCommentSubmit} className="mb-8">
            <div className="flex space-x-4">
              <div className="shrink-0">
                <div className="w-12 h-12 bg-gray-800 rounded-full flex items-center justify-center border border-gray-700">
                  <span className="text-lg font-semibold text-white">
                    {user.username.charAt(0).toUpperCase()}
                  </span>
                </div>
              </div>
              <div className="flex-1">
                <textarea
                  value={commentForm.content}
                  onChange={(e) => setCommentForm({ content: e.target.value })}
                  placeholder="Write your thoughts..."
                  rows="3"
                  className="w-full px-4 py-3 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white focus:border-white bg-gray-900 text-white placeholder-gray-400 resize-none transition-colors"
                  required
                />
                <div className="flex justify-end mt-3">
                  <button
                    type="submit"
                    disabled={submitting || !commentForm.content.trim()}
                    className="flex items-center space-x-2 px-6 py-3 bg-white text-black rounded-lg hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-white disabled:opacity-50 transition-colors font-medium"
                  >
                    <Send className="w-4 h-4" />
                    <span>{submitting ? "Posting..." : "Post Comment"}</span>
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}

        {/* Comments List */}
        <div className="space-y-6">
          {comments.map((comment) => (
            <div key={comment.id} className="flex space-x-4">
              <Link
                to={`/profile/${comment.user_id}`}
                className="shrink-0"
              >
                <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center border border-gray-700 hover:border-gray-600 transition-colors">
                  <span className="text-sm font-semibold text-white">
                    {comment.username?.charAt(0).toUpperCase()}
                  </span>
                </div>
              </Link>
              <div className="flex-1">
                <div className="bg-gray-900 border border-gray-800 rounded-lg p-4 hover:border-gray-700 transition-colors">
                  <div className="flex items-center justify-between mb-3">
                    <Link
                      to={`/profile/${comment.user_id}`}
                      className="font-semibold text-white hover:text-gray-300 transition-colors"
                    >
                      {comment.username}
                    </Link>
                    <span className="text-sm text-gray-400">
                      {new Date(comment.created_at).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  <p className="text-gray-300 leading-relaxed">{comment.content}</p>
                </div>
              </div>
            </div>
          ))}

          {comments.length === 0 && (
            <div className="text-center py-12 border border-gray-800 rounded-lg">
              <MessageCircle className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400 text-lg">
                No comments yet. Be the first to share your thoughts!
              </p>
              {!user && (
                <p className="text-gray-500 mt-2">
                  <Link to="/login" className="text-white hover:text-gray-300 underline">
                    Sign in
                  </Link>{" "}
                  to comment
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BlogPost;