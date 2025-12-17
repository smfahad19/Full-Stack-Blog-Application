import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { jobsAPI } from '../services/api';

const Jobs = () => {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [myApplications, setMyApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    location: '',
    job_type: ''
  });

  useEffect(() => {
    fetchJobs();
    fetchMyApplications();
  }, []);

  // Search filter ke liye useEffect add karo
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchJobs();
    }, 500); // 500ms delay for debouncing
    
    return () => clearTimeout(timeoutId);
  }, [filters]); // Jab bhi filters change hon, yeh run hoga

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const response = await jobsAPI.getJobOpportunities(filters);
      setJobs(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching jobs:', error);
      setLoading(false);
    }
  };

  const fetchMyApplications = async () => {
    try {
      const response = await jobsAPI.getMyJobApplications();
      setMyApplications(response.data);
    } catch (error) {
      console.error('Error fetching applications:', error);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      location: '',
      job_type: ''
    });
  };

  const hasApplied = (jobId) => {
    return myApplications.some(app => app.job_id === jobId);
  };

  if (loading && jobs.length === 0) {
    return (
      <div className="min-h-screen bg-black text-white pt-20">
        <div className="container mx-auto px-4 py-8">
          <div className="flex justify-center items-center h-40">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <div>Loading job opportunities...</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white pt-20">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Job Opportunities</h1>
            <p className="text-gray-400 mt-2">Find your next career opportunity</p>
          </div>
          <Link
            to="/my-applications"
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
          >
            My Applications
          </Link>
        </div>

        {/* Filters */}
        <div className="bg-gray-900 rounded-xl p-6 mb-8">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-white">Filter Jobs</h3>
            {(filters.search || filters.location || filters.job_type) && (
              <button
                onClick={clearFilters}
                className="text-blue-400 hover:text-blue-300 text-sm"
              >
                Clear Filters
              </button>
            )}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-gray-400 text-sm mb-2">Search Jobs</label>
              <input
                type="text"
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                placeholder="Job title, company, or keywords"
              />
            </div>
            <div>
              <label className="block text-gray-400 text-sm mb-2">Location</label>
              <input
                type="text"
                value={filters.location}
                onChange={(e) => handleFilterChange('location', e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                placeholder="City or country"
              />
            </div>
            <div>
              <label className="block text-gray-400 text-sm mb-2">Job Type</label>
              <select
                value={filters.job_type}
                onChange={(e) => handleFilterChange('job_type', e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
              >
                <option value="">All Types</option>
                <option value="full_time">Full Time</option>
                <option value="part_time">Part Time</option>
                <option value="contract">Contract</option>
                <option value="freelance">Freelance</option>
                <option value="internship">Internship</option>
              </select>
            </div>
          </div>

          {/* Active Filters Display */}
          {(filters.search || filters.location || filters.job_type) && (
            <div className="flex flex-wrap gap-2 mt-4">
              {filters.search && (
                <span className="bg-blue-500/20 text-blue-300 px-3 py-1 rounded-full text-sm">
                  Search: {filters.search}
                </span>
              )}
              {filters.location && (
                <span className="bg-green-500/20 text-green-300 px-3 py-1 rounded-full text-sm">
                  Location: {filters.location}
                </span>
              )}
              {filters.job_type && (
                <span className="bg-purple-500/20 text-purple-300 px-3 py-1 rounded-full text-sm">
                  Type: {filters.job_type.replace('_', ' ')}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Loading indicator when filtering */}
        {loading && jobs.length > 0 && (
          <div className="flex justify-center mb-4">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
          </div>
        )}

        {/* Jobs Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {jobs.map((job) => (
            <div key={job.id} className="bg-gray-900 rounded-xl p-6 border border-gray-700 hover:border-blue-500 transition-colors">
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-white mb-2">{job.job_title}</h3>
                  <div className="flex items-center gap-4 text-sm text-gray-400 mb-2">
                    <span className="font-medium">{job.company_name}</span>
                    {job.location && (
                      <>
                        <span>•</span>
                        <span>{job.location}</span>
                      </>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-3 mb-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      job.job_type === 'full_time' ? 'bg-green-500 text-white' :
                      job.job_type === 'part_time' ? 'bg-blue-500 text-white' :
                      job.job_type === 'contract' ? 'bg-purple-500 text-white' :
                      job.job_type === 'freelance' ? 'bg-orange-500 text-white' :
                      'bg-gray-500 text-white'
                    }`}>
                      {job.job_type.replace('_', ' ')}
                    </span>
                    {job.salary_range && (
                      <span className="bg-yellow-500/20 text-yellow-300 px-2 py-1 rounded-full text-xs">
                        {job.salary_range}
                      </span>
                    )}
                  </div>
                </div>
                {job.avatar && (
                  <img
                    src={job.avatar}
                    alt={job.username}
                    className="w-12 h-12 rounded-full border-2 border-gray-600"
                  />
                )}
              </div>

              <p className="text-gray-300 text-sm mb-4 line-clamp-3">
                {job.job_description}
              </p>

              <div className="flex justify-between items-center pt-4 border-t border-gray-700">
                <div className="text-xs text-gray-500">
                  <div>Posted by: {job.username}</div>
                  <div>{new Date(job.created_at).toLocaleDateString()}</div>
                </div>
                <div className="flex gap-2">
                  {hasApplied(job.id) ? (
                    <span className="bg-green-600 text-white px-3 py-2 rounded text-sm font-medium">
                      ✅ Applied
                    </span>
                  ) : (
                    <>
                      {job.application_url ? (
                        <a
                          href={job.application_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm font-medium transition-colors"
                        >
                          Apply Now
                        </a>
                      ) : (
                        <Link
                          to={`/apply-job/${job.id}`}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm font-medium transition-colors"
                        >
                          Apply
                        </Link>
                      )}
                    </>
                  )}
                  <Link
                    to={`/post/${job.post_id}`}
                    className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded text-sm font-medium transition-colors"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {jobs.length === 0 && !loading && (
          <div className="text-center py-12 bg-gray-900 rounded-xl border border-gray-700">
            <div className="text-gray-400 text-lg mb-4">No job opportunities found</div>
            <p className="text-gray-500 mb-6">
              {filters.search || filters.location || filters.job_type 
                ? 'Try adjusting your filters to see more results' 
                : 'Check back later for new opportunities'
              }
            </p>
            {(filters.search || filters.location || filters.job_type) && (
              <button
                onClick={clearFilters}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
              >
                Clear All Filters
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Jobs;