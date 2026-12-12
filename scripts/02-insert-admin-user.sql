-- Insert default admin user
-- Email: care@wisdomdigitaltech.com
-- Password: 1a2B3c$d (will be hashed in the application)

-- Note: The password hash should be generated using bcrypt in the application
-- This is a placeholder - the actual hash will be generated when the admin login is implemented
INSERT INTO admin_users (email, password_hash) 
VALUES ('care@wisdomdigitaltech.com', '$2b$12$placeholder_hash_will_be_generated_in_app')
ON CONFLICT (email) DO NOTHING;
