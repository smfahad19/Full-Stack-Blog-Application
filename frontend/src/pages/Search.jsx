import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { searchAPI } from '../services/api';
import { Search as SearchIcon, User, FileText, Users, MessageCircle } from 'lucide-react';

const SearchPage = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  
  const [results, setResults] = useState({ users: [], posts: [] });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (query.trim()) {
      performSearch();
    }
  }, [query]);

  const performSearch = async () => {
    setLoading(true);
    try {
      const response = await searchAPI.search(query);
      setResults(response.data);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!query.trim()) {
    return (
      <div className="max-w-4xl mx-auto py-12 px-4 text-center">
        <SearchIcon className="w-16 h-16 text-gray-600 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-white mb-4">Search BlogApp</h2>
        <p className="text-gray-400">Enter a search term to find users and posts</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-6 px-4">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white mb-2">
          Search Results for "{query}"
        </h1>
        <p className="text-gray-400">
          Found {results.users.length + results.posts.length} results
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center items-center min-h-48">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Users Results */}
          {results.users.length > 0 && (
            <div className="bg-black border border-gray-800 rounded-xl p-6">
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center">
                <Users className="w-5 h-5 mr-2" />
                Users ({results.users.length})
              </h2>
              <div className="grid gap-3">
                {results.users.map((user) => (
                  <Link
                    key={user.id}
                    to={`/profile/${user.id}`}
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-800 border border-transparent hover:border-gray-700 transition-all"
                  >
                    <div className="w-12 h-12 bg-gray-800 rounded-full flex items-center justify-center border border-gray-700">
                      <span className="text-sm font-semibold text-white">
                        {user.username.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">{user.username}</h3>
                      <p className="text-sm text-gray-400">{user.email}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Posts Results */}
          {results.posts.length > 0 && (
            <div className="bg-black border border-gray-800 rounded-xl p-6">
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center">
                <FileText className="w-5 h-5 mr-2" />
                Posts ({results.posts.length})
              </h2>
              <div className="space-y-4">
                {results.posts.map((post) => (
                  <Link
                    key={post.id}
                    to={`/post/${post.id}`}
                    className="block p-4 rounded-lg border border-gray-800 hover:border-gray-600 hover:bg-gray-800 transition-all group"
                  >
                    <h3 className="font-semibold text-white mb-2 group-hover:text-gray-300 transition-colors">
                      {post.title}
                    </h3>
                    <p className="text-gray-400 text-sm mb-3 line-clamp-2">
                      {post.content}
                    </p>
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <div className="flex items-center space-x-2">
                        <User className="w-3 h-3" />
                        <span>By {post.username}</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="flex items-center space-x-1">
                          <MessageCircle className="w-3 h-3" />
                          <span>{post.comment_count} comments</span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* No Results */}
          {results.users.length === 0 && results.posts.length === 0 && (
            <div className="text-center py-12 bg-black border border-gray-800 rounded-xl">
              <SearchIcon className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">No results found</h3>
              <p className="text-gray-400">Try different search terms</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchPage;