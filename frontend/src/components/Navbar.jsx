import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Search, Home, PlusCircle, User, LogOut, Menu, X, Briefcase, Users, GitBranch } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMobileMenuOpen(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setIsMobileMenuOpen(false);
    }
  };

  // ✅ NAVIGATION LINKS WITH NEW FEATURES
  const navLinks = [
    { to: "/", icon: Home, label: "Home" },
    { to: "/feed", icon: null, label: "Feed" },
    // ✅ NEW FEATURES ADDED HERE
    { to: "/skills", icon: Users, label: "Skills" },
    { to: "/skill-exchange", icon: GitBranch, label: "Skill Exchange" },
    { to: "/jobs", icon: Briefcase, label: "Jobs" },
  ];

  return (
    <nav className="bg-black border-b border-gray-800 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center py-4">
          <Link 
            to="/" 
            className="flex items-center space-x-2"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <span className="text-2xl font-bold text-white">BlogApp</span>
          </Link>

          <div className="hidden md:flex flex-1 max-w-xl mx-8">
            <form onSubmit={handleSearch} className="relative w-full">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search posts and users..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 border border-gray-700 rounded-full focus:outline-none focus:ring-2 focus:ring-white focus:border-white bg-gray-900 text-white placeholder-gray-400 transition-colors hover:bg-gray-800 hover:border-gray-600"
                />
              </div>
            </form>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-4">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="text-gray-300 hover:text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition-all duration-200 font-medium flex items-center space-x-2"
              >
                {link.icon && <link.icon className="w-4 h-4" />}
                <span>{link.label}</span>
              </Link>
            ))}

            {user ? (
              <>
                <Link 
                  to="/create" 
                  className="bg-white text-black px-6 py-2.5 rounded-full hover:bg-gray-100 transition-all duration-200 font-medium flex items-center space-x-2"
                >
                  <PlusCircle className="w-5 h-5" />
                  <span>Create</span>
                </Link>
                
                <div className="flex items-center space-x-4 pl-4 border-l border-gray-700">
                  {/* My Applications Link - Only for logged in users */}
                  <Link 
                    to="/my-applications" 
                    className="text-gray-300 hover:text-white px-3 py-2 rounded-lg hover:bg-gray-800 transition-all duration-200 font-medium flex items-center space-x-2"
                    title="My Job Applications"
                  >
                    <Briefcase className="w-4 h-4" />
                    <span className="hidden xl:inline">Applications</span>
                  </Link>
                  
                  <Link 
                    to={`/profile/${user.id}`} 
                    className="flex items-center space-x-3 text-gray-300 hover:text-white transition-all duration-200 group"
                  >
                    <div className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center border border-gray-700 overflow-hidden">
                      {user.avatar ? (
                        <>
                          <img 
                            src={user.avatar} 
                            alt={user.username}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.style.display = 'none';
                              e.target.nextSibling.style.display = 'flex';
                            }}
                          />
                          <div className="w-full h-full bg-gray-800 rounded-full flex items-center justify-center">
                            <User className="w-4 h-4 text-white" />
                          </div>
                        </>
                      ) : (
                        <User className="w-4 h-4 text-white" />
                      )}
                    </div>
                    <div className="flex flex-col">
                      <span className="font-semibold text-white">{user.username}</span>
                      <span className="text-xs text-gray-400">View Profile</span>
                    </div>
                  </Link>
                  
                  <button
                    onClick={handleLogout}
                    className="text-gray-400 hover:text-red-400 hover:bg-gray-800 p-2 rounded-full transition-all duration-200 border border-gray-700 hover:border-red-400"
                    title="Logout"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-4">
                <Link 
                  to="/login" 
                  className="text-gray-300 hover:text-white px-4 py-2.5 rounded-full hover:bg-gray-800 transition-all duration-200 font-medium border border-gray-700"
                >
                  Sign In
                </Link>
                <Link 
                  to="/register" 
                  className="bg-white text-black px-6 py-2.5 rounded-full hover:bg-gray-100 transition-all duration-200 font-medium"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          <div className="flex lg:hidden items-center space-x-2">
            <button 
              className="p-2 text-gray-300 hover:text-white lg:hidden"
              onClick={() => {/* Add mobile search functionality */}}
            >
              <Search className="w-5 h-5" />
            </button>

            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 text-gray-300 hover:text-white transition-colors border border-gray-700 rounded-lg hover:bg-gray-800"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="md:hidden pb-3">
          <form onSubmit={handleSearch} className="relative">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search posts and users..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-700 rounded-full focus:outline-none focus:ring-2 focus:ring-white focus:border-white bg-gray-900 text-white placeholder-gray-400"
              />
            </div>
          </form>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden absolute top-full left-0 right-0 bg-black border-t border-gray-800 shadow-2xl">
            <div className="container mx-auto px-4 py-4">
              <div className="flex flex-col space-y-2">
                {navLinks.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-gray-300 hover:text-white hover:bg-gray-800 py-3 px-4 rounded-lg transition-all duration-200 font-medium border border-gray-800 hover:border-gray-700 flex items-center space-x-3"
                  >
                    {link.icon && <link.icon className="w-4 h-4" />}
                    <span>{link.label}</span>
                  </Link>
                ))}
                
                {user ? (
                  <>
                    {/* My Applications Mobile Link */}
                    <Link
                      to="/my-applications"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="text-gray-300 hover:text-white hover:bg-gray-800 py-3 px-4 rounded-lg transition-all duration-200 font-medium border border-gray-800 hover:border-gray-700 flex items-center space-x-3"
                    >
                      <Briefcase className="w-4 h-4" />
                      <span>My Applications</span>
                    </Link>

                    <Link
                      to="/create"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="bg-white text-black py-3 px-4 rounded-lg text-center font-medium mt-2 flex items-center justify-center space-x-2 hover:bg-gray-100"
                    >
                      <PlusCircle className="w-5 h-5" />
                      <span>Create Post</span>
                    </Link>
                    
                    <Link
                      to={`/profile/${user.id}`}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center space-x-3 text-gray-300 hover:text-white hover:bg-gray-800 py-3 px-4 rounded-lg transition-all duration-200 font-medium border border-gray-800 hover:border-gray-700 mt-4"
                    >
                      <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center border border-gray-700 overflow-hidden">
                        {user.avatar ? (
                          <>
                            <img 
                              src={user.avatar} 
                              alt={user.username}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.target.style.display = 'none';
                                e.target.nextSibling.style.display = 'flex';
                              }}
                            />
                            <div className="w-full h-full bg-gray-800 rounded-full flex items-center justify-center">
                              <User className="w-5 h-5 text-white" />
                            </div>
                          </>
                        ) : (
                          <User className="w-5 h-5 text-white" />
                        )}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-medium text-white">{user.username}</span>
                        <span className="text-sm text-gray-400">View Profile</span>
                      </div>
                    </Link>
                    
                    <button
                      onClick={handleLogout}
                      className="text-red-400 hover:bg-gray-800 hover:text-red-300 py-3 px-4 rounded-lg transition-all duration-200 font-medium text-left border border-gray-800 hover:border-red-400 mt-2 flex items-center space-x-3"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Logout</span>
                    </button>
                  </>
                ) : (
                  <div className="flex flex-col space-y-3 pt-4 border-t border-gray-800 mt-2">
                    <Link
                      to="/login"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="text-gray-300 hover:text-white hover:bg-gray-800 py-3 px-4 rounded-lg text-center transition-all duration-200 font-medium border border-gray-800 hover:border-gray-700"
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="bg-white text-black py-3 px-4 rounded-lg text-center font-medium hover:bg-gray-100"
                    >
                      Get Started
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;