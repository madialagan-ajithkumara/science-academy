-- Phase 4: fee structures (admin-defined templates), invoices (assigned to a student), and payments.

CREATE TABLE fee_structures (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branch_id   UUID REFERENCES branches(id),
    category    VARCHAR(20) NOT NULL CHECK (category IN ('REGISTRATION','MONTHLY','EXAMINATION','SPECIAL_CLASS','SEMINAR')),
    name        VARCHAR(150) NOT NULL,
    amount      NUMERIC(12,2) NOT NULL CHECK (amount >= 0),
    recurring   BOOLEAN NOT NULL DEFAULT false,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE invoices (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id        UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
    fee_structure_id  UUID REFERENCES fee_structures(id),
    description       VARCHAR(300) NOT NULL,
    amount            NUMERIC(12,2) NOT NULL CHECK (amount >= 0),
    due_date          DATE NOT NULL,
    status            VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','PAID','CANCELLED')),
    created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_invoices_student ON invoices(student_id);
CREATE INDEX idx_invoices_status ON invoices(status);
CREATE INDEX idx_invoices_due_date ON invoices(due_date);

CREATE TABLE payments (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    invoice_id    UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
    amount        NUMERIC(12,2) NOT NULL CHECK (amount > 0),
    method        VARCHAR(20) NOT NULL CHECK (method IN ('CASH','BANK_TRANSFER','ONLINE')),
    reference     VARCHAR(150),
    recorded_by   UUID REFERENCES users(id),
    paid_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_payments_invoice ON payments(invoice_id);
CREATE INDEX idx_payments_paid_at ON payments(paid_at);
