-- Phase 5: homework/submissions, learning resources (+ bookmarks), and MCQ quizzes.

CREATE TABLE homework (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    teacher_id    UUID NOT NULL REFERENCES teacher_profiles(id),
    subject_id    UUID NOT NULL REFERENCES subjects(id),
    classroom_id  UUID NOT NULL REFERENCES classrooms(id),
    title         VARCHAR(200) NOT NULL,
    description   TEXT,
    due_date      DATE NOT NULL,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_homework_classroom_subject ON homework(classroom_id, subject_id);

CREATE TABLE homework_attachments (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    homework_id   UUID NOT NULL REFERENCES homework(id) ON DELETE CASCADE,
    file_name     VARCHAR(255) NOT NULL,
    storage_path  VARCHAR(500) NOT NULL,
    content_type  VARCHAR(100),
    uploaded_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE homework_submissions (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    homework_id   UUID NOT NULL REFERENCES homework(id) ON DELETE CASCADE,
    student_id    UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
    file_name     VARCHAR(255) NOT NULL,
    storage_path  VARCHAR(500) NOT NULL,
    content_type  VARCHAR(100),
    submitted_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    status        VARCHAR(20) NOT NULL DEFAULT 'SUBMITTED' CHECK (status IN ('SUBMITTED','LATE','GRADED')),
    grade         NUMERIC(5,2),
    feedback      VARCHAR(1000),
    UNIQUE (homework_id, student_id)
);

CREATE TABLE resources (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    teacher_id    UUID NOT NULL REFERENCES teacher_profiles(id),
    subject_id    UUID NOT NULL REFERENCES subjects(id),
    title         VARCHAR(200) NOT NULL,
    type          VARCHAR(20) NOT NULL CHECK (type IN ('NOTES','PAST_PAPER','VIDEO','REFERENCE')),
    file_name     VARCHAR(255) NOT NULL,
    storage_path  VARCHAR(500) NOT NULL,
    content_type  VARCHAR(100),
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_resources_subject ON resources(subject_id);

CREATE TABLE resource_bookmarks (
    student_id   UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
    resource_id  UUID NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
    PRIMARY KEY (student_id, resource_id)
);

CREATE TABLE quizzes (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    teacher_id          UUID NOT NULL REFERENCES teacher_profiles(id),
    subject_id          UUID NOT NULL REFERENCES subjects(id),
    classroom_id        UUID NOT NULL REFERENCES classrooms(id),
    title               VARCHAR(200) NOT NULL,
    time_limit_minutes  INTEGER,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE quiz_questions (
    id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    quiz_id                UUID NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
    question_text          VARCHAR(1000) NOT NULL,
    options                JSONB NOT NULL,
    correct_option_index   INTEGER NOT NULL,
    position               INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE quiz_attempts (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    quiz_id          UUID NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
    student_id       UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
    started_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
    submitted_at     TIMESTAMPTZ,
    score            INTEGER,
    total_questions  INTEGER NOT NULL,
    UNIQUE (quiz_id, student_id)
);

CREATE TABLE quiz_answers (
    id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    attempt_id               UUID NOT NULL REFERENCES quiz_attempts(id) ON DELETE CASCADE,
    question_id              UUID NOT NULL REFERENCES quiz_questions(id) ON DELETE CASCADE,
    selected_option_index    INTEGER,
    correct                  BOOLEAN NOT NULL DEFAULT false,
    UNIQUE (attempt_id, question_id)
);
