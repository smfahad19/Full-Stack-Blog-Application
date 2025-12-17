import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { skillsAPI } from '../services/api';

const SkillExchange = () => {
  const { user } = useAuth();
  const [exchanges, setExchanges] = useState([]);
  const [userSkills, setUserSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  
  const [formData, setFormData] = useState({
    skill_offered_id: '',
    skill_wanted_id: '',
    title: '',
    description: '',
    location: '',
    contact_info: ''
  });

  useEffect(() => {
    fetchExchanges();
    fetchUserSkills();
  }, []);

  const fetchExchanges = async () => {
    try {
      const response = await skillsAPI.getSkillExchanges();
      setExchanges(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching exchanges:', error);
      setLoading(false);
    }
  };

  const fetchUserSkills = async () => {
    try {
      const response = await skillsAPI.getUserSkills();
      setUserSkills(response.data);
    } catch (error) {
      console.error('Error fetching user skills:', error);
    }
  };

  const handleCreateExchange = async (e) => {
    e.preventDefault();
    try {
      await skillsAPI.createSkillExchange(formData);
      setShowCreateModal(false);
      fetchExchanges();
      setFormData({
        skill_offered_id: '',
        skill_wanted_id: '',
        title: '',
        description: '',
        location: '',
        contact_info: ''
      });
    } catch (error) {
      console.error('Error creating exchange:', error);
    }
  };

  // Filter exchanges based on search and filter
  const filteredExchanges = exchanges.filter(exchange => {
    const matchesSearch = exchange.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         exchange.skill_offered_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         exchange.skill_wanted_name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = activeFilter === 'all' || 
                         (activeFilter === 'my_exchanges' && exchange.user_id === user?.id);
    
    return matchesSearch && matchesFilter;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient from-gray-900 to-black text-white pt-20">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-center h-64">
            <div className="animate-pulse flex flex-col items-center">
              <div className="w-16 h-16 bg-blue-600 rounded-full mb-4"></div>
              <div className="text-lg">Loading skill exchanges...</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient from-gray-900 to-black text-white pt-20">
      <div className="container mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold bg-gradient from-blue-400 to-green-400 bg-clip-text text-transparent mb-4">
            Skill Exchange Marketplace
          </h1>
          <p className="text-gray-300 text-lg max-w-2xl mx-auto">
            Trade your skills with others - No money needed! Offer what you're good at and get what you want to learn.
          </p>
        </div>

        {/* Stats and Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <div className="text-3xl font-bold text-blue-400 mb-2">{exchanges.length}</div>
            <div className="text-gray-300">Active Exchanges</div>
          </div>
          
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <div className="text-3xl font-bold text-green-400 mb-2">{userSkills.length}</div>
            <div className="text-gray-300">Your Skills</div>
          </div>
          
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 flex items-center justify-between">
            <div>
              <div className="text-lg font-semibold text-white mb-2">Ready to Trade?</div>
              <div className="text-gray-300 text-sm">Create your first exchange</div>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-gradient from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white px-6 py-3 rounded-lg font-medium transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={userSkills.length === 0}
            >
              Start Trading
            </button>
          </div>
        </div>

        {/* Warning for no skills */}
        {userSkills.length === 0 && (
          <div className="bg-gradient from-yellow-900 to-amber-900 border border-yellow-600 rounded-xl p-6 mb-8">
            <div className="flex items-center">
              <div className="text-yellow-400 text-xl mr-4">⚠️</div>
              <div>
                <h3 className="text-yellow-200 font-semibold mb-1">Add Your Skills First</h3>
                <p className="text-yellow-100">
                  You need to add skills to your profile before creating an exchange.{' '}
                  <Link to="/skills" className="underline font-medium hover:text-white">
                    Add your skills here
                  </Link>
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Filters and Search */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveFilter('all')}
              className={`px-4 py-2 rounded-full font-medium transition-colors ${
                activeFilter === 'all' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              All Exchanges
            </button>
            <button
              onClick={() => setActiveFilter('my_exchanges')}
              className={`px-4 py-2 rounded-full font-medium transition-colors ${
                activeFilter === 'my_exchanges' 
                  ? 'bg-green-600 text-white' 
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              My Exchanges
            </button>
          </div>
          
          <div className="w-full md:w-64">
            <div className="relative">
              <input
                type="text"
                placeholder="Search exchanges..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-10 pr-4 py-2 text-white focus:outline-none focus:border-blue-500"
              />
              <div className="absolute left-3 top-2.5 text-gray-400">
                🔍
              </div>
            </div>
          </div>
        </div>

        {/* Skill Exchanges Grid */}
        {filteredExchanges.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredExchanges.map((exchange) => (
              <div 
                key={exchange.id} 
                className="bg-gray-800 rounded-xl p-6 border border-gray-700 hover:border-blue-500 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/10"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-white mb-2 line-clamp-2">{exchange.title}</h3>
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <span>by {exchange.username}</span>
                      {exchange.location && (
                        <>
                          <span>•</span>
                          <span className="flex items-center">
                            📍 {exchange.location}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  {exchange.avatar && (
                    <img
                      src={exchange.avatar}
                      alt={exchange.username}
                      className="w-12 h-12 rounded-full border-2 border-gray-600"
                    />
                  )}
                </div>

                {/* Skills Exchange Info */}
                <div className="space-y-3 mb-4">
                  <div className="flex items-center gap-3 p-3 bg-gray-900 rounded-lg">
                    <div className="text-green-400 text-lg">🔄</div>
                    <div>
                      <div className="text-green-400 text-sm font-medium">I Offer</div>
                      <div className="text-white font-medium">{exchange.skill_offered_name}</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 p-3 bg-gray-900 rounded-lg">
                    <div className="text-blue-400 text-lg">🎯</div>
                    <div>
                      <div className="text-blue-400 text-sm font-medium">I Want</div>
                      <div className="text-white font-medium">{exchange.skill_wanted_name}</div>
                    </div>
                  </div>
                </div>

                {exchange.description && (
                  <p className="text-gray-300 text-sm mb-4 line-clamp-3">{exchange.description}</p>
                )}

                {exchange.contact_info && (
                  <div className="bg-gray-900 rounded-lg p-3 mb-4">
                    <div className="flex items-center gap-2 text-gray-400 text-sm">
                      <span>📞</span>
                      <span>Contact: {exchange.contact_info}</span>
                    </div>
                  </div>
                )}

                <div className="flex justify-between items-center pt-4 border-t border-gray-700">
                  <span className="text-xs text-gray-500">
                    {new Date(exchange.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    })}
                  </span>
                  <button className="bg-gradient from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all transform hover:scale-105">
                    Contact User
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-gray-800 rounded-2xl border border-gray-700">
            <div className="text-6xl mb-6">🤝</div>
            <div className="text-2xl font-semibold text-gray-300 mb-4">
              {searchTerm || activeFilter !== 'all' ? 'No matching exchanges found' : 'No skill exchanges yet'}
            </div>
            <p className="text-gray-400 mb-8 max-w-md mx-auto">
              {searchTerm || activeFilter !== 'all' 
                ? 'Try adjusting your search or filter to see more results' 
                : 'Be the first to create a skill exchange and start trading skills!'}
            </p>
            {userSkills.length > 0 && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="bg-gradient from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white px-8 py-3 rounded-lg font-medium transition-all transform hover:scale-105"
              >
                Create First Exchange
              </button>
            )}
          </div>
        )}

        {/* Create Exchange Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 rounded-2xl p-6 w-full max-w-lg border border-gray-700">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-white">Create Skill Exchange</h3>
                <button 
                  onClick={() => setShowCreateModal(false)}
                  className="text-gray-400 hover:text-white text-2xl"
                >
                  ×
                </button>
              </div>
              
              <form onSubmit={handleCreateExchange}>
                <div className="space-y-5">
                  <div>
                    <label className="block text-gray-300 text-sm font-medium mb-2">Exchange Title</label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({...formData, title: e.target.value})}
                      className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                      placeholder="e.g., English lessons for web development help"
                      required
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-gray-300 text-sm font-medium mb-2">Skill You Offer</label>
                      <select
                        value={formData.skill_offered_id}
                        onChange={(e) => setFormData({...formData, skill_offered_id: e.target.value})}
                        className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                        required
                      >
                        <option value="">Select your skill</option>
                        {userSkills.map((skill) => (
                          <option key={skill.id} value={skill.skill_id}>
                            {skill.skill_name} ({skill.proficiency_level})
                          </option>
                        ))}
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-gray-300 text-sm font-medium mb-2">Skill You Want</label>
                      <select
                        value={formData.skill_wanted_id}
                        onChange={(e) => setFormData({...formData, skill_wanted_id: e.target.value})}
                        className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                        required
                      >
                        <option value="">Select desired skill</option>
                        {userSkills.map((skill) => (
                          <option key={skill.id} value={skill.skill_id}>
                            {skill.skill_name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-gray-300 text-sm font-medium mb-2">Description</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                      rows="3"
                      placeholder="Describe what you're looking for and what you can offer in detail..."
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-gray-300 text-sm font-medium mb-2">Location</label>
                      <input
                        type="text"
                        value={formData.location}
                        onChange={(e) => setFormData({...formData, location: e.target.value})}
                        className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                        placeholder="e.g., Karachi, Pakistan"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-gray-300 text-sm font-medium mb-2">Contact Info</label>
                      <input
                        type="text"
                        value={formData.contact_info}
                        onChange={(e) => setFormData({...formData, contact_info: e.target.value})}
                        className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                        placeholder="Email, phone, or social media"
                        required
                      />
                    </div>
                  </div>
                </div>
                
                <div className="flex gap-3 mt-8">
                  <button
                    type="submit"
                    className="flex-1 bg-gradient from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white py-3 rounded-xl font-medium transition-all transform hover:scale-105"
                  >
                    Create Exchange
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-3 rounded-xl font-medium transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SkillExchange;