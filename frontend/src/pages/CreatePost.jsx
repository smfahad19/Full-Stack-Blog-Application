import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { postsAPI, jobsAPI } from '../services/api';
import { Image, Send, ArrowLeft, Calendar, Clock, Archive, Save, Briefcase, Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';

const CreatePost = () => {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    image_url: '',
    status: 'published',
    scheduled_for: '',
    archive_after_days: ''
  });
  const [loading, setLoading] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  
  // ✅ NEW: Job creation state
  const [showJobForm, setShowJobForm] = useState(false);
  const [jobData, setJobData] = useState({
    company_name: '',
    job_title: '',
    job_description: '',
    job_type: 'full_time',
    salary_range: '',
    location: '',
    contact_email: '',
    application_url: ''
  });
  
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  // ✅ NEW: Handle job data changes
  const handleJobChange = (e) => {
    const { name, value } = e.target;
    setJobData({
      ...jobData,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!user) {
      toast.error('Please login to create a post');
      navigate('/login');
      return;
    }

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
      console.log('Creating post with data:', formData);
      const postData = {
        title: formData.title,
        content: formData.content,
        image_url: formData.image_url || null,
        status: formData.status,
        scheduled_for: formData.status === 'scheduled' ? formData.scheduled_for : null,
        archive_after_days: formData.archive_after_days || null
      };
      
      const response = await postsAPI.create(postData);
      const newPost = response.data;
      
      console.log('Post created successfully:', newPost);

      // ✅ NEW: Create job opportunity if job form is filled
      if (showJobForm && jobData.job_title.trim()) {
        try {
          await jobsAPI.createJobOpportunity({
            post_id: newPost.id,
            company_name: jobData.company_name,
            job_title: jobData.job_title,
            job_description: jobData.job_description,
            job_type: jobData.job_type,
            salary_range: jobData.salary_range,
            location: jobData.location,
            contact_email: jobData.contact_email,
            application_url: jobData.application_url
          });
          toast.success('Post published with job opportunity!');
        } catch (jobError) {
          console.error('Error creating job opportunity:', jobError);
          toast.error('Post published but failed to create job opportunity');
        }
      } else {
        if (formData.status === 'scheduled') {
          toast.success(`Post scheduled for ${new Date(formData.scheduled_for).toLocaleString()}`);
        } else if (formData.status === 'draft') {
          toast.success('Post saved as draft');
        } else {
          toast.success('Post published successfully!');
        }
      }
      
      navigate('/');
    } catch (error) {
      console.error('Create post error:', error);
      toast.error(error.response?.data?.error || 'Error creating post');
    } finally {
      setLoading(false);
    }
  };

  const getMinDate = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + 5);
    return now.toISOString().slice(0, 16);
  };

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto text-center py-12">
        <h2 className="text-2xl font-bold text-white mb-4">
          Please login to create a post
        </h2>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-6 px-4">
      {/* Back Button */}
      <button 
        onClick={() => navigate('/')}
        className="flex items-center space-x-2 text-gray-300 hover:text-white mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Home</span>
      </button>

      <div className="bg-black border border-gray-800 rounded-xl p-6">
        <h1 className="text-2xl font-bold text-white mb-6">Create New Post</h1>
        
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
              maxLength={255}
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
              rows="8"
              className="w-full px-4 py-3 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white focus:border-white bg-gray-900 text-white placeholder-gray-400 resize-none transition-colors"
              placeholder="Share your thoughts..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">
              <Image className="w-4 h-4 inline mr-2" />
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

          {/* ✅ NEW: Job Opportunity Section */}
          <div className="border border-gray-700 rounded-lg p-4 bg-gray-900">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <Briefcase className="w-5 h-5 text-blue-400" />
                <h3 className="text-lg font-semibold text-white">Add Job Opportunity</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowJobForm(!showJobForm)}
                className="flex items-center space-x-2 px-3 py-2 border border-gray-600 rounded-lg text-gray-300 hover:text-white hover:border-gray-500 transition-colors"
              >
                {showJobForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>{showJobForm ? 'Cancel' : 'Add Job'}</span>
              </button>
            </div>

            {showJobForm && (
              <div className="space-y-4 p-4 border border-gray-600 rounded-lg bg-gray-800">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Job Title *
                    </label>
                    <input
                      type="text"
                      name="job_title"
                      value={jobData.job_title}
                      onChange={handleJobChange}
                      className="w-full px-3 py-2 border border-gray-600 rounded-lg bg-gray-700 text-white focus:outline-none focus:border-blue-500"
                      placeholder="e.g., Frontend Developer"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Company Name
                    </label>
                    <input
                      type="text"
                      name="company_name"
                      value={jobData.company_name}
                      onChange={handleJobChange}
                      className="w-full px-3 py-2 border border-gray-600 rounded-lg bg-gray-700 text-white focus:outline-none focus:border-blue-500"
                      placeholder="Your company name"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Job Description
                  </label>
                  <textarea
                    name="job_description"
                    value={jobData.job_description}
                    onChange={handleJobChange}
                    rows="3"
                    className="w-full px-3 py-2 border border-gray-600 rounded-lg bg-gray-700 text-white focus:outline-none focus:border-blue-500"
                    placeholder="Describe the job role and requirements..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Job Type
                    </label>
                    <select
                      name="job_type"
                      value={jobData.job_type}
                      onChange={handleJobChange}
                      className="w-full px-3 py-2 border border-gray-600 rounded-lg bg-gray-700 text-white focus:outline-none focus:border-blue-500"
                    >
                      <option value="full_time">Full Time</option>
                      <option value="part_time">Part Time</option>
                      <option value="contract">Contract</option>
                      <option value="freelance">Freelance</option>
                      <option value="internship">Internship</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Salary Range
                    </label>
                    <input
                      type="text"
                      name="salary_range"
                      value={jobData.salary_range}
                      onChange={handleJobChange}
                      className="w-full px-3 py-2 border border-gray-600 rounded-lg bg-gray-700 text-white focus:outline-none focus:border-blue-500"
                      placeholder="e.g., $50k - $70k"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Location
                    </label>
                    <input
                      type="text"
                      name="location"
                      value={jobData.location}
                      onChange={handleJobChange}
                      className="w-full px-3 py-2 border border-gray-600 rounded-lg bg-gray-700 text-white focus:outline-none focus:border-blue-500"
                      placeholder="e.g., Remote, Karachi"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Contact Email *
                    </label>
                    <input
                      type="email"
                      name="contact_email"
                      value={jobData.contact_email}
                      onChange={handleJobChange}
                      className="w-full px-3 py-2 border border-gray-600 rounded-lg bg-gray-700 text-white focus:outline-none focus:border-blue-500"
                      placeholder="hr@company.com"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Application URL
                    </label>
                    <input
                      type="url"
                      name="application_url"
                      value={jobData.application_url}
                      onChange={handleJobChange}
                      className="w-full px-3 py-2 border border-gray-600 rounded-lg bg-gray-700 text-white focus:outline-none focus:border-blue-500"
                      placeholder="https://company.com/careers"
                    />
                  </div>
                </div>
                
                <p className="text-xs text-gray-400">
                  * This job opportunity will be linked to your post and visible on the Jobs page
                </p>
              </div>
            )}
          </div>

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
              onClick={() => navigate('/')}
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
                  showJobForm ? 'Publish with Job' : 'Publish Post'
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

export default CreatePost;