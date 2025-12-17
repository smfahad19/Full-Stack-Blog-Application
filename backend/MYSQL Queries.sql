-- ==================== DATABASE INITIALIZATION QUERIES ====================

-- Create database
CREATE DATABASE IF NOT EXISTS blog_app;

-- Create tables
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS posts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  author_id INT,
  image_url VARCHAR(255),
  status ENUM('published', 'draft', 'scheduled', 'archived') DEFAULT 'published',
  scheduled_for TIMESTAMP NULL,
  archive_after_days INT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (author_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS scheduled_posts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  image_url VARCHAR(255),
  schedule_type ENUM('once', 'daily', 'weekly', 'monthly') DEFAULT 'once',
  scheduled_time TIME NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NULL,
  timezone VARCHAR(50) DEFAULT 'UTC',
  status ENUM('active', 'paused', 'completed') DEFAULT 'active',
  next_run_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS comments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  post_id INT,
  user_id INT,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS likes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  post_id INT,
  user_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_like (post_id, user_id)
);

CREATE TABLE IF NOT EXISTS follows (
  id INT AUTO_INCREMENT PRIMARY KEY,
  follower_id INT,
  following_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (follower_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (following_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_follow (follower_id, following_id)
);

CREATE TABLE IF NOT EXISTS user_profiles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNIQUE,
  bio TEXT,
  avatar VARCHAR(500),
  website VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS tts_settings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNIQUE,
  voice VARCHAR(50) DEFAULT 'en-US-Neural2-F',
  speed FLOAT DEFAULT 1.0,
  auto_play BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS skills (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL,
  category VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_skills (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  skill_id INT,
  proficiency_level ENUM('beginner', 'intermediate', 'expert') DEFAULT 'intermediate',
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_skill (user_id, skill_id)
);

CREATE TABLE IF NOT EXISTS skill_exchanges (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  skill_offered_id INT,
  skill_wanted_id INT,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  status ENUM('active', 'in_progress', 'completed', 'cancelled') DEFAULT 'active',
  location VARCHAR(100),
  contact_info VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (skill_offered_id) REFERENCES skills(id),
  FOREIGN KEY (skill_wanted_id) REFERENCES skills(id)
);

CREATE TABLE IF NOT EXISTS job_opportunities (
  id INT AUTO_INCREMENT PRIMARY KEY,
  post_id INT,
  company_name VARCHAR(255),
  job_title VARCHAR(255) NOT NULL,
  job_description TEXT,
  job_type ENUM('full_time', 'part_time', 'contract', 'freelance', 'internship') DEFAULT 'full_time',
  salary_range VARCHAR(100),
  location VARCHAR(100),
  contact_email VARCHAR(255),
  application_url VARCHAR(500),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS job_applications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  job_id INT,
  user_id INT,
  cover_letter TEXT,
  status ENUM('applied', 'reviewed', 'accepted', 'rejected') DEFAULT 'applied',
  applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (job_id) REFERENCES job_opportunities(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS tts_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  post_id INT,
  duration INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
);

-- Insert default skills
INSERT IGNORE INTO skills (name, category) VALUES 
  ('Web Development', 'Technology'),
  ('Mobile App Development', 'Technology'),
  ('Graphic Design', 'Design'),
  ('Digital Marketing', 'Marketing'),
  ('Content Writing', 'Writing'),
  ('Video Editing', 'Media'),
  ('Photography', 'Media'),
  ('Cooking', 'Lifestyle'),
  ('Language Teaching', 'Education'),
  ('Fitness Training', 'Health'),
  ('Electrical Work', 'Home Services'),
  ('Plumbing', 'Home Services'),
  ('Car Repair', 'Automotive'),
  ('Music Lessons', 'Arts'),
  ('Yoga Instruction', 'Health');

-- ==================== SCHEDULED POSTS QUERIES ====================

-- Find scheduled posts to publish
SELECT * FROM posts 
WHERE status = 'scheduled' 
AND scheduled_for <= ? 
AND scheduled_for IS NOT NULL;

-- Update post status to published
UPDATE posts SET status = 'published', scheduled_for = NULL WHERE id = ?;

-- Process recurring scheduled posts
SELECT * FROM scheduled_posts 
WHERE status = 'active' 
AND next_run_at <= ? 
AND (end_date IS NULL OR end_date >= CURDATE());

-- Create post from scheduled template
INSERT INTO posts (title, content, author_id, image_url, status, created_at) 
VALUES (?, ?, ?, ?, 'published', NOW());

-- Update scheduled post status to completed
UPDATE scheduled_posts SET status = 'completed', next_run_at = NULL WHERE id = ?;

-- Update next run time for scheduled posts
UPDATE scheduled_posts SET next_run_at = ? WHERE id = ?;

-- Archive old posts
SELECT id, title, created_at, archive_after_days 
FROM posts 
WHERE status = 'published' 
AND archive_after_days IS NOT NULL 
AND DATE_ADD(created_at, INTERVAL archive_after_days DAY) <= NOW();

-- Update post status to archived
UPDATE posts SET status = 'archived' WHERE id = ?;

-- ==================== AUTHENTICATION QUERIES ====================

-- Check if user exists (registration)
SELECT * FROM users WHERE email = ? OR username = ?;

-- Insert new user
INSERT INTO users (username, email, password) VALUES (?, ?, ?);

-- Create user profile
INSERT INTO user_profiles (user_id, bio, avatar, website) VALUES (?, ?, ?, ?);

-- Login - find user by email
SELECT * FROM users WHERE email = ?;

-- Get user profile
SELECT * FROM user_profiles WHERE user_id = ?;

-- Get TTS settings
SELECT * FROM tts_settings WHERE user_id = ?;

-- ==================== SKILL EXCHANGE QUERIES ====================

-- Get all skills
SELECT * FROM skills ORDER BY category, name;

-- Get user skills with skill details
SELECT us.*, s.name as skill_name, s.category 
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
WHERE us.user_id = ?;

-- Add user skill
INSERT INTO user_skills (user_id, skill_id, proficiency_level, description) 
VALUES (?, ?, ?, ?);

-- Get newly added user skill
SELECT us.*, s.name as skill_name, s.category 
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
WHERE us.id = ?;

-- Remove user skill
DELETE FROM user_skills WHERE id = ? AND user_id = ?;

-- Create skill exchange request
INSERT INTO skill_exchanges 
(user_id, skill_offered_id, skill_wanted_id, title, description, location, contact_info) 
VALUES (?, ?, ?, ?, ?, ?, ?);

-- Get skill exchange with details
SELECT se.*, 
  so.name as skill_offered_name, 
  sw.name as skill_wanted_name,
  u.username
FROM skill_exchanges se
JOIN skills so ON se.skill_offered_id = so.id
JOIN skills sw ON se.skill_wanted_id = sw.id
JOIN users u ON se.user_id = u.id
WHERE se.id = ?;

-- Get all active skill exchanges
SELECT se.*, 
  so.name as skill_offered_name, 
  sw.name as skill_wanted_name,
  u.username,
  up.avatar
FROM skill_exchanges se
JOIN skills so ON se.skill_offered_id = so.id
JOIN skills sw ON se.skill_wanted_id = sw.id
JOIN users u ON se.user_id = u.id
LEFT JOIN user_profiles up ON u.id = up.user_id
WHERE se.status = 'active'
ORDER BY se.created_at DESC;

-- Get user's skill exchanges
SELECT se.*, 
  so.name as skill_offered_name, 
  sw.name as skill_wanted_name
FROM skill_exchanges se
JOIN skills so ON se.skill_offered_id = so.id
JOIN skills sw ON se.skill_wanted_id = sw.id
WHERE se.user_id = ?
ORDER BY se.created_at DESC;

-- Update skill exchange status
UPDATE skill_exchanges SET status = ? WHERE id = ? AND user_id = ?;

-- ==================== JOB OPPORTUNITIES QUERIES ====================

-- Create job opportunity
INSERT INTO job_opportunities 
(post_id, company_name, job_title, job_description, job_type, salary_range, location, contact_email, application_url) 
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);

-- Get job opportunity with details
SELECT jo.*, p.title as post_title, u.username
FROM job_opportunities jo
JOIN posts p ON jo.post_id = p.id
JOIN users u ON p.author_id = u.id
WHERE jo.id = ?;

-- Get job opportunities for a post
SELECT jo.*, p.title as post_title, u.username
FROM job_opportunities jo
JOIN posts p ON jo.post_id = p.id
JOIN users u ON p.author_id = u.id
WHERE jo.post_id = ? AND jo.is_active = true
ORDER BY jo.created_at DESC;

-- Get all active job opportunities with search
SELECT jo.*, p.title as post_title, u.username, up.avatar
FROM job_opportunities jo
JOIN posts p ON jo.post_id = p.id
JOIN users u ON p.author_id = u.id
LEFT JOIN user_profiles up ON u.id = up.user_id
WHERE jo.is_active = true
AND (jo.job_title LIKE ? OR jo.job_description LIKE ? OR p.title LIKE ?)
AND jo.location LIKE ?
AND jo.job_type = ?
ORDER BY jo.created_at DESC;

-- Check if user already applied for job
SELECT * FROM job_applications WHERE job_id = ? AND user_id = ?;

-- Apply for job
INSERT INTO job_applications (job_id, user_id, cover_letter) 
VALUES (?, ?, ?);

-- Get user's job applications
SELECT ja.*, jo.job_title, jo.company_name, jo.location,
       p.title as post_title
FROM job_applications ja
JOIN job_opportunities jo ON ja.job_id = jo.id
JOIN posts p ON jo.post_id = p.id
WHERE ja.user_id = ?
ORDER BY ja.applied_at DESC;

-- Get job applications for employer
SELECT ja.*, jo.job_title, jo.company_name,
       u.username, u.email, up.avatar
FROM job_applications ja
JOIN job_opportunities jo ON ja.job_id = jo.id
JOIN posts p ON jo.post_id = p.id
JOIN users u ON ja.user_id = u.id
LEFT JOIN user_profiles up ON u.id = up.user_id
WHERE p.author_id = ?
ORDER BY ja.applied_at DESC;

-- Verify application ownership
SELECT ja.*, p.author_id
FROM job_applications ja
JOIN job_opportunities jo ON ja.job_id = jo.id
JOIN posts p ON jo.post_id = p.id
WHERE ja.id = ?;

-- Update job application status
UPDATE job_applications SET status = ? WHERE id = ?;

-- ==================== USER QUERIES ====================

-- Get all users with profiles
SELECT u.id, u.username, u.email, u.created_at, 
       up.bio, up.avatar, up.website
FROM users u
LEFT JOIN user_profiles up ON u.id = up.user_id
ORDER BY u.username;

-- Get specific user with profile
SELECT u.id, u.username, u.email, u.created_at, 
       up.bio, up.avatar, up.website
FROM users u
LEFT JOIN user_profiles up ON u.id = up.user_id
WHERE u.id = ?;

-- Check if username is taken
SELECT * FROM users WHERE username = ? AND id != ?;

-- Update user username
UPDATE users SET username = ? WHERE id = ?;

-- Update user profile
UPDATE user_profiles SET bio = ?, website = ?, avatar = ? WHERE user_id = ?;

-- Create user profile if not exists
INSERT INTO user_profiles (user_id, bio, website, avatar) VALUES (?, ?, ?, ?);

-- Get updated user data
SELECT u.id, u.username, u.email, u.created_at, 
       up.bio, up.avatar, up.website
FROM users u
LEFT JOIN user_profiles up ON u.id = up.user_id
WHERE u.id = ?;

-- ==================== POST QUERIES ====================

-- Get user's drafts
SELECT p.*, u.username,
       COUNT(DISTINCT l.id) as like_count,
       COUNT(DISTINCT c.id) as comment_count
FROM posts p 
LEFT JOIN users u ON p.author_id = u.id 
LEFT JOIN likes l ON p.id = l.post_id
LEFT JOIN comments c ON p.id = c.post_id
WHERE p.author_id = ? AND p.status = 'draft'
GROUP BY p.id
ORDER BY p.updated_at DESC;

-- Get user's scheduled posts
SELECT p.*, u.username,
       COUNT(DISTINCT l.id) as like_count,
       COUNT(DISTINCT c.id) as comment_count
FROM posts p 
LEFT JOIN users u ON p.author_id = u.id 
LEFT JOIN likes l ON p.id = l.post_id
LEFT JOIN comments c ON p.id = c.post_id
WHERE p.author_id = ? AND p.status = 'scheduled'
GROUP BY p.id
ORDER BY p.scheduled_for ASC;

-- Get user's archived posts
SELECT p.*, u.username,
       COUNT(DISTINCT l.id) as like_count,
       COUNT(DISTINCT c.id) as comment_count
FROM posts p 
LEFT JOIN users u ON p.author_id = u.id 
LEFT JOIN likes l ON p.id = l.post_id
LEFT JOIN comments c ON p.id = c.post_id
WHERE p.author_id = ? AND p.status = 'archived'
GROUP BY p.id
ORDER BY p.updated_at DESC;

-- Get user posts by status
SELECT p.*, u.username,
       COUNT(DISTINCT l.id) as like_count,
       COUNT(DISTINCT c.id) as comment_count
FROM posts p 
LEFT JOIN users u ON p.author_id = u.id 
LEFT JOIN likes l ON p.id = l.post_id
LEFT JOIN comments c ON p.id = c.post_id
WHERE p.author_id = ?
AND p.status = ?
GROUP BY p.id ORDER BY p.updated_at DESC;

-- Check if post exists and is draft
SELECT * FROM posts WHERE id = ? AND author_id = ? AND status = "draft";

-- Publish draft
UPDATE posts SET status = "published", updated_at = CURRENT_TIMESTAMP WHERE id = ?;

-- Get post with author info
SELECT p.*, u.username 
FROM posts p 
LEFT JOIN users u ON p.author_id = u.id 
WHERE p.id = ?;

-- Get all posts with like/comment counts
SELECT p.*, u.username, 
       COUNT(DISTINCT l.id) as like_count,
       COUNT(DISTINCT c.id) as comment_count,
       EXISTS(SELECT 1 FROM likes WHERE post_id = p.id AND user_id = ?) as is_liked
FROM posts p 
LEFT JOIN users u ON p.author_id = u.id 
LEFT JOIN likes l ON p.id = l.post_id
LEFT JOIN comments c ON p.id = c.post_id
WHERE p.status = 'published'
AND (p.title LIKE ? OR p.content LIKE ?)
AND p.author_id = ?
GROUP BY p.id ORDER BY p.created_at DESC;

-- Get single post with like/comment counts
SELECT p.*, u.username,
       COUNT(DISTINCT l.id) as like_count,
       COUNT(DISTINCT c.id) as comment_count,
       EXISTS(SELECT 1 FROM likes WHERE post_id = p.id AND user_id = ?) as is_liked
FROM posts p 
LEFT JOIN users u ON p.author_id = u.id 
LEFT JOIN likes l ON p.id = l.post_id
LEFT JOIN comments c ON p.id = c.post_id
WHERE p.id = ? AND (p.status = 'published' OR p.author_id = ?)
GROUP BY p.id;

-- Create post with scheduling
INSERT INTO posts (title, content, author_id, image_url, status, scheduled_for, archive_after_days) 
VALUES (?, ?, ?, ?, ?, ?, ?);

-- Update post
UPDATE posts SET title = ?, content = ?, image_url = ?, status = ?, 
scheduled_for = ?, archive_after_days = ?, updated_at = CURRENT_TIMESTAMP 
WHERE id = ?;

-- Delete post
DELETE FROM posts WHERE id = ?;

-- ==================== SCHEDULED POSTS MANAGEMENT ====================

-- Create recurring scheduled post
INSERT INTO scheduled_posts 
(user_id, title, content, image_url, schedule_type, scheduled_time, start_date, end_date, timezone, next_run_at) 
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);

-- Get user's scheduled posts
SELECT * FROM scheduled_posts WHERE user_id = ? ORDER BY created_at DESC;

-- Get single scheduled posts
SELECT * FROM posts WHERE author_id = ? AND status = 'scheduled' ORDER BY scheduled_for DESC;

-- Check scheduled post ownership
SELECT * FROM scheduled_posts WHERE id = ? AND user_id = ?;

-- Update scheduled post
UPDATE scheduled_posts SET 
title = ?, content = ?, image_url = ?, schedule_type = ?, 
scheduled_time = ?, start_date = ?, end_date = ?, timezone = ?, status = ?
WHERE id = ?;

-- Delete scheduled post
DELETE FROM scheduled_posts WHERE id = ?;

-- Post analytics
SELECT 
  status,
  COUNT(*) as count,
  AVG(like_count) as avg_likes,
  AVG(comment_count) as avg_comments
FROM posts 
WHERE author_id = ?
GROUP BY status;

-- Scheduled posts analytics
SELECT 
  schedule_type,
  COUNT(*) as count,
  status
FROM scheduled_posts 
WHERE user_id = ?
GROUP BY schedule_type, status;

-- ==================== LIKE/FOLLOW QUERIES ====================

-- Check if user liked post
SELECT * FROM likes WHERE post_id = ? AND user_id = ?;

-- Like post
INSERT INTO likes (post_id, user_id) VALUES (?, ?);

-- Unlike post
DELETE FROM likes WHERE post_id = ? AND user_id = ?;

-- Check if following
SELECT * FROM follows WHERE follower_id = ? AND following_id = ?;

-- Follow user
INSERT INTO follows (follower_id, following_id) VALUES (?, ?);

-- Unfollow user
DELETE FROM follows WHERE follower_id = ? AND following_id = ?;

-- Get following list
SELECT u.id, u.username, u.email
FROM follows f
JOIN users u ON f.following_id = u.id
WHERE f.follower_id = ?;

-- Get followers list
SELECT u.id, u.username, u.email
FROM follows f
JOIN users u ON f.follower_id = u.id
WHERE f.following_id = ?;

-- ==================== FEED QUERIES ====================

-- Get user feed
SELECT p.*, u.username,
       COUNT(DISTINCT l.id) as like_count,
       COUNT(DISTINCT c.id) as comment_count,
       EXISTS(SELECT 1 FROM likes WHERE post_id = p.id AND user_id = ?) as is_liked
FROM posts p
JOIN users u ON p.author_id = u.id
LEFT JOIN likes l ON p.id = l.post_id
LEFT JOIN comments c ON p.id = c.post_id
WHERE p.author_id IN (
  SELECT following_id FROM follows WHERE follower_id = ?
) OR p.author_id = ?
AND p.status = 'published'
GROUP BY p.id
ORDER BY p.created_at DESC;

-- ==================== COMMENT QUERIES ====================

-- Get post comments
SELECT c.*, u.username
FROM comments c
JOIN users u ON c.user_id = u.id
WHERE c.post_id = ?
ORDER BY c.created_at ASC;

-- Create comment
INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?);

-- Get newly created comment
SELECT c.*, u.username
FROM comments c
JOIN users u ON c.user_id = u.id
WHERE c.id = ?;

-- ==================== SEARCH QUERIES ====================

-- Search users
SELECT u.id, u.username, u.email, up.avatar
FROM users u
LEFT JOIN user_profiles up ON u.id = up.user_id
WHERE u.username LIKE ? OR u.email LIKE ?
LIMIT 10;

-- Search posts
SELECT p.id, p.title, p.content, u.username
FROM posts p
JOIN users u ON p.author_id = u.id
WHERE p.title LIKE ? OR p.content LIKE ?
AND p.status = 'published'
LIMIT 10;

-- ==================== TTS QUERIES ====================

-- Get post for TTS
SELECT title, content FROM posts WHERE id = ?;

-- Check TTS settings existence
SELECT * FROM tts_settings WHERE user_id = ?;

-- Update TTS settings
UPDATE tts_settings SET voice = ?, speed = ?, auto_play = ? WHERE user_id = ?;

-- Insert TTS settings
INSERT INTO tts_settings (user_id, voice, speed, auto_play) VALUES (?, ?, ?, ?);

-- Save TTS history
INSERT INTO tts_history (user_id, post_id, duration) VALUES (?, ?, ?);

-- Get TTS history
SELECT th.*, p.title, p.content
FROM tts_history th
JOIN posts p ON th.post_id = p.id
WHERE th.user_id = ?
ORDER BY th.created_at DESC
LIMIT 20;

-- ==================== MISC QUERIES ====================

-- Test database connection
SELECT 1 as test;

-- Get current user data
SELECT u.id, u.username, u.email, u.created_at, 
       up.bio, up.avatar, up.website
FROM users u
LEFT JOIN user_profiles up ON u.id = up.user_id
WHERE u.id = ?;