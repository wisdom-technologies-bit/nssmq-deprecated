-- Wisdom Care Foundation Scholarship Platform Database Schema
-- Create all necessary tables for the scholarship quiz system

-- Admin users table
CREATE TABLE IF NOT EXISTS admin_users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Schools/Quiz Programs table
CREATE TABLE IF NOT EXISTS quiz_programs (
    id SERIAL PRIMARY KEY,
    school_name VARCHAR(255) NOT NULL,
    program_name VARCHAR(255) NOT NULL,
    description TEXT,
    registration_fee DECIMAL(10,2) DEFAULT 1000.00,
    start_date TIMESTAMP,
    end_date TIMESTAMP,
    is_active BOOLEAN DEFAULT true,
    is_completed BOOLEAN DEFAULT false,
    results_published BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Participants table
CREATE TABLE IF NOT EXISTS participants (
    id SERIAL PRIMARY KEY,
    quiz_program_id INTEGER REFERENCES quiz_programs(id) ON DELETE CASCADE,
    participation_id VARCHAR(32) UNIQUE NOT NULL, -- 32-char alphanumeric for secure actions
    user_id VARCHAR(6) UNIQUE NOT NULL, -- 6-char public identifier
    full_name VARCHAR(255) NOT NULL,
    matric_number VARCHAR(50) NOT NULL,
    level INTEGER CHECK (level IN (100, 200, 300)),
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    paid BOOLEAN DEFAULT false,
    payment_reference VARCHAR(255),
    registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    started_at TIMESTAMP,
    submitted_at TIMESTAMP,
    score DECIMAL(6,3), -- Three decimal places for precise scoring
    raw_points DECIMAL(7,3),
    in_use BOOLEAN DEFAULT false,
    disqualified BOOLEAN DEFAULT false,
    violation_count INTEGER DEFAULT 0,
    bank_details_submitted BOOLEAN DEFAULT false,
    payment_sent BOOLEAN DEFAULT false
);

-- Questions table
CREATE TABLE IF NOT EXISTS questions (
    id SERIAL PRIMARY KEY,
    quiz_program_id INTEGER REFERENCES quiz_programs(id) ON DELETE CASCADE,
    question_text TEXT NOT NULL, -- Supports LaTeX
    option_a TEXT NOT NULL,
    option_b TEXT NOT NULL,
    option_c TEXT NOT NULL,
    option_d TEXT NOT NULL,
    option_e TEXT,
    correct_option CHAR(1) NOT NULL CHECK (correct_option IN ('A', 'B', 'C', 'D', 'E')),
    points DECIMAL(4,2) NOT NULL CHECK (points IN (3.99, 4.5)), -- Standard or hard questions
    difficulty VARCHAR(20) DEFAULT 'standard' CHECK (difficulty IN ('standard', 'hard')),
    tags TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Question assignments table (for audit trail)
CREATE TABLE IF NOT EXISTS question_assignments (
    id SERIAL PRIMARY KEY,
    participation_id VARCHAR(32) REFERENCES participants(participation_id) ON DELETE CASCADE,
    question_id INTEGER REFERENCES questions(id) ON DELETE CASCADE,
    question_order INTEGER NOT NULL,
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Attempts table (stores answers and attempt details)
CREATE TABLE IF NOT EXISTS attempts (
    id SERIAL PRIMARY KEY,
    participation_id VARCHAR(32) REFERENCES participants(participation_id) ON DELETE CASCADE,
    question_id INTEGER REFERENCES questions(id) ON DELETE CASCADE,
    selected_answer CHAR(1) CHECK (selected_answer IN ('A', 'B', 'C', 'D', 'E')),
    is_correct BOOLEAN,
    answered_at TIMESTAMP,
    time_taken INTEGER, -- seconds spent on this question
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Violation logs table (for anti-cheat tracking)
CREATE TABLE IF NOT EXISTS violation_logs (
    id SERIAL PRIMARY KEY,
    participation_id VARCHAR(32) REFERENCES participants(participation_id) ON DELETE CASCADE,
    violation_type VARCHAR(50) NOT NULL, -- 'tab_switch', 'window_blur', etc.
    occurred_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    returned_at TIMESTAMP,
    ip_address INET
);

-- Tie candidates table (for Round 2 management)
CREATE TABLE IF NOT EXISTS tie_candidates (
    id SERIAL PRIMARY KEY,
    original_quiz_id INTEGER REFERENCES quiz_programs(id) ON DELETE CASCADE,
    position INTEGER NOT NULL, -- 1st, 2nd, 3rd, 4th
    participants_json JSONB NOT NULL, -- Array of participation_ids
    round2_quiz_id INTEGER REFERENCES quiz_programs(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Bank details table (encrypted storage for prize claims)
CREATE TABLE IF NOT EXISTS bank_details (
    id SERIAL PRIMARY KEY,
    participation_id VARCHAR(32) REFERENCES participants(participation_id) ON DELETE CASCADE,
    full_name VARCHAR(255) NOT NULL,
    bank_name VARCHAR(255) NOT NULL,
    account_number VARCHAR(10) NOT NULL, -- NUBAN format
    phone VARCHAR(20),
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    verified BOOLEAN DEFAULT false,
    paid BOOLEAN DEFAULT false,
    paid_at TIMESTAMP
);

-- Email logs table (for tracking notifications)
CREATE TABLE IF NOT EXISTS email_logs (
    id SERIAL PRIMARY KEY,
    participation_id VARCHAR(32) REFERENCES participants(participation_id) ON DELETE CASCADE,
    email_type VARCHAR(50) NOT NULL, -- 'registration', 'results', 'tie_invite', 'winner'
    recipient_email VARCHAR(255) NOT NULL,
    subject VARCHAR(255),
    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(20) DEFAULT 'sent' -- 'sent', 'failed', 'pending'
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_participants_quiz_program ON participants(quiz_program_id);
CREATE INDEX IF NOT EXISTS idx_participants_participation_id ON participants(participation_id);
CREATE INDEX IF NOT EXISTS idx_participants_user_id ON participants(user_id);
CREATE INDEX IF NOT EXISTS idx_participants_score ON participants(score DESC);
CREATE INDEX IF NOT EXISTS idx_questions_quiz_program ON questions(quiz_program_id);
CREATE INDEX IF NOT EXISTS idx_questions_difficulty ON questions(difficulty);
CREATE INDEX IF NOT EXISTS idx_question_assignments_participation ON question_assignments(participation_id);
CREATE INDEX IF NOT EXISTS idx_attempts_participation ON attempts(participation_id);
CREATE INDEX IF NOT EXISTS idx_violation_logs_participation ON violation_logs(participation_id);
