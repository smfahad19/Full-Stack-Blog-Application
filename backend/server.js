import express from "express";
import mysql from "mysql2";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// MySQL Connection
const pool = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "fahad497",
  database: "blog_app",
  waitForConnections: true,
  connectionLimit: 10,
});

// Create database and tables if not exists
async function initializeDatabase() {
  let connection;
  try {
    connection = await mysql.createConnection({
      host: "localhost",
      user: "root",
      password: "fahad497",
    });

    await connection.promise().query("CREATE DATABASE IF NOT EXISTS blog_app");
    await connection.end();

    connection = await mysql.createConnection({
      host: "localhost",
      user: "root",
      password: "fahad497",
      database: "blog_app",
    });

    // Users table
    await connection.promise().query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Posts table with scheduling columns
    await connection.promise().query(`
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
      )
    `);

    // Scheduled posts table for recurring posts
    await connection.promise().query(`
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
      )
    `);

    // Comments table
    await connection.promise().query(`
      CREATE TABLE IF NOT EXISTS comments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        post_id INT,
        user_id INT,
        content TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    // Likes table
    await connection.promise().query(`
      CREATE TABLE IF NOT EXISTS likes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        post_id INT,
        user_id INT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        UNIQUE KEY unique_like (post_id, user_id)
      )
    `);

    // Follows table
    await connection.promise().query(`
      CREATE TABLE IF NOT EXISTS follows (
        id INT AUTO_INCREMENT PRIMARY KEY,
        follower_id INT,
        following_id INT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (follower_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (following_id) REFERENCES users(id) ON DELETE CASCADE,
        UNIQUE KEY unique_follow (follower_id, following_id)
      )
    `);

    // User profiles table
    await connection.promise().query(`
      CREATE TABLE IF NOT EXISTS user_profiles (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT UNIQUE,
        bio TEXT,
        avatar VARCHAR(500),
        website VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    // TTS Settings table
    await connection.promise().query(`
      CREATE TABLE IF NOT EXISTS tts_settings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT UNIQUE,
        voice VARCHAR(50) DEFAULT 'en-US-Neural2-F',
        speed FLOAT DEFAULT 1.0,
        auto_play BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    // ========== NEW TABLES FOR SKILL EXCHANGE & JOB SYSTEM ==========

    // Skills table
    await connection.promise().query(`
      CREATE TABLE IF NOT EXISTS skills (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) UNIQUE NOT NULL,
        category VARCHAR(100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // User skills table
    await connection.promise().query(`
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
      )
    `);

    // Skill exchange requests table
    await connection.promise().query(`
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
      )
    `);

    // Job opportunities table
    await connection.promise().query(`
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
      )
    `);

    // Job applications table
    await connection.promise().query(`
      CREATE TABLE IF NOT EXISTS job_applications (
        id INT AUTO_INCREMENT PRIMARY KEY,
        job_id INT,
        user_id INT,
        cover_letter TEXT,
        status ENUM('applied', 'reviewed', 'accepted', 'rejected') DEFAULT 'applied',
        applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (job_id) REFERENCES job_opportunities(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    // Insert default skills
    const defaultSkills = [
      ['Web Development', 'Technology'],
      ['Mobile App Development', 'Technology'],
      ['Graphic Design', 'Design'],
      ['Digital Marketing', 'Marketing'],
      ['Content Writing', 'Writing'],
      ['Video Editing', 'Media'],
      ['Photography', 'Media'],
      ['Cooking', 'Lifestyle'],
      ['Language Teaching', 'Education'],
      ['Fitness Training', 'Health'],
      ['Electrical Work', 'Home Services'],
      ['Plumbing', 'Home Services'],
      ['Car Repair', 'Automotive'],
      ['Music Lessons', 'Arts'],
      ['Yoga Instruction', 'Health']
    ];

    for (const [name, category] of defaultSkills) {
      await connection.promise().query(
        'INSERT IGNORE INTO skills (name, category) VALUES (?, ?)',
        [name, category]
      );
    }

    console.log("✅ Database initialized successfully with new features");
  } catch (error) {
    console.error("❌ Database initialization error:", error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

initializeDatabase();

// ==================== SCHEDULED POSTS FUNCTIONS ====================

// Function to publish scheduled posts
async function publishScheduledPosts() {
  try {
    const now = new Date();
    
    // Find posts that are scheduled and their time has come
    const [postsToPublish] = await pool.promise().query(
      `SELECT * FROM posts 
       WHERE status = 'scheduled' 
       AND scheduled_for <= ? 
       AND scheduled_for IS NOT NULL`,
      [now]
    );

    for (const post of postsToPublish) {
      // Update post status to published
      await pool.promise().query(
        `UPDATE posts SET status = 'published', scheduled_for = NULL WHERE id = ?`,
        [post.id]
      );
      
      console.log(`✅ Published scheduled post: ${post.title}`);
    }

    // Process recurring scheduled posts
    const [recurringPosts] = await pool.promise().query(
      `SELECT * FROM scheduled_posts 
       WHERE status = 'active' 
       AND next_run_at <= ? 
       AND (end_date IS NULL OR end_date >= CURDATE())`,
      [now]
    );

    for (const scheduledPost of recurringPosts) {
      await createPostFromScheduled(scheduledPost);
      await updateNextRunTime(scheduledPost);
    }

  } catch (error) {
    console.error('❌ Error in publishScheduledPosts:', error.message);
  }
}

// Function to archive old posts
async function archiveOldPosts() {
  try {
    // Archive posts that are older than their archive_after_days setting
    const [postsToArchive] = await pool.promise().query(
      `SELECT id, title, created_at, archive_after_days 
       FROM posts 
       WHERE status = 'published' 
       AND archive_after_days IS NOT NULL 
       AND DATE_ADD(created_at, INTERVAL archive_after_days DAY) <= NOW()`
    );

    for (const post of postsToArchive) {
      await pool.promise().query(
        `UPDATE posts SET status = 'archived' WHERE id = ?`,
        [post.id]
      );
      console.log(`📁 Archived post: ${post.title}`);
    }
  } catch (error) {
    console.error('❌ Error in archiveOldPosts:', error.message);
  }
}

// Helper function to create post from scheduled template
async function createPostFromScheduled(scheduledPost) {
  try {
    const [result] = await pool.promise().query(
      `INSERT INTO posts (title, content, author_id, image_url, status, created_at) 
       VALUES (?, ?, ?, ?, 'published', NOW())`,
      [
        scheduledPost.title,
        scheduledPost.content,
        scheduledPost.user_id,
        scheduledPost.image_url
      ]
    );
    
    console.log(`📝 Created post from scheduled template: ${scheduledPost.title}`);
    return result.insertId;
  } catch (error) {
    console.error('❌ Error creating post from scheduled:', error);
  }
}

// Helper function to update next run time for recurring posts
async function updateNextRunTime(scheduledPost) {
  try {
    let nextRun = new Date();
    
    switch (scheduledPost.schedule_type) {
      case 'daily':
        nextRun.setDate(nextRun.getDate() + 1);
        break;
      case 'weekly':
        nextRun.setDate(nextRun.getDate() + 7);
        break;
      case 'monthly':
        nextRun.setMonth(nextRun.getMonth() + 1);
        break;
      default:
        // For 'once', mark as completed
        await pool.promise().query(
          `UPDATE scheduled_posts SET status = 'completed', next_run_at = NULL WHERE id = ?`,
          [scheduledPost.id]
        );
        return;
    }
    
    // Combine date with scheduled time
    const scheduledTime = new Date(`1970-01-01T${scheduledPost.scheduled_time}`);
    nextRun.setHours(scheduledTime.getHours());
    nextRun.setMinutes(scheduledTime.getMinutes());
    nextRun.setSeconds(0);
    
    await pool.promise().query(
      `UPDATE scheduled_posts SET next_run_at = ? WHERE id = ?`,
      [nextRun, scheduledPost.id]
    );
    
  } catch (error) {
    console.error('❌ Error updating next run time:', error);
  }
}

// Setup interval for scheduled posts (runs every minute)
setInterval(publishScheduledPosts, 60 * 1000); // 1 minute

// Setup interval for archiving posts (runs every hour)
setInterval(archiveOldPosts, 60 * 60 * 1000); // 1 hour

console.log('🕐 Scheduled posts system initialized');

// JWT Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Access token required" });
  }

  jwt.verify(token, "blog_secret_key", (err, user) => {
    if (err) return res.status(403).json({ error: "Invalid token" });
    req.user = user;
    next();
  });
};

// Routes

// Test route
app.get("/api/test", async (req, res) => {
  try {
    const [rows] = await pool.promise().query("SELECT 1 as test");
    res.json({ message: "Database connected successfully", data: rows });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Auth Routes
app.post("/api/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const [existing] = await pool
      .promise()
      .query("SELECT * FROM users WHERE email = ? OR username = ?", [
        email,
        username,
      ]);

    if (existing.length > 0) {
      return res.status(400).json({ error: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await pool
      .promise()
      .query("INSERT INTO users (username, email, password) VALUES (?, ?, ?)", [
        username,
        email,
        hashedPassword,
      ]);

    // Create user profile with default values
    await pool
      .promise()
      .query("INSERT INTO user_profiles (user_id, bio, avatar, website) VALUES (?, ?, ?, ?)", [
        result.insertId,
        "",
        "",
        ""
      ]);

    const token = jwt.sign(
      { id: result.insertId, username, email },
      "blog_secret_key",
      { expiresIn: "7d" }
    );

    res.status(201).json({
      message: "User created successfully",
      token,
      user: { id: result.insertId, username, email },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const [users] = await pool
      .promise()
      .query("SELECT * FROM users WHERE email = ?", [email]);

    if (users.length === 0) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    const user = users[0];
    const validPassword = await bcrypt.compare(password, user.password);

    if (!validPassword) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    // Get user profile data
    const [profile] = await pool
      .promise()
      .query("SELECT * FROM user_profiles WHERE user_id = ?", [user.id]);

    // Get TTS settings
    const [ttsSettings] = await pool
      .promise()
      .query("SELECT * FROM tts_settings WHERE user_id = ?", [user.id]);

    const token = jwt.sign(
      { id: user.id, username: user.username, email: user.email },
      "blog_secret_key",
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful",
      token,
      user: { 
        id: user.id, 
        username: user.username, 
        email: user.email,
        bio: profile[0]?.bio || "",
        avatar: profile[0]?.avatar || "",
        website: profile[0]?.website || "",
        tts_settings: ttsSettings[0] || {
          voice: 'en-US-Neural2-F',
          speed: 1.0,
          auto_play: false
        }
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== NEW SKILL EXCHANGE ROUTES ====================

// Get all skills
app.get("/api/skills", async (req, res) => {
  try {
    const [skills] = await pool.promise().query(`
      SELECT * FROM skills ORDER BY category, name
    `);
    res.json(skills);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user skills
app.get("/api/user-skills", authenticateToken, async (req, res) => {
  try {
    const [userSkills] = await pool.promise().query(`
      SELECT us.*, s.name as skill_name, s.category 
      FROM user_skills us
      JOIN skills s ON us.skill_id = s.id
      WHERE us.user_id = ?
    `, [req.user.id]);
    res.json(userSkills);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add user skill
app.post("/api/user-skills", authenticateToken, async (req, res) => {
  try {
    const { skill_id, proficiency_level, description } = req.body;

    const [result] = await pool.promise().query(
      `INSERT INTO user_skills (user_id, skill_id, proficiency_level, description) 
       VALUES (?, ?, ?, ?)`,
      [req.user.id, skill_id, proficiency_level, description]
    );

    const [newSkill] = await pool.promise().query(`
      SELECT us.*, s.name as skill_name, s.category 
      FROM user_skills us
      JOIN skills s ON us.skill_id = s.id
      WHERE us.id = ?
    `, [result.insertId]);

    res.status(201).json(newSkill[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Remove user skill
app.delete("/api/user-skills/:id", authenticateToken, async (req, res) => {
  try {
    await pool.promise().query(
      'DELETE FROM user_skills WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );
    res.json({ message: 'Skill removed successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create skill exchange request
app.post("/api/skill-exchanges", authenticateToken, async (req, res) => {
  try {
    const { skill_offered_id, skill_wanted_id, title, description, location, contact_info } = req.body;

    const [result] = await pool.promise().query(
      `INSERT INTO skill_exchanges 
       (user_id, skill_offered_id, skill_wanted_id, title, description, location, contact_info) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, skill_offered_id, skill_wanted_id, title, description, location, contact_info]
    );

    const [newExchange] = await pool.promise().query(`
      SELECT se.*, 
        so.name as skill_offered_name, 
        sw.name as skill_wanted_name,
        u.username
      FROM skill_exchanges se
      JOIN skills so ON se.skill_offered_id = so.id
      JOIN skills sw ON se.skill_wanted_id = sw.id
      JOIN users u ON se.user_id = u.id
      WHERE se.id = ?
    `, [result.insertId]);

    res.status(201).json(newExchange[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all skill exchanges
app.get("/api/skill-exchanges", async (req, res) => {
  try {
    const [exchanges] = await pool.promise().query(`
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
      ORDER BY se.created_at DESC
    `);
    res.json(exchanges);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user's skill exchanges
app.get("/api/my-skill-exchanges", authenticateToken, async (req, res) => {
  try {
    const [exchanges] = await pool.promise().query(`
      SELECT se.*, 
        so.name as skill_offered_name, 
        sw.name as skill_wanted_name
      FROM skill_exchanges se
      JOIN skills so ON se.skill_offered_id = so.id
      JOIN skills sw ON se.skill_wanted_id = sw.id
      WHERE se.user_id = ?
      ORDER BY se.created_at DESC
    `, [req.user.id]);
    res.json(exchanges);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update skill exchange status
app.put("/api/skill-exchanges/:id", authenticateToken, async (req, res) => {
  try {
    const { status } = req.body;

    await pool.promise().query(
      'UPDATE skill_exchanges SET status = ? WHERE id = ? AND user_id = ?',
      [status, req.params.id, req.user.id]
    );

    res.json({ message: 'Skill exchange updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== NEW JOB OPPORTUNITIES ROUTES ====================

// Create job opportunity linked to post
app.post("/api/job-opportunities", authenticateToken, async (req, res) => {
  try {
    const { 
      post_id, 
      company_name, 
      job_title, 
      job_description, 
      job_type, 
      salary_range, 
      location, 
      contact_email, 
      application_url 
    } = req.body;

    const [result] = await pool.promise().query(
      `INSERT INTO job_opportunities 
       (post_id, company_name, job_title, job_description, job_type, salary_range, location, contact_email, application_url) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [post_id, company_name, job_title, job_description, job_type, salary_range, location, contact_email, application_url]
    );

    const [newJob] = await pool.promise().query(`
      SELECT jo.*, p.title as post_title, u.username
      FROM job_opportunities jo
      JOIN posts p ON jo.post_id = p.id
      JOIN users u ON p.author_id = u.id
      WHERE jo.id = ?
    `, [result.insertId]);

    res.status(201).json(newJob[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get job opportunities for a post
app.get("/api/posts/:id/jobs", async (req, res) => {
  try {
    const [jobs] = await pool.promise().query(`
      SELECT jo.*, p.title as post_title, u.username
      FROM job_opportunities jo
      JOIN posts p ON jo.post_id = p.id
      JOIN users u ON p.author_id = u.id
      WHERE jo.post_id = ? AND jo.is_active = true
      ORDER BY jo.created_at DESC
    `, [req.params.id]);
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all active job opportunities
app.get("/api/job-opportunities", async (req, res) => {
  try {
    const { search, location, job_type } = req.query;
    
    let query = `
      SELECT jo.*, p.title as post_title, u.username, up.avatar
      FROM job_opportunities jo
      JOIN posts p ON jo.post_id = p.id
      JOIN users u ON p.author_id = u.id
      LEFT JOIN user_profiles up ON u.id = up.user_id
      WHERE jo.is_active = true
    `;
    
    let params = [];

    if (search) {
      query += ` AND (jo.job_title LIKE ? OR jo.job_description LIKE ? OR p.title LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (location) {
      query += ` AND jo.location LIKE ?`;
      params.push(`%${location}%`);
    }

    if (job_type) {
      query += ` AND jo.job_type = ?`;
      params.push(job_type);
    }

    query += ` ORDER BY jo.created_at DESC`;

    const [jobs] = await pool.promise().query(query, params);
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Apply for a job
app.post("/api/job-applications", authenticateToken, async (req, res) => {
  try {
    const { job_id, cover_letter } = req.body;

    // Check if already applied
    const [existing] = await pool.promise().query(
      'SELECT * FROM job_applications WHERE job_id = ? AND user_id = ?',
      [job_id, req.user.id]
    );

    if (existing.length > 0) {
      return res.status(400).json({ error: 'You have already applied for this job' });
    }

    const [result] = await pool.promise().query(
      `INSERT INTO job_applications (job_id, user_id, cover_letter) 
       VALUES (?, ?, ?)`,
      [job_id, req.user.id, cover_letter]
    );

    res.status(201).json({ 
      message: 'Application submitted successfully',
      application_id: result.insertId 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user's job applications
app.get("/api/my-job-applications", authenticateToken, async (req, res) => {
  try {
    const [applications] = await pool.promise().query(`
      SELECT ja.*, jo.job_title, jo.company_name, jo.location,
             p.title as post_title
      FROM job_applications ja
      JOIN job_opportunities jo ON ja.job_id = jo.id
      JOIN posts p ON jo.post_id = p.id
      WHERE ja.user_id = ?
      ORDER BY ja.applied_at DESC
    `, [req.user.id]);
    res.json(applications);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get job applications for employer
app.get("/api/employer/job-applications", authenticateToken, async (req, res) => {
  try {
    const [applications] = await pool.promise().query(`
      SELECT ja.*, jo.job_title, jo.company_name,
             u.username, u.email, up.avatar
      FROM job_applications ja
      JOIN job_opportunities jo ON ja.job_id = jo.id
      JOIN posts p ON jo.post_id = p.id
      JOIN users u ON ja.user_id = u.id
      LEFT JOIN user_profiles up ON u.id = up.user_id
      WHERE p.author_id = ?
      ORDER BY ja.applied_at DESC
    `, [req.user.id]);
    res.json(applications);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update job application status
app.put("/api/job-applications/:id", authenticateToken, async (req, res) => {
  try {
    const { status } = req.body;

    // Verify that the user owns the job post
    const [application] = await pool.promise().query(`
      SELECT ja.*, p.author_id
      FROM job_applications ja
      JOIN job_opportunities jo ON ja.job_id = jo.id
      JOIN posts p ON jo.post_id = p.id
      WHERE ja.id = ?
    `, [req.params.id]);

    if (application.length === 0 || application[0].author_id !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to update this application' });
    }

    await pool.promise().query(
      'UPDATE job_applications SET status = ? WHERE id = ?',
      [status, req.params.id]
    );

    res.json({ message: 'Application status updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== EXISTING ROUTES (Remain Same) ====================

// User Routes
app.get("/api/users", async (req, res) => {
  try {
    const [rows] = await pool.promise().query(`
      SELECT u.id, u.username, u.email, u.created_at, 
             up.bio, up.avatar, up.website
      FROM users u
      LEFT JOIN user_profiles up ON u.id = up.user_id
      ORDER BY u.username
    `);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/users/:id", async (req, res) => {
  try {
    const [rows] = await pool.promise().query(
      `
      SELECT u.id, u.username, u.email, u.created_at, 
             up.bio, up.avatar, up.website
      FROM users u
      LEFT JOIN user_profiles up ON u.id = up.user_id
      WHERE u.id = ?
    `,
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== DRAFT MANAGEMENT ROUTES ====================

// Get user's drafts
app.get("/api/drafts", authenticateToken, async (req, res) => {
  try {
    const [drafts] = await pool.promise().query(
      `SELECT p.*, u.username,
             COUNT(DISTINCT l.id) as like_count,
             COUNT(DISTINCT c.id) as comment_count
      FROM posts p 
      LEFT JOIN users u ON p.author_id = u.id 
      LEFT JOIN likes l ON p.id = l.post_id
      LEFT JOIN comments c ON p.id = c.post_id
      WHERE p.author_id = ? AND p.status = 'draft'
      GROUP BY p.id
      ORDER BY p.updated_at DESC`,
      [req.user.id]
    );

    res.json(drafts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user's scheduled posts
app.get("/api/scheduled", authenticateToken, async (req, res) => {
  try {
    const [scheduled] = await pool.promise().query(
      `SELECT p.*, u.username,
             COUNT(DISTINCT l.id) as like_count,
             COUNT(DISTINCT c.id) as comment_count
      FROM posts p 
      LEFT JOIN users u ON p.author_id = u.id 
      LEFT JOIN likes l ON p.id = l.post_id
      LEFT JOIN comments c ON p.id = c.post_id
      WHERE p.author_id = ? AND p.status = 'scheduled'
      GROUP BY p.id
      ORDER BY p.scheduled_for ASC`,
      [req.user.id]
    );

    res.json(scheduled);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user's archived posts
app.get("/api/archived", authenticateToken, async (req, res) => {
  try {
    const [archived] = await pool.promise().query(
      `SELECT p.*, u.username,
             COUNT(DISTINCT l.id) as like_count,
             COUNT(DISTINCT c.id) as comment_count
      FROM posts p 
      LEFT JOIN users u ON p.author_id = u.id 
      LEFT JOIN likes l ON p.id = l.post_id
      LEFT JOIN comments c ON p.id = c.post_id
      WHERE p.author_id = ? AND p.status = 'archived'
      GROUP BY p.id
      ORDER BY p.updated_at DESC`,
      [req.user.id]
    );

    res.json(archived);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all user posts with different statuses
app.get("/api/my-posts", authenticateToken, async (req, res) => {
  try {
    const { status } = req.query;
    let query = `
      SELECT p.*, u.username,
             COUNT(DISTINCT l.id) as like_count,
             COUNT(DISTINCT c.id) as comment_count
      FROM posts p 
      LEFT JOIN users u ON p.author_id = u.id 
      LEFT JOIN likes l ON p.id = l.post_id
      LEFT JOIN comments c ON p.id = c.post_id
      WHERE p.author_id = ?
    `;
    
    let params = [req.user.id];

    if (status && status !== 'all') {
      query += ` AND p.status = ?`;
      params.push(status);
    }

    query += ` GROUP BY p.id ORDER BY p.updated_at DESC`;

    const [posts] = await pool.promise().query(query, params);
    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Publish a draft
app.post("/api/posts/:id/publish", authenticateToken, async (req, res) => {
  try {
    const postId = req.params.id;
    const userId = req.user.id;

    const [existingPost] = await pool.promise().query(
      'SELECT * FROM posts WHERE id = ? AND author_id = ? AND status = "draft"',
      [postId, userId]
    );

    if (existingPost.length === 0) {
      return res.status(404).json({ error: 'Draft not found or unauthorized' });
    }

    await pool.promise().query(
      'UPDATE posts SET status = "published", updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [postId]
    );

    const [updatedPost] = await pool.promise().query(
      `SELECT p.*, u.username 
       FROM posts p 
       LEFT JOIN users u ON p.author_id = u.id 
       WHERE p.id = ?`,
      [postId]
    );

    res.json({ 
      message: 'Post published successfully', 
      post: updatedPost[0] 
    });
  } catch (error) {
    console.error('Publish draft error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Post Routes
app.get("/api/posts", async (req, res) => {
  try {
    const { search, user_id, status } = req.query;
    let query = `
      SELECT p.*, u.username, 
             COUNT(DISTINCT l.id) as like_count,
             COUNT(DISTINCT c.id) as comment_count,
             EXISTS(SELECT 1 FROM likes WHERE post_id = p.id AND user_id = ?) as is_liked
      FROM posts p 
      LEFT JOIN users u ON p.author_id = u.id 
      LEFT JOIN likes l ON p.id = l.post_id
      LEFT JOIN comments c ON p.id = c.post_id
      WHERE p.status = 'published'
    `;
    let params = [req.query.current_user_id || 0];

    if (search) {
      query += ` AND (p.title LIKE ? OR p.content LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`);
    } else if (user_id) {
      query += ` AND p.author_id = ?`;
      params.push(user_id);
    }

    // For admin/user viewing their own posts, show all statuses
    if (status && req.query.current_user_id) {
      if (status === 'all' && user_id === req.query.current_user_id) {
        query = query.replace("WHERE p.status = 'published'", "WHERE 1=1");
      } else if (status !== 'published') {
        query = query.replace("WHERE p.status = 'published'", "WHERE p.status = ?");
        params.splice(1, 0, status);
      }
    }

    query += ` GROUP BY p.id ORDER BY p.created_at DESC`;

    const [rows] = await pool.promise().query(query, params);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/posts/:id", async (req, res) => {
  try {
    const [rows] = await pool.promise().query(
      `
      SELECT p.*, u.username,
             COUNT(DISTINCT l.id) as like_count,
             COUNT(DISTINCT c.id) as comment_count,
             EXISTS(SELECT 1 FROM likes WHERE post_id = p.id AND user_id = ?) as is_liked
      FROM posts p 
      LEFT JOIN users u ON p.author_id = u.id 
      LEFT JOIN likes l ON p.id = l.post_id
      LEFT JOIN comments c ON p.id = c.post_id
      WHERE p.id = ? AND (p.status = 'published' OR p.author_id = ?)
      GROUP BY p.id
    `,
      [req.query.current_user_id || 0, req.params.id, req.query.current_user_id || 0]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Post not found" });
    }

    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create post with scheduling options
app.post("/api/posts", authenticateToken, async (req, res) => {
  try {
    const { title, content, image_url, status, scheduled_for, archive_after_days } = req.body;

    if (!title || !content) {
      return res.status(400).json({ error: "Title and content are required" });
    }

    // Validate status
    const validStatuses = ['published', 'draft', 'scheduled'];
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    // If scheduled, validate scheduled_for date
    if (status === 'scheduled' && !scheduled_for) {
      return res.status(400).json({ error: "Scheduled date is required for scheduled posts" });
    }

    if (status === 'scheduled' && new Date(scheduled_for) <= new Date()) {
      return res.status(400).json({ error: "Scheduled date must be in the future" });
    }

    const [result] = await pool.promise().query(
      `INSERT INTO posts (title, content, author_id, image_url, status, scheduled_for, archive_after_days) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        title, 
        content, 
        req.user.id, 
        image_url || null,
        status || 'published',
        status === 'scheduled' ? scheduled_for : null,
        archive_after_days || null
      ]
    );

    const [newPost] = await pool.promise().query(
      `
      SELECT p.*, u.username 
      FROM posts p 
      LEFT JOIN users u ON p.author_id = u.id 
      WHERE p.id = ?
    `,
      [result.insertId]
    );

    res.status(201).json(newPost[0]);
  } catch (error) {
    console.error("Post creation error:", error);
    res.status(500).json({ error: error.message });
  }
});

app.put("/api/posts/:id", authenticateToken, async (req, res) => {
  try {
    const { title, content, image_url, status, scheduled_for, archive_after_days } = req.body;
    const postId = req.params.id;
    const userId = req.user.id;

    const [existingPost] = await pool.promise().query(
      'SELECT * FROM posts WHERE id = ? AND author_id = ?',
      [postId, userId]
    );

    if (existingPost.length === 0) {
      return res.status(404).json({ error: 'Post not found or unauthorized' });
    }

    if (!title || !content) {
      return res.status(400).json({ error: 'Title and content are required' });
    }

    // Validate status
    const validStatuses = ['published', 'draft', 'scheduled', 'archived'];
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    await pool.promise().query(
      `UPDATE posts SET title = ?, content = ?, image_url = ?, status = ?, 
       scheduled_for = ?, archive_after_days = ?, updated_at = CURRENT_TIMESTAMP 
       WHERE id = ?`,
      [
        title, 
        content, 
        image_url || null, 
        status || existingPost[0].status,
        status === 'scheduled' ? scheduled_for : null,
        archive_after_days || null,
        postId
      ]
    );

    const [updatedPost] = await pool.promise().query(`
      SELECT p.*, u.username 
      FROM posts p 
      LEFT JOIN users u ON p.author_id = u.id 
      WHERE p.id = ?
    `, [postId]);

    res.json(updatedPost[0]);
  } catch (error) {
    console.error('Post update error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.delete("/api/posts/:id", authenticateToken, async (req, res) => {
  try {
    const postId = req.params.id;
    const userId = req.user.id;

    const [existingPost] = await pool.promise().query(
      'SELECT * FROM posts WHERE id = ? AND author_id = ?',
      [postId, userId]
    );

    if (existingPost.length === 0) {
      return res.status(404).json({ error: 'Post not found or unauthorized' });
    }

    await pool.promise().query('DELETE FROM posts WHERE id = ?', [postId]);

    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    console.error('Post deletion error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ==================== SCHEDULED POSTS ROUTES ====================

// Create recurring scheduled post
app.post("/api/scheduled-posts", authenticateToken, async (req, res) => {
  try {
    const { 
      title, 
      content, 
      image_url, 
      schedule_type, 
      scheduled_time, 
      start_date, 
      end_date,
      timezone 
    } = req.body;

    if (!title || !content || !schedule_type || !scheduled_time || !start_date) {
      return res.status(400).json({ error: "Required fields are missing" });
    }

    // Validate schedule type
    const validScheduleTypes = ['once', 'daily', 'weekly', 'monthly'];
    if (!validScheduleTypes.includes(schedule_type)) {
      return res.status(400).json({ error: "Invalid schedule type" });
    }

    // Calculate next run time
    let nextRunAt = new Date(start_date);
    const [timeHours, timeMinutes] = scheduled_time.split(':');
    nextRunAt.setHours(parseInt(timeHours), parseInt(timeMinutes), 0, 0);

    // If the start date/time is in the past, adjust for recurring posts
    if (nextRunAt < new Date() && schedule_type !== 'once') {
      switch (schedule_type) {
        case 'daily':
          nextRunAt.setDate(nextRunAt.getDate() + 1);
          break;
        case 'weekly':
          nextRunAt.setDate(nextRunAt.getDate() + 7);
          break;
        case 'monthly':
          nextRunAt.setMonth(nextRunAt.getMonth() + 1);
          break;
      }
    }

    const [result] = await pool.promise().query(
      `INSERT INTO scheduled_posts 
       (user_id, title, content, image_url, schedule_type, scheduled_time, start_date, end_date, timezone, next_run_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        title,
        content,
        image_url || null,
        schedule_type,
        scheduled_time,
        start_date,
        end_date || null,
        timezone || 'UTC',
        nextRunAt
      ]
    );

    const [newScheduledPost] = await pool.promise().query(
      `SELECT * FROM scheduled_posts WHERE id = ?`,
      [result.insertId]
    );

    res.status(201).json(newScheduledPost[0]);
  } catch (error) {
    console.error("Scheduled post creation error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Get user's scheduled posts
app.get("/api/scheduled-posts", authenticateToken, async (req, res) => {
  try {
    const [scheduledPosts] = await pool.promise().query(
      `SELECT * FROM scheduled_posts WHERE user_id = ? ORDER BY created_at DESC`,
      [req.user.id]
    );

    // Get scheduled single posts
    const [singleScheduledPosts] = await pool.promise().query(
      `SELECT * FROM posts WHERE author_id = ? AND status = 'scheduled' ORDER BY scheduled_for DESC`,
      [req.user.id]
    );

    res.json({
      recurring: scheduledPosts,
      single: singleScheduledPosts
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update scheduled post
app.put("/api/scheduled-posts/:id", authenticateToken, async (req, res) => {
  try {
    const { 
      title, 
      content, 
      image_url, 
      schedule_type, 
      scheduled_time, 
      start_date, 
      end_date,
      timezone,
      status 
    } = req.body;

    const scheduledPostId = req.params.id;
    const userId = req.user.id;

    // Check ownership
    const [existing] = await pool.promise().query(
      'SELECT * FROM scheduled_posts WHERE id = ? AND user_id = ?',
      [scheduledPostId, userId]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: 'Scheduled post not found or unauthorized' });
    }

    await pool.promise().query(
      `UPDATE scheduled_posts SET 
       title = ?, content = ?, image_url = ?, schedule_type = ?, 
       scheduled_time = ?, start_date = ?, end_date = ?, timezone = ?, status = ?
       WHERE id = ?`,
      [
        title || existing[0].title,
        content || existing[0].content,
        image_url || existing[0].image_url,
        schedule_type || existing[0].schedule_type,
        scheduled_time || existing[0].scheduled_time,
        start_date || existing[0].start_date,
        end_date || existing[0].end_date,
        timezone || existing[0].timezone,
        status || existing[0].status,
        scheduledPostId
      ]
    );

    const [updatedPost] = await pool.promise().query(
      `SELECT * FROM scheduled_posts WHERE id = ?`,
      [scheduledPostId]
    );

    res.json(updatedPost[0]);
  } catch (error) {
    console.error('Scheduled post update error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete scheduled post
app.delete("/api/scheduled-posts/:id", authenticateToken, async (req, res) => {
  try {
    const scheduledPostId = req.params.id;
    const userId = req.user.id;

    const [existing] = await pool.promise().query(
      'SELECT * FROM scheduled_posts WHERE id = ? AND user_id = ?',
      [scheduledPostId, userId]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: 'Scheduled post not found or unauthorized' });
    }

    await pool.promise().query('DELETE FROM scheduled_posts WHERE id = ?', [scheduledPostId]);

    res.json({ message: 'Scheduled post deleted successfully' });
  } catch (error) {
    console.error('Scheduled post deletion error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get post analytics
app.get("/api/posts-analytics", authenticateToken, async (req, res) => {
  try {
    const [analytics] = await pool.promise().query(
      `SELECT 
        status,
        COUNT(*) as count,
        AVG(like_count) as avg_likes,
        AVG(comment_count) as avg_comments
       FROM posts 
       WHERE author_id = ?
       GROUP BY status`,
      [req.user.id]
    );

    const [scheduledAnalytics] = await pool.promise().query(
      `SELECT 
        schedule_type,
        COUNT(*) as count,
        status
       FROM scheduled_posts 
       WHERE user_id = ?
       GROUP BY schedule_type, status`,
      [req.user.id]
    );

    res.json({
      posts: analytics,
      scheduled: scheduledAnalytics
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put("/api/profile", authenticateToken, async (req, res) => {
  try {
    const { username, bio, website, avatar } = req.body;
    const userId = req.user.id;

    console.log('Updating profile for user:', userId, 'Data:', req.body);

    if (username) {
      const [existingUser] = await pool.promise().query(
        'SELECT * FROM users WHERE username = ? AND id != ?',
        [username, userId]
      );

      if (existingUser.length > 0) {
        return res.status(400).json({ error: 'Username already taken' });
      }

      await pool.promise().query(
        'UPDATE users SET username = ? WHERE id = ?',
        [username, userId]
      );
    }

    const [existingProfile] = await pool.promise().query(
      'SELECT * FROM user_profiles WHERE user_id = ?',
      [userId]
    );

    if (existingProfile.length > 0) {
      await pool.promise().query(
        'UPDATE user_profiles SET bio = ?, website = ?, avatar = ? WHERE user_id = ?',
        [bio || null, website || null, avatar || null, userId]
      );
    } else {
      await pool.promise().query(
        'INSERT INTO user_profiles (user_id, bio, website, avatar) VALUES (?, ?, ?, ?)',
        [userId, bio || null, website || null, avatar || null]
      );
    }

    const [updatedUser] = await pool.promise().query(`
      SELECT u.id, u.username, u.email, u.created_at, 
             up.bio, up.avatar, up.website
      FROM users u
      LEFT JOIN user_profiles up ON u.id = up.user_id
      WHERE u.id = ?
    `, [userId]);

    console.log('Updated user data:', updatedUser[0]);
    res.json(updatedUser[0]);
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/posts/:id/like", authenticateToken, async (req, res) => {
  try {
    const postId = req.params.id;
    const userId = req.user.id;

    const [existing] = await pool
      .promise()
      .query("SELECT * FROM likes WHERE post_id = ? AND user_id = ?", [
        postId,
        userId,
      ]);

    if (existing.length > 0) {
      // Unlike
      await pool
        .promise()
        .query("DELETE FROM likes WHERE post_id = ? AND user_id = ?", [
          postId,
          userId,
        ]);
      res.json({ message: "Post unliked", liked: false });
    } else {
      // Like
      await pool
        .promise()
        .query("INSERT INTO likes (post_id, user_id) VALUES (?, ?)", [
          postId,
          userId,
        ]);
      res.json({ message: "Post liked", liked: true });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/users/:id/follow", authenticateToken, async (req, res) => {
  try {
    const followingId = req.params.id;
    const followerId = req.user.id;

    if (followingId == followerId) {
      return res.status(400).json({ error: "Cannot follow yourself" });
    }

    const [existing] = await pool
      .promise()
      .query(
        "SELECT * FROM follows WHERE follower_id = ? AND following_id = ?",
        [followerId, followingId]
      );

    if (existing.length > 0) {
      // Unfollow
      await pool
        .promise()
        .query(
          "DELETE FROM follows WHERE follower_id = ? AND following_id = ?",
          [followerId, followingId]
        );
      res.json({ message: "User unfollowed", following: false });
    } else {
      await pool
        .promise()
        .query(
          "INSERT INTO follows (follower_id, following_id) VALUES (?, ?)",
          [followerId, followingId]
        );
      res.json({ message: "User followed", following: true });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/users/:id/following", async (req, res) => {
  try {
    const [rows] = await pool.promise().query(
      `
      SELECT u.id, u.username, u.email
      FROM follows f
      JOIN users u ON f.following_id = u.id
      WHERE f.follower_id = ?
    `,
      [req.params.id]
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/users/:id/followers", async (req, res) => {
  try {
    const [rows] = await pool.promise().query(
      `
      SELECT u.id, u.username, u.email
      FROM follows f
      JOIN users u ON f.follower_id = u.id
      WHERE f.following_id = ?
    `,
      [req.params.id]
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/feed", authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.promise().query(
      `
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
      ORDER BY p.created_at DESC
    `,
      [req.user.id, req.user.id, req.user.id]
    );

    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/posts/:id/comments", async (req, res) => {
  try {
    const postId = req.params.id;
    console.log(`Fetching comments for post ID: ${postId}`);
    
    const [rows] = await pool.promise().query(
      `
      SELECT c.*, u.username
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.post_id = ?
      ORDER BY c.created_at ASC
      `,
      [postId]
    );
    
    console.log(`Found ${rows.length} comments for post ${postId}`);
    console.log('Comments data:', rows);
    
    res.json(rows);
  } catch (error) {
    console.error('Error fetching comments:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/comments", authenticateToken, async (req, res) => {
  try {
    const { post_id, content } = req.body;

    console.log('Creating comment:', { post_id, content, user: req.user });

    if (!post_id || !content) {
      return res.status(400).json({ error: "Post ID and content are required" });
    }

    const [result] = await pool.promise().query(
      "INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?)",
      [post_id, req.user.id, content]
    );

    const [newComment] = await pool.promise().query(
      `
      SELECT c.*, u.username
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.id = ?
      `,
      [result.insertId]
    );

    console.log('New comment created:', newComment[0]);
    res.status(201).json(newComment[0]);
  } catch (error) {
    console.error("Comment creation error:", error);
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/search", async (req, res) => {
  try {
    const { q } = req.query;

    const [users] = await pool.promise().query(
      `
      SELECT u.id, u.username, u.email, up.avatar
      FROM users u
      LEFT JOIN user_profiles up ON u.id = up.user_id
      WHERE u.username LIKE ? OR u.email LIKE ?
      LIMIT 10
    `,
      [`%${q}%`, `%${q}%`]
    );

    const [posts] = await pool.promise().query(
      `
      SELECT p.id, p.title, p.content, u.username
      FROM posts p
      JOIN users u ON p.author_id = u.id
      WHERE p.title LIKE ? OR p.content LIKE ?
      AND p.status = 'published'
      LIMIT 10
    `,
      [`%${q}%`, `%${q}%`]
    );

    res.json({ users, posts });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/me", authenticateToken, async (req, res) => {
  try {
    const [user] = await pool.promise().query(`
      SELECT u.id, u.username, u.email, u.created_at, 
             up.bio, up.avatar, up.website
      FROM users u
      LEFT JOIN user_profiles up ON u.id = up.user_id
      WHERE u.id = ?
    `, [req.user.id]);

    if (user.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    // Get TTS settings
    const [ttsSettings] = await pool.promise().query(
      "SELECT * FROM tts_settings WHERE user_id = ?",
      [req.user.id]
    );

    const userData = user[0];
    userData.tts_settings = ttsSettings[0] || {
      voice: 'en-US-Neural2-F',
      speed: 1.0,
      auto_play: false
    };

    res.json(userData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== TTS (Text-to-Speech) ROUTES ====================

// Get post text for TTS
app.get("/api/posts/:id/audio", async (req, res) => {
  try {
    const postId = req.params.id;
    
    const [posts] = await pool.promise().query(
      "SELECT title, content FROM posts WHERE id = ?",
      [postId]
    );

    if (posts.length === 0) {
      return res.status(404).json({ error: "Post not found" });
    }

    const post = posts[0];
    
    // Return text data for TTS conversion
    res.json({
      title: post.title,
      content: post.content,
      text: `${post.title}. ${post.content}`
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Save TTS settings
app.post("/api/tts-settings", authenticateToken, async (req, res) => {
  try {
    const { voice, speed, auto_play } = req.body;
    const userId = req.user.id;

    const [existing] = await pool.promise().query(
      "SELECT * FROM tts_settings WHERE user_id = ?",
      [userId]
    );

    if (existing.length > 0) {
      await pool.promise().query(
        "UPDATE tts_settings SET voice = ?, speed = ?, auto_play = ? WHERE user_id = ?",
        [voice, speed, auto_play, userId]
      );
    } else {
      await pool.promise().query(
        "INSERT INTO tts_settings (user_id, voice, speed, auto_play) VALUES (?, ?, ?, ?)",
        [userId, voice, speed, auto_play]
      );
    }

    res.json({ message: "TTS settings saved successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get TTS settings
app.get("/api/tts-settings", authenticateToken, async (req, res) => {
  try {
    const [settings] = await pool.promise().query(
      "SELECT * FROM tts_settings WHERE user_id = ?",
      [req.user.id]
    );

    res.json(settings[0] || {
      voice: 'en-US-Neural2-F',
      speed: 1.0,
      auto_play: false
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get available TTS voices
app.get("/api/tts-voices", async (req, res) => {
  try {
    // Available Web Speech API voices (you can extend this list)
    const voices = [
      { value: 'en-US-Neural2-F', name: 'English (US) - Female' },
      { value: 'en-US-Neural2-D', name: 'English (US) - Male' },
      { value: 'en-GB-Neural2-F', name: 'English (UK) - Female' },
      { value: 'en-GB-Neural2-B', name: 'English (UK) - Male' },
      { value: 'en-AU-Neural2-F', name: 'English (Australia) - Female' },
      { value: 'en-AU-Neural2-C', name: 'English (Australia) - Male' },
      { value: 'es-ES-Neural2-F', name: 'Spanish (Spain) - Female' },
      { value: 'fr-FR-Neural2-F', name: 'French (France) - Female' },
      { value: 'de-DE-Neural2-F', name: 'German (Germany) - Female' },
      { value: 'hi-IN-Neural2-F', name: 'Hindi (India) - Female' },
    ];

    res.json(voices);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// TTS playback history (optional feature)
app.post("/api/tts-history", authenticateToken, async (req, res) => {
  try {
    const { post_id, duration } = req.body;
    const userId = req.user.id;

    // Create TTS history table if not exists
    await pool.promise().query(`
      CREATE TABLE IF NOT EXISTS tts_history (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT,
        post_id INT,
        duration INT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
      )
    `);

    await pool.promise().query(
      "INSERT INTO tts_history (user_id, post_id, duration) VALUES (?, ?, ?)",
      [userId, post_id, duration]
    );

    res.json({ message: "TTS history saved" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/tts-history", authenticateToken, async (req, res) => {
  try {
    const [history] = await pool.promise().query(
      `
      SELECT th.*, p.title, p.content
      FROM tts_history th
      JOIN posts p ON th.post_id = p.id
      WHERE th.user_id = ?
      ORDER BY th.created_at DESC
      LIMIT 20
      `,
      [req.user.id]
    );

    res.json(history);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Skill Exchange & Job System Ready!`);
  console.log(`Real Problems Being Solved:`);
  console.log(`- Skill Exchange: "Electrician ko English sikhaye"`);
  console.log(`- Job Opportunities: "Readers ko direct employment"`);
});