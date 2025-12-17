import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
});

// ✅ Add token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ✅ Add current user ID to /posts GET requests
API.interceptors.request.use((config) => {
  const user = localStorage.getItem('user');
  if (user) {
    const userData = JSON.parse(user);
    if (config.url.includes('/posts') && config.method === 'get') {
      config.params = {
        ...config.params,
        current_user_id: userData.id,
      };
    }
  }
  return config;
});

// ✅ AUTH API
export const authAPI = {
  register: (userData) => API.post('/register', userData),
  login: (credentials) => API.post('/login', credentials),
};

// ✅ POSTS API
export const postsAPI = {
  getAll: (params) => API.get('/posts', { params }),
  getById: (id) => API.get(`/posts/${id}`),
  create: (postData) => API.post('/posts', postData),
  update: (id, postData) => API.put(`/posts/${id}`, postData),
  delete: (id) => API.delete(`/posts/${id}`),
  like: (id) => API.post(`/posts/${id}/like`),
  
  // ✅ DRAFT MANAGEMENT APIs
  getDrafts: () => API.get('/drafts'),
  getScheduled: () => API.get('/scheduled'),
  getArchived: () => API.get('/archived'),
  getMyPosts: (status = 'all') => API.get(`/my-posts?status=${status}`),
  publishDraft: (id) => API.post(`/posts/${id}/publish`),
};

// ✅ PROFILE API
export const profileAPI = {
  update: (profileData) => API.put('/profile', profileData),
};

// ✅ USERS API
export const usersAPI = {
  getAll: () => API.get('/users'),
  getById: (id) => API.get(`/users/${id}`),
  follow: (id) => API.post(`/users/${id}/follow`),
  getFollowing: (id) => API.get(`/users/${id}/following`),
  getFollowers: (id) => API.get(`/users/${id}/followers`),
};

// ✅ FEED API
export const feedAPI = {
  getFeed: () => API.get('/feed'),
};

// ✅ COMMENTS API
export const commentsAPI = {
  getByPost: (postId) => API.get(`/posts/${postId}/comments`),
  create: (commentData) => API.post('/comments', commentData),
};

// ✅ SEARCH API
export const searchAPI = {
  search: (query) => API.get('/search', { params: { q: query } }),
};

// ✅ SKILLS & EXCHANGE API
export const skillsAPI = {
  // Skills Management
  getSkills: () => API.get('/skills'),
  getUserSkills: () => API.get('/user-skills'),
  addUserSkill: (skillData) => API.post('/user-skills', skillData),
  removeUserSkill: (id) => API.delete(`/user-skills/${id}`),
  
  // Skill Exchanges
  getSkillExchanges: () => API.get('/skill-exchanges'),
  createSkillExchange: (exchangeData) => API.post('/skill-exchanges', exchangeData),
  getMySkillExchanges: () => API.get('/my-skill-exchanges'),
  updateSkillExchange: (id, updateData) => API.put(`/skill-exchanges/${id}`, updateData),
};

// ✅ JOB OPPORTUNITIES API
export const jobsAPI = {
  // Job Opportunities
  getJobOpportunities: (filters = {}) => API.get('/job-opportunities', { params: filters }),
  createJobOpportunity: (jobData) => API.post('/job-opportunities', jobData),
  getJobOpportunitiesByPost: (postId) => API.get(`/posts/${postId}/jobs`),
  
  // Job Applications
  applyForJob: (applicationData) => API.post('/job-applications', applicationData),
  getMyJobApplications: () => API.get('/my-job-applications'),
  getEmployerJobApplications: () => API.get('/employer/job-applications'),
  updateJobApplicationStatus: (id, statusData) => API.put(`/job-applications/${id}`, statusData),
};

// ✅ ME API (Get current user data)
export const meAPI = {
  getMe: () => API.get('/me'),
};

export default API;