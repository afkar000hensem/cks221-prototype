-- =============================================
-- PPDK LEARNING APPLICATION
-- DATABASE: PostgreSQL
-- =============================================

-- =============================================
-- 1. USERS TABLE
-- Stores children, teachers and administrators
-- =============================================

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    role VARCHAR(20) NOT NULL 
        CHECK (role IN ('child', 'teacher', 'admin')),

    name VARCHAR(100) NOT NULL,
    username VARCHAR(100) UNIQUE,
    password_hash TEXT,
    picture_sequence_hash TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT check_user_authentication
        check (
            (
                role = 'child' 
                AND username IS NULL 
                AND password_hash IS NULL
                AND picture_sequence_hash IS NOT NULL
            )
            OR
            (
                role IN ('teacher', 'admin') 
                AND username IS NOT NULL 
                AND password_hash IS NOT NULL
                AND picture_sequence_hash IS NULL
            )
        )
);

-- =====================================================
-- 2. CLASSES TABLE
-- Stores classes managed by teachers
-- =====================================================

CREATE TABLE classes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name VARCHAR(100) NOT NULL,

    teacher_id UUID NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_classes_teacher
        FOREIGN KEY (teacher_id)
        REFERENCES users(id)
        ON DELETE RESTRICT
);


-- =====================================================
-- 3. CLASS_STUDENTS TABLE
-- Connects children to their respective classes
-- =====================================================

CREATE TABLE class_students (
    class_id UUID NOT NULL,

    child_id UUID NOT NULL,

    enrolled_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (class_id, child_id),

    CONSTRAINT fk_class_students_class
        FOREIGN KEY (class_id)
        REFERENCES classes(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_class_students_child
        FOREIGN KEY (child_id)
        REFERENCES users(id)
        ON DELETE RESTRICT
);


-- =====================================================
-- 4. ACTIVITIES TABLE
-- Stores learning activity information
-- =====================================================

CREATE TABLE activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    title VARCHAR(150) NOT NULL,

    description TEXT,

    created_by UUID,

    status VARCHAR(20) NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'published', 'archived')),

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_activities_creator
        FOREIGN KEY (created_by)
        REFERENCES users(id)
        ON DELETE SET NULL
);


-- =====================================================
-- 5. ACTIVITY_CONTENT TABLE
-- Stores individual questions and their content
-- Supports English and Malay
-- =====================================================

CREATE TABLE activity_content (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    activity_id UUID NOT NULL,

    question_key VARCHAR(100) NOT NULL,

    language VARCHAR(2) NOT NULL
        CHECK (language IN ('en', 'ms')),

    category VARCHAR(100),

    question_type VARCHAR(50) NOT NULL,

    prompt TEXT NOT NULL,

    options JSONB NOT NULL DEFAULT '[]'::JSONB,

    correct_answer JSONB NOT NULL,

    audio_url TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_activity_content_activity
        FOREIGN KEY (activity_id)
        REFERENCES activities(id)
        ON DELETE CASCADE,

    CONSTRAINT unique_question_language
        UNIQUE (activity_id, question_key, language),

    CONSTRAINT unique_content_activity
        UNIQUE (id, activity_id)
);


-- =====================================================
-- 6. ACTIVITY_ATTEMPTS TABLE
-- Records each child's attempt at an activity
-- =====================================================

CREATE TABLE activity_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    child_id UUID NOT NULL,

    activity_id UUID NOT NULL,

    client_submission_id UUID UNIQUE,

    score NUMERIC(5,2)
        CHECK (score >= 0 AND score <= 100),

    stars SMALLINT
        CHECK (stars BETWEEN 0 AND 5),

    status VARCHAR(20) NOT NULL DEFAULT 'in_progress'
        CHECK (status IN ('in_progress', 'completed')),

    started_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    completed_at TIMESTAMPTZ,

    received_at TIMESTAMPTZ,

    CONSTRAINT fk_attempts_child
        FOREIGN KEY (child_id)
        REFERENCES users(id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_attempts_activity
        FOREIGN KEY (activity_id)
        REFERENCES activities(id)
        ON DELETE RESTRICT,

    CONSTRAINT check_attempt_completion
        CHECK (
            (status = 'in_progress' AND completed_at IS NULL)
            OR
            (status = 'completed' AND completed_at IS NOT NULL)
        ),

    CONSTRAINT unique_attempt_activity
        UNIQUE (id, activity_id)
);


-- =====================================================
-- 7. ATTEMPT_ANSWERS TABLE
-- Stores individual answers and mistakes
-- =====================================================

CREATE TABLE attempt_answers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    attempt_id UUID NOT NULL,

    activity_id UUID NOT NULL,

    content_id UUID NOT NULL,

    submitted_answer JSONB,

    is_correct BOOLEAN NOT NULL DEFAULT FALSE,

    error_type VARCHAR(100),

    answered_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_answers_attempt
        FOREIGN KEY (attempt_id, activity_id)
        REFERENCES activity_attempts(id, activity_id)
        ON DELETE CASCADE,

    CONSTRAINT fk_answers_content
        FOREIGN KEY (content_id, activity_id)
        REFERENCES activity_content(id, activity_id)
        ON DELETE RESTRICT,

    CONSTRAINT unique_attempt_question
        UNIQUE (attempt_id, content_id)
);


-- =====================================================
-- 8. INDEXES
-- Improves database query performance
-- =====================================================

CREATE INDEX idx_classes_teacher
    ON classes(teacher_id);

CREATE INDEX idx_class_students_child
    ON class_students(child_id);

CREATE INDEX idx_activities_creator
    ON activities(created_by);

CREATE INDEX idx_activity_content_activity
    ON activity_content(activity_id);

CREATE INDEX idx_attempts_child
    ON activity_attempts(child_id);

CREATE INDEX idx_attempts_activity
    ON activity_attempts(activity_id);

CREATE INDEX idx_attempts_completed
    ON activity_attempts(completed_at);

CREATE INDEX idx_attempt_answers_attempt
    ON attempt_answers(attempt_id);

CREATE INDEX idx_attempt_answers_content
    ON attempt_answers(content_id);


-- =====================================================
-- END OF DATABASE SCHEMA
-- =====================================================