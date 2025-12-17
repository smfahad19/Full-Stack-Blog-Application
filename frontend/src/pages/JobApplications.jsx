import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { jobsAPI } from '../services/api';

const JobApplications = () => {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('my-applications');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchMyApplications();
  }, []);

  const fetchMyApplications = async () => {
    try {
      const response = await jobsAPI.getMyJobApplications();
      setApplications(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching applications:', error);
      setLoading(false);
    }
  };

  // Real use case: Withdraw application
  const handleWithdrawApplication = async (applicationId) => {
    try {
      await jobsAPI.withdrawJobApplication(applicationId);
      // Remove from local state
      setApplications(prev => prev.filter(app => app.id !== applicationId));
    } catch (error) {
      console.error('Error withdrawing application:', error);
    }
  };

  // Real use case: Update application (cover letter, etc.)
  const handleUpdateApplication = async (applicationId, updates) => {
    try {
      await jobsAPI.updateJobApplication(applicationId, updates);
      fetchMyApplications(); // Refresh data
    } catch (error) {
      console.error('Error updating application:', error);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'applied': return 'bg-blue-500';
      case 'under_review': return 'bg-yellow-500';
      case 'shortlisted': return 'bg-purple-500';
      case 'accepted': return 'bg-green-500';
      case 'rejected': return 'bg-red-500';
      case 'withdrawn': return 'bg-gray-500';
      default: return 'bg-gray-600';
    }
  };

  const getStatusText = (status) => {
    const statusMap = {
      'applied': 'Applied',
      'under_review': 'Under Review',
      'shortlisted': 'Shortlisted', 
      'accepted': 'Accepted',
      'rejected': 'Rejected',
      'withdrawn': 'Withdrawn'
    };
    return statusMap[status] || status;
  };

  const filteredApplications = applications.filter(app => 
    statusFilter === 'all' || app.status === statusFilter
  );

  // Group applications by status for better organization
  const groupedApplications = {
    active: filteredApplications.filter(app => 
      ['applied', 'under_review', 'shortlisted'].includes(app.status)
    ),
    decided: filteredApplications.filter(app => 
      ['accepted', 'rejected', 'withdrawn'].includes(app.status)
    )
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient from-gray-900 to-black text-white pt-20">
        <div className="container mx-auto px-4 py-8">
          <div className="flex justify-center items-center h-40">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <div>Loading your applications...</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient from-gray-900 to-black text-white pt-20">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold bg-gradient from-blue-400 to-green-400 bg-clip-text text-transparent mb-4">
            Job Applications
          </h1>
          <p className="text-gray-300 text-lg max-w-2xl mx-auto">
            Track and manage all your job applications in one place
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <div className="text-3xl font-bold text-blue-400 mb-2">{applications.length}</div>
            <div className="text-gray-300">Total Applications</div>
          </div>
          
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <div className="text-3xl font-bold text-yellow-400 mb-2">
              {applications.filter(app => ['applied', 'under_review'].includes(app.status)).length}
            </div>
            <div className="text-gray-300">In Progress</div>
          </div>
          
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <div className="text-3xl font-bold text-green-400 mb-2">
              {applications.filter(app => app.status === 'accepted').length}
            </div>
            <div className="text-gray-300">Accepted</div>
          </div>
          
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <div className="text-3xl font-bold text-red-400 mb-2">
              {applications.filter(app => app.status === 'rejected').length}
            </div>
            <div className="text-gray-300">Rejected</div>
          </div>
        </div>

        {/* Main Content */}
        <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
          {/* Header with Filters */}
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Your Applications</h2>
              <p className="text-gray-400">
                {filteredApplications.length} application{filteredApplications.length !== 1 ? 's' : ''} found
              </p>
            </div>
            
            <div className="flex flex-wrap gap-4">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-gray-700 border border-gray-600 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-blue-500"
              >
                <option value="all">All Applications</option>
                <option value="applied">Applied</option>
                <option value="under_review">Under Review</option>
                <option value="shortlisted">Shortlisted</option>
                <option value="accepted">Accepted</option>
                <option value="rejected">Rejected</option>
              </select>
              
              <Link
                to="/jobs"
                className="bg-gradient from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white px-6 py-2 rounded-xl font-medium transition-all transform hover:scale-105"
              >
                Find More Jobs
              </Link>
            </div>
          </div>

          {/* Applications List */}
          {filteredApplications.length === 0 ? (
            <div className="text-center py-16 bg-gray-900 rounded-2xl border border-gray-700">
              <div className="text-6xl mb-6">📝</div>
              <div className="text-2xl font-semibold text-gray-300 mb-4">
                {statusFilter !== 'all' 
                  ? `No ${getStatusText(statusFilter).toLowerCase()} applications`
                  : "No applications yet"
                }
              </div>
              <p className="text-gray-400 mb-8 max-w-md mx-auto">
                {statusFilter !== 'all' 
                  ? `You don't have any ${getStatusText(statusFilter).toLowerCase()} job applications.`
                  : "Start your job search and apply to exciting opportunities!"
                }
              </p>
              <Link
                to="/jobs"
                className="bg-gradient from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white px-8 py-3 rounded-xl font-medium transition-all transform hover:scale-105"
              >
                Browse Jobs
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Active Applications */}
              {groupedApplications.active.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    Active Applications ({groupedApplications.active.length})
                  </h3>
                  <div className="space-y-4">
                    {groupedApplications.active.map((application) => (
                      <ApplicationCard 
                        key={application.id}
                        application={application}
                        onWithdraw={handleWithdrawApplication}
                        getStatusColor={getStatusColor}
                        getStatusText={getStatusText}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Decided Applications */}
              {groupedApplications.decided.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                    Completed Applications ({groupedApplications.decided.length})
                  </h3>
                  <div className="space-y-4">
                    {groupedApplications.decided.map((application) => (
                      <ApplicationCard 
                        key={application.id}
                        application={application}
                        onWithdraw={handleWithdrawApplication}
                        getStatusColor={getStatusColor}
                        getStatusText={getStatusText}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Separate component for application card
const ApplicationCard = ({ application, onWithdraw, getStatusColor, getStatusText }) => {
  const [showCoverLetter, setShowCoverLetter] = useState(false);

  return (
    <div className="bg-gray-900 rounded-xl p-6 border border-gray-700 hover:border-blue-500 transition-colors">
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
        {/* Job Info */}
        <div className="flex-1">
          <div className="flex items-start gap-4 mb-4">
            {application.company_logo && (
              <img
                src={application.company_logo}
                alt={application.company_name}
                className="w-12 h-12 rounded-lg object-cover"
              />
            )}
            <div className="flex-1">
              <h3 className="text-xl font-semibold text-white mb-2">
                {application.job_title}
              </h3>
              <div className="flex flex-wrap items-center gap-3 text-sm text-gray-400">
                <span className="font-medium">{application.company_name}</span>
                <span>•</span>
                <span>{application.location}</span>
                <span>•</span>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(application.status)}`}>
                  {getStatusText(application.status)}
                </span>
              </div>
            </div>
          </div>

          {/* Application Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-400">Applied: </span>
              <span className="text-white">
                {new Date(application.applied_at).toLocaleDateString()}
              </span>
            </div>
            <div>
              <span className="text-gray-400">Last Updated: </span>
              <span className="text-white">
                {new Date(application.updated_at || application.applied_at).toLocaleDateString()}
              </span>
            </div>
          </div>

          {/* Cover Letter */}
          {application.cover_letter && (
            <div className="mt-4">
              <button
                onClick={() => setShowCoverLetter(!showCoverLetter)}
                className="text-blue-400 hover:text-blue-300 text-sm font-medium flex items-center gap-1"
              >
                {showCoverLetter ? '▼' : '▶'} Cover Letter
              </button>
              {showCoverLetter && (
                <div className="mt-2 bg-gray-800 rounded-lg p-4">
                  <p className="text-gray-300 text-sm leading-relaxed">
                    {application.cover_letter}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2">
          <Link
            to={`/jobs/${application.job_id || application.post_id}`}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium text-center transition-colors"
          >
            View Job
          </Link>
          
          {['applied', 'under_review'].includes(application.status) && (
            <button
              onClick={() => onWithdraw(application.id)}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              Withdraw
            </button>
          )}
          
          {application.status === 'accepted' && (
            <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
              Contact Employer
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default JobApplications;