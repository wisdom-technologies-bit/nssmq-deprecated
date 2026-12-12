-- Create a sample quiz program for testing
INSERT INTO quiz_programs (
    school_name,
    program_name,
    description,
    registration_fee,
    start_date,
    end_date,
    is_active
) VALUES (
    'university-of-lagos',
    'Mathematics Scholarship Competition 2025',
    'Academic scholarship quiz for University of Lagos students (levels 100-300). Total prize pool: ₦400,000 distributed among top 4 winners.',
    1000.00,
    CURRENT_TIMESTAMP + INTERVAL '1 day',
    CURRENT_TIMESTAMP + INTERVAL '30 days',
    true
) ON CONFLICT DO NOTHING;
