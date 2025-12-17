import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { skillsAPI } from '../services/api';  // ✅ Correct import

const Skills = () => {
  const { user } = useAuth();
  const [skills, setSkills] = useState([]);
  const [userSkills, setUserSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState('');
  const [proficiency, setProficiency] = useState('intermediate');

  useEffect(() => {
    fetchSkills();
    fetchUserSkills();
  }, []);

  const fetchSkills = async () => {
    try {
      const response = await skillsAPI.getSkills();
      setSkills(response.data);
    } catch (error) {
      console.error('Error fetching skills:', error);
    }
  };

  const fetchUserSkills = async () => {
    try {
      const response = await skillsAPI.getUserSkills();
      setUserSkills(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching user skills:', error);
      setLoading(false);
    }
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();
    try {
      await skillsAPI.addUserSkill({
        skill_id: selectedSkill,
        proficiency_level: proficiency
      });
      setShowAddModal(false);
      fetchUserSkills();
      setSelectedSkill('');
      setProficiency('intermediate');
    } catch (error) {
      console.error('Error adding skill:', error);
    }
  };

  const handleRemoveSkill = async (skillId) => {
    try {
      await skillsAPI.removeUserSkill(skillId);
      fetchUserSkills();
    } catch (error) {
      console.error('Error removing skill:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white pt-20">
        <div className="container mx-auto px-4">
          <div className="animate-pulse">Loading skills...</div>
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
            <h1 className="text-3xl font-bold text-white">Skills & Expertise</h1>
            <p className="text-gray-400 mt-2">Manage your skills and find people to exchange with</p>
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
            >
              Add Skill
            </button>
            <Link
              to="/skill-exchange"
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
            >
              Skill Exchange
            </Link>
          </div>
        </div>

        {/* User Skills */}
        <div className="bg-gray-900 rounded-xl p-6 mb-8">
          <h2 className="text-xl font-semibold text-white mb-4">Your Skills</h2>
          {userSkills.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-400 mb-4">You haven't added any skills yet</p>
              <button
                onClick={() => setShowAddModal(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
              >
                Add Your First Skill
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {userSkills.map((userSkill) => (
                <div key={userSkill.id} className="bg-gray-800 rounded-lg p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-white">{userSkill.skill_name}</h3>
                      <p className="text-gray-400 text-sm capitalize">{userSkill.proficiency_level}</p>
                      {userSkill.description && (
                        <p className="text-gray-500 text-sm mt-2">{userSkill.description}</p>
                      )}
                    </div>
                    <button
                      onClick={() => handleRemoveSkill(userSkill.id)}
                      className="text-red-400 hover:text-red-300 text-sm"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Available Skills */}
        <div className="bg-gray-900 rounded-xl p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Available Skills</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {skills.map((skill) => (
              <div key={skill.id} className="bg-gray-800 rounded-lg p-3 text-center">
                <span className="text-white text-sm">{skill.name}</span>
                <span className="text-gray-500 text-xs block mt-1">{skill.category}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Add Skill Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-gray-900 rounded-xl p-6 w-full max-w-md">
              <h3 className="text-xl font-semibold text-white mb-4">Add New Skill</h3>
              <form onSubmit={handleAddSkill}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-gray-400 text-sm mb-2">Select Skill</label>
                    <select
                      value={selectedSkill}
                      onChange={(e) => setSelectedSkill(e.target.value)}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                      required
                    >
                      <option value="">Choose a skill</option>
                      {skills.map((skill) => (
                        <option key={skill.id} value={skill.id}>
                          {skill.name} ({skill.category})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-gray-400 text-sm mb-2">Proficiency Level</label>
                    <select
                      value={proficiency}
                      onChange={(e) => setProficiency(e.target.value)}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="expert">Expert</option>
                    </select>
                  </div>
                </div>
                <div className="flex gap-3 mt-6">
                  <button
                    type="submit"
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-medium transition-colors"
                  >
                    Add Skill
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-2 rounded-lg font-medium transition-colors"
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

export default Skills;