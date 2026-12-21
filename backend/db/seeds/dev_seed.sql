-- Development seed data. Safe to run more than once.
BEGIN;

INSERT INTO categories (name)
VALUES ('Policy'), ('Forms'), ('Reports'), ('HR')
ON CONFLICT (name) DO NOTHING;

INSERT INTO documents
    (name, original_filename, mime_type, file_size_bytes, storage_path, status, category_id, created_at, updated_at)
SELECT d.name, d.original_filename, d.mime_type, d.file_size_bytes, d.storage_path,
       d.status, c.id, d.created_at, d.created_at
FROM (VALUES
    ('Loan Policy 2026', 'Loan Policy 2026.pdf', 'application/pdf', 1258291,
     'dev/loan-policy-2026.pdf', 'ready', 'Policy', TIMESTAMPTZ '2026-12-08 09:00+02'),
    ('Customer Onboarding Form', 'Customer Onboarding Form.pdf', 'application/pdf', 348160,
     'dev/customer-onboarding-form.pdf', 'ready', 'Forms', TIMESTAMPTZ '2026-12-07 14:30+02'),
    ('Q3 Compliance Report', 'Q3 Compliance Report.pdf', 'application/pdf', 2936012,
     'dev/q3-compliance-report.pdf', 'processing', 'Reports', TIMESTAMPTZ '2026-12-05 11:15+02'),
    ('Employment Contract Template', 'Employment Contract Template.docx',
     'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 97280,
     'dev/employment-contract-template.docx', 'uploaded', 'HR', TIMESTAMPTZ '2026-12-02 16:45+02')
) AS d(name, original_filename, mime_type, file_size_bytes, storage_path, status, category_name, created_at)
JOIN categories c ON c.name = d.category_name
ON CONFLICT (storage_path) DO NOTHING;

COMMIT;

// this seed file is intended for development purposes only. It populates the database with sample categories and documents, allowing developers to work with realistic data during development and testing. The use of ON CONFLICT clauses ensures that running the seed multiple times does not result in duplicate entries, maintaining data integrity.