-- Phase 3: attendance records (manual + QR) and QR check-in sessions.

CREATE TABLE attendance_records (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id    UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
    subject_id    UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
    classroom_id  UUID REFERENCES classrooms(id),
    teacher_id    UUID REFERENCES teacher_profiles(id),
    session_date  DATE NOT NULL,
    status        VARCHAR(10) NOT NULL CHECK (status IN ('PRESENT','ABSENT','LATE')),
    method        VARCHAR(10) NOT NULL DEFAULT 'MANUAL' CHECK (method IN ('MANUAL','QR')),
    marked_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (student_id, subject_id, session_date)
);

CREATE INDEX idx_attendance_student ON attendance_records(student_id);
CREATE INDEX idx_attendance_subject_date ON attendance_records(subject_id, session_date);
CREATE INDEX idx_attendance_classroom_date ON attendance_records(classroom_id, session_date);

CREATE TABLE qr_attendance_sessions (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    teacher_id    UUID NOT NULL REFERENCES teacher_profiles(id),
    subject_id    UUID NOT NULL REFERENCES subjects(id),
    classroom_id  UUID NOT NULL REFERENCES classrooms(id),
    session_date  DATE NOT NULL,
    token         VARCHAR(64) NOT NULL UNIQUE,
    expires_at    TIMESTAMPTZ NOT NULL,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_qr_sessions_token ON qr_attendance_sessions(token);
