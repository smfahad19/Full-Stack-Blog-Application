import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import BlogPost from './pages/BlogPost';
import CreatePost from './pages/CreatePost';
import Profile from './pages/Profile';
import Feed from './pages/Feed';
import Search from './pages/Search';
import EditPost from './pages/EditPost';
import EditProfile from './pages/EditProfile';
import Drafts from './pages/Drafts';
import MyPosts from './pages/MyPosts';
import Followers from './pages/Followers';
import Following from './pages/Following';
import Skills from './pages/Skills';
import SkillExchange from './pages/SkillExchange';
import Jobs from './pages/Jobs';
import JobApplications from './pages/JobApplications';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-black">
          <Navbar />
          <main>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/feed" element={<Feed />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/post/:id" element={<BlogPost />} />
              <Route path="/create" element={<CreatePost />} />
              <Route path="/edit-post/:id" element={<EditPost />} />
              <Route path="/edit-profile" element={<EditProfile />} />
              <Route path="/profile/:id" element={<Profile />} />
              <Route path="/search" element={<Search />} />
              <Route path='/drafts' element={<Drafts />} />
              <Route path='/my-posts' element={<MyPosts />} />
              <Route path='/profile/:id/followers' element={<Followers/>} />
              <Route path='/profile/:id/following' element={<Following/>} />
              <Route path='/skills' element={<Skills />} />
              <Route path='skill-exchange' element={<SkillExchange />} />
              <Route path='jobs' element={<Jobs />} />
              <Route path='/my-applications' element={< JobApplications/>} />
            </Routes>
          </main>
          <Toaster 
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#000000',
                color: '#ffffff',
                border: '1px solid #374151',
                borderRadius: '12px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
              },
              success: {
                iconTheme: {
                  primary: '#10B981',
                  secondary: '#000000',
                },
              },
              error: {
                iconTheme: {
                  primary: '#EF4444',
                  secondary: '#000000',
                },
              },
            }}
          />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;