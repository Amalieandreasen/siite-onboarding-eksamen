TRUNCATE departments, users, password_tokens RESTART IDENTITY CASCADE;

INSERT INTO departments (name, country, default_language)
VALUES 
    ('Vejle', 'DK', 'en'), 
    ('Copenhagen', 'DK', 'en'), 
    ('Aalborg', 'DK', 'en'), 
    ('Zagreb', 'HR', 'en');

INSERT INTO users (name, email, role, department_id, language)
VALUES 
    ('Test Employee', 'employee@test.dk', 'employee', 1, 'en'),
    ('Test Admin', 'admin@test.dk', 'admin', 1, 'da');