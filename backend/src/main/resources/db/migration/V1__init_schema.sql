-- Phase 0/1/2 baseline schema: branches, users (all roles), students, teachers, parents, subjects, classrooms.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE branches (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name          VARCHAR(150) NOT NULL,
    address       VARCHAR(300),
    contact_number VARCHAR(30),
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Single users table for all roles (Super Admin, Teacher, Student, Parent) discriminated by `role`.
CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branch_id       UUID REFERENCES branches(id),
    role            VARCHAR(20) NOT NULL CHECK (role IN ('SUPER_ADMIN','TEACHER','STUDENT','PARENT')),
    full_name       VARCHAR(150) NOT NULL,
    email           VARCHAR(150) NOT NULL UNIQUE,
    username        VARCHAR(80) UNIQUE,
    password_hash   VARCHAR(255) NOT NULL,
    phone_number    VARCHAR(30),
    profile_photo_url VARCHAR(500),
    status          VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','SUSPENDED','DISABLED')),
    two_factor_enabled BOOLEAN NOT NULL DEFAULT false,
    last_login_at   TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE subjects (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branch_id   UUID REFERENCES branches(id),
    name        VARCHAR(100) NOT NULL,
    code        VARCHAR(20) NOT NULL,
    description VARCHAR(500),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (branch_id, code)
);

CREATE TABLE classrooms (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branch_id   UUID REFERENCES branches(id),
    name        VARCHAR(100) NOT NULL,
    stream      VARCHAR(50),
    capacity    INTEGER,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Teacher-specific profile, 1:1 with users where role = TEACHER
CREATE TABLE teacher_profiles (
    id          UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    nic_number  VARCHAR(20),
    hire_date   DATE,
    bio         VARCHAR(1000)
);

CREATE TABLE teacher_subjects (
    teacher_id  UUID NOT NULL REFERENCES teacher_profiles(id) ON DELETE CASCADE,
    subject_id  UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
    PRIMARY KEY (teacher_id, subject_id)
);

CREATE TABLE teacher_classrooms (
    teacher_id   UUID NOT NULL REFERENCES teacher_profiles(id) ON DELETE CASCADE,
    classroom_id UUID NOT NULL REFERENCES classrooms(id) ON DELETE CASCADE,
    PRIMARY KEY (teacher_id, classroom_id)
);

-- Student-specific profile, 1:1 with users where role = STUDENT
CREATE TABLE student_profiles (
    id              UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    student_code    VARCHAR(30) NOT NULL UNIQUE,
    date_of_birth   DATE,
    gender          VARCHAR(20),
    address         VARCHAR(300),
    stream          VARCHAR(50),
    classroom_id    UUID REFERENCES classrooms(id),
    admission_date  DATE,
    academic_status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' CHECK (academic_status IN ('ACTIVE','SUSPENDED','TRANSFERRED','GRADUATED','WITHDRAWN'))
);

CREATE TABLE student_subjects (
    student_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
    subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
    PRIMARY KEY (student_id, subject_id)
);

-- Parent-specific profile, 1:1 with users where role = PARENT
CREATE TABLE parent_profiles (
    id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE
);

-- Many-to-many: a parent can be linked to multiple students (siblings), a student can have multiple guardians.
CREATE TABLE parent_student_links (
    parent_id  UUID NOT NULL REFERENCES parent_profiles(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
    relationship VARCHAR(30) DEFAULT 'GUARDIAN',
    PRIMARY KEY (parent_id, student_id)
);

-- Refresh tokens for JWT rotation.
CREATE TABLE refresh_tokens (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash  VARCHAR(255) NOT NULL UNIQUE,
    expires_at  TIMESTAMPTZ NOT NULL,
    revoked     BOOLEAN NOT NULL DEFAULT false,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Audit log for compliance / activity tracking.
CREATE TABLE audit_logs (
    id          BIGSERIAL PRIMARY KEY,
    user_id     UUID REFERENCES users(id),
    action      VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100),
    entity_id   VARCHAR(100),
    metadata    JSONB,
    ip_address  VARCHAR(64),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_student_profiles_classroom ON student_profiles(classroom_id);
