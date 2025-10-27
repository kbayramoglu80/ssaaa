const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'paron_tech.db');
const db = new sqlite3.Database(dbPath);

// Initialize database tables
const initDatabase = () => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Applications table
      db.run(`
        CREATE TABLE IF NOT EXISTS applications (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          email TEXT NOT NULL,
          phone TEXT NOT NULL,
          company TEXT,
          service TEXT,
          message TEXT,
          status TEXT DEFAULT 'pending',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Admin users table
      db.run(`
        CREATE TABLE IF NOT EXISTS admin_users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          username TEXT UNIQUE NOT NULL,
          password TEXT NOT NULL,
          email TEXT NOT NULL,
          role TEXT DEFAULT 'admin',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Create default admin user if not exists
      db.get("SELECT COUNT(*) as count FROM admin_users", (err, row) => {
        if (err) {
          reject(err);
          return;
        }
        
        if (row.count === 0) {
          const bcrypt = require('bcryptjs');
          const hashedPassword = bcrypt.hashSync('admin123', 10);
          
          db.run(`
            INSERT INTO admin_users (username, password, email, role)
            VALUES ('admin', ?, 'admin@parontek.com', 'admin')
          `, [hashedPassword], (err) => {
            if (err) {
              console.error('Error creating default admin:', err);
            } else {
              console.log('✅ Default admin user created (username: admin, password: admin123)');
            }
          });
        }
      });

      console.log('✅ Database initialized successfully');
      resolve();
    });
  });
};

// Application CRUD operations
const Application = {
  // Create new application
  create: (data) => {
    return new Promise((resolve, reject) => {
      const { name, email, phone, company, service, message } = data;
      
      db.run(`
        INSERT INTO applications (name, email, phone, company, service, message)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [name, email, phone, company || null, service || null, message || null], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ id: this.lastID, ...data });
        }
      });
    });
  },

  // Get all applications
  getAll: (page = 1, limit = 10, status = null) => {
    return new Promise((resolve, reject) => {
      const offset = (page - 1) * limit;
      let query = 'SELECT * FROM applications';
      let params = [];
      
      if (status) {
        query += ' WHERE status = ?';
        params.push(status);
      }
      
      query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
      params.push(limit, offset);
      
      db.all(query, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          // Get total count
          let countQuery = 'SELECT COUNT(*) as total FROM applications';
          let countParams = [];
          
          if (status) {
            countQuery += ' WHERE status = ?';
            countParams.push(status);
          }
          
          db.get(countQuery, countParams, (err, countRow) => {
            if (err) {
              reject(err);
            } else {
              resolve({
                applications: rows,
                pagination: {
                  page,
                  limit,
                  total: countRow.total,
                  pages: Math.ceil(countRow.total / limit)
                }
              });
            }
          });
        }
      });
    });
  },

  // Get application by ID
  getById: (id) => {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM applications WHERE id = ?', [id], (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  },

  // Update application status
  updateStatus: (id, status) => {
    return new Promise((resolve, reject) => {
      db.run(
        'UPDATE applications SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [status, id],
        function(err) {
          if (err) {
            reject(err);
          } else {
            resolve({ id, status, changes: this.changes });
          }
        }
      );
    });
  },

  // Delete application
  delete: (id) => {
    return new Promise((resolve, reject) => {
      db.run('DELETE FROM applications WHERE id = ?', [id], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ id, changes: this.changes });
        }
      });
    });
  },

  // Get statistics
  getStats: () => {
    return new Promise((resolve, reject) => {
      db.all(`
        SELECT 
          status,
          COUNT(*) as count
        FROM applications 
        GROUP BY status
      `, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          const stats = {
            total: 0,
            pending: 0,
            approved: 0,
            rejected: 0
          };
          
          rows.forEach(row => {
            stats[row.status] = row.count;
            stats.total += row.count;
          });
          
          resolve(stats);
        }
      });
    });
  }
};

// Admin user operations
const AdminUser = {
  // Find user by username
  findByUsername: (username) => {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM admin_users WHERE username = ?', [username], (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  },

  // Find user by ID
  findById: (id) => {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM admin_users WHERE id = ?', [id], (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  }
};

// Initialize database on startup
initDatabase().catch(console.error);

module.exports = {
  db,
  Application,
  AdminUser
};


