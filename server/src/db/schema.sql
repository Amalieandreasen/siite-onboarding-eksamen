-- nulstiller hele databasen. sletter alle data
-- CASCADE sletter også de foreign keys, der peger på tabellen
DROP TABLE IF EXISTS offboarding_tasks;
DROP TABLE IF EXISTS offboarding_cases;
DROP TABLE IF EXISTS offboarding_template_items;
DROP TABLE IF EXISTS access_checklists;
DROP TABLE IF EXISTS systems;
DROP TABLE IF EXISTS plan_items;
DROP TABLE IF EXISTS plans;
DROP TABLE IF EXISTS template_items;
DROP TABLE IF EXISTS templates;
DROP TABLE IF EXISTS quiz_attempts;
DROP TABLE IF EXISTS module_progress;
DROP TABLE IF EXISTS questions;
DROP TABLE IF EXISTS module_translations;
DROP TABLE IF EXISTS modules CASCADE;
DROP TABLE IF EXISTS sessions;
DROP TABLE IF EXISTS password_tokens CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS departments CASCADE;

CREATE TABLE departments (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    country TEXT NOT NULL,
    default_language TEXT NOT NULL
);

CREATE TABLE users (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    -- null indtil brugeren har valgt et password
    password_hash TEXT,
    role TEXT NOT NULL DEFAULT 'employee'
        CHECK (role IN ('employee', 'admin')), 
    department_id INTEGER NOT NULL REFERENCES departments(id),
    language TEXT NOT NULL,
    -- brugere slettes ikke ved offboarding, men får status offboarded
    status TEXT NOT NULL DEFAULT 'invited'
        CHECK (status IN ('invited', 'active', 'offboarded'))
);

--engangslinks til invitation og nulstilling af password
-- ON DELETE CASCADE: slettes brugeren, slettes brugerens tokens også.
CREATE TABLE password_tokens (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL UNIQUE,
    purpose TEXT NOT NULL CHECK (purpose IN ('invitation', 'reset')),
    expires_at TIMESTAMPTZ NOT NULL,
    used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- sessioner gemmes i databasen, så de kan slettes med det samme, når en bruger offboardes
CREATE TABLE sessions (
    sid VARCHAR NOT NULL PRIMARY KEY,
    sess JSON NOT NULL,
    expire TIMESTAMP(6) NOT NULL
);

-- index: en sorteret opslagstavle over expire, så databasen ikke skal læse hele tabellen
CREATE INDEX idx_sessions_expire ON sessions (expire);

CREATE TABLE modules (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    category TEXT NOT NULL,
    estimated_minutes INTEGER NOT NULL CHECK (estimated_minutes > 0),
    is_placeholder BOOLEAN NOT NULL DEFAULT false,
    department_id INTEGER REFERENCES departments(id)
);

--titel og indhold pr. sprog
-- sammensat primary key: et modul kan kun have en oversættelse pr sprog
-- JSONB: JSON gemt i et format, databasen kan søge i og tjekke.
CREATE TABLE module_translations(
    module_id INTEGER NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
    language TEXT NOT NULL, 
    title TEXT NOT NULL, 
    content_blocks JSONB NOT NULL DEFAULT '[]'
        CHECK (jsonb_typeof(content_blocks) = 'array'),
    PRIMARY KEY (module_id, language)
);

-- spørgsmålspulje
CREATE TABLE questions(
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    module_id INTEGER NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
    category TEXT NOT NULL,
    language TEXT NOT NULL,
    text TEXT NOT NULL,
    options JSONB NOT NULL CHECK (jsonb_typeof(options) = 'array'),
    correct_option INTEGER NOT NULL,
    explanation TEXT NOT NULL,
    section_ref TEXT,
    active BOOLEAN NOT NULL DEFAULT true,
    -- det rigtige svar skal pege på en mulighed i options
    CHECK (correct_option >= 0 AND correct_option < jsonb_array_length(options))
);

-- finder et modul spørgsmål på et bestemt sprog
CREATE INDEX idx_questions_module_language ON questions (module_id, language);

-- hvert forsøg gemmes som en ny række og overskrifter ikke det forrige
CREATE TABLE quiz_attempts(
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    module_id INTEGER NOT NULL REFERENCES modules(id),
    taken_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    score_percent INTEGER NOT NULL CHECK (score_percent BETWEEN 0 AND 100),
     answers JSONB NOT NULL
        CHECK (jsonb_typeof(answers) = 'array')
);

-- brugers forsøg på et bestemt modul
CREATE INDEX idx_quiz_attempts_user_module ON quiz_attempts (user_id, module_id);

--fremgangen hænger på brugeren og modulet og ikke på planen
-- current step er hvilket trin brugeren ernnået til
CREATE TABLE module_progress (
   user_id INTEGER NOT NULL REFERENCES users(id),
   module_id INTEGER NOT NULL REFERENCES modules(id),
   status TEXT NOT NULL DEFAULT 'not_started'
        CHECK (status IN ('not_started', 'in_progress', 'completed')),
    current_step INTEGER NOT NULL DEFAULT 0
        CHECK (current_step >= 0),
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    PRIMARY KEY (user_id, module_id),
    CHECK ((status = 'completed') = (completed_at IS NOT NULL))
);

--skabelon pr. jobrolle
CREATE TABLE templates (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name TEXT NOT NULL,
    job_role TEXT NOT NULL
        CHECK (job_role IN ('appointment_setter', 'salesperson')),
    department_id INTEGER REFERENCES departments(id),
    language TEXT NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

--modulerne i en skabelon og deres rækkefølge
-- et modul kan kun være i en skabelon en gang
CREATE TABLE template_items (
    template_id INTEGER NOT NULL REFERENCES templates(id) ON DELETE CASCADE,
    module_id INTEGER NOT NULL REFERENCES modules(id),
    position INTEGER NOT NULL CHECK (position >= 0),
    deadline_offset_days INTEGER CHECK (deadline_offset_days >= 0),
    PRIMARY KEY (template_id, module_id),
    UNIQUE (template_id, position)
);

-- hver medarbejder har en plan (unique)
-- template id viser hvilken skabelon plane er kopieret fra
CREATE TABLE plans (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id),
    template_id INTEGER NOT NULL REFERENCES templates(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- planens moduler er en kopi af skabelons, så ændringer i skabelonen ikke rammer rammer der allerede er i gang
CREATE TABLE plan_items (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    plan_id INTEGER NOT NULL REFERENCES plans(id) ON DELETE CASCADE,
    module_id INTEGER NOT NULL REFERENCES modules(id),
    position INTEGER NOT NULL CHECK (position >= 0),
    start_date DATE,
    deadline DATE,
    language TEXT NOT NULL,
    removed_at TIMESTAMPTZ
);

-- et modul kan kun være aktivt i en plan en gang
-- fjernede rækker tæller ikke med
-- så et modul kan tilføjes igen, efter det er fjernet
CREATE UNIQUE INDEX idx_plan_items_active_module
    ON plan_items (plan_id, module_id)
    WHERE removed_at IS NULL;

-- systemer som medarbejdere kan have adgang til
CREATE TABLE systems (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- unikt på navnet uden forskel på store og små bogstaver
CREATE UNIQUE INDEX idx_systems_name ON systems (lower(name));

--medarbejderens tjekliste over adgange
CREATE TABLE access_checklists (
    user_id INTEGER NOT NULL REFERENCES users(id),
    system_id INTEGER NOT NULL REFERENCES systems(id),
    has_access BOOLEAN NOT NULL DEFAULT false,
    checked_at TIMESTAMPTZ,
    reported_at TIMESTAMPTZ,
    PRIMARY KEY (user_id, system_id),
    CHECK (has_access = (checked_at IS NOT NULL))
);

-- Den faste offboarding-tjekliste, som kopieres til hver ny sag.
CREATE TABLE offboarding_template_items (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    category TEXT NOT NULL,
    text TEXT NOT NULL,
    position INTEGER NOT NULL CHECK (position >= 0),
    options JSONB NOT NULL DEFAULT '[]'
        CHECK (jsonb_typeof(options) = 'array'),
    translations JSONB NOT NULL DEFAULT '{}'
        CHECK (jsonb_typeof(translations) = 'object'),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- En offboarding-sag. Sagen er åben, så længe closed_at er NULL.
CREATE TABLE offboarding_cases (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    reason TEXT NOT NULL
        CHECK (reason IN ('leaving', 'role_change')),
    start_date DATE NOT NULL,
    created_by INTEGER NOT NULL REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    closed_at TIMESTAMPTZ,
    closed_by INTEGER REFERENCES users(id),
     -- Lukketidspunkt og hvem der lukkede, skal følges ad.
    CHECK ((closed_at IS NULL) = (closed_by IS NULL))
);

-- en bruger kan kun have en åben sag ad gangen.
CREATE UNIQUE INDEX idx_offboarding_items_open_case
    ON offboarding_cases (user_id)
    WHERE closed_at IS NULL;

-- Sagens opgaver er en kopi af skabelonen, så ændringer i skabelonen ikke rammer åbne sager.
CREATE TABLE offboarding_tasks (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    case_id INTEGER NOT NULL REFERENCES offboarding_cases(id) ON DELETE CASCADE,
    category TEXT NOT NULL,
    text TEXT NOT NULL,
    position INTEGER NOT NULL CHECK (position >= 0),
    options JSONB NOT NULL DEFAULT '[]'
        CHECK (jsonb_typeof(options) = 'array'),
    translations JSONB NOT NULL DEFAULT '{}'
        CHECK (jsonb_typeof(translations) = 'object'),
    status TEXT NOT NULL DEFAULT 'not_started'
        CHECK (status IN ('not_started', 'in_progress', 'done')),
    choice TEXT,
    assigned_to INTEGER REFERENCES users(id),
    receiving_colleague_id INTEGER REFERENCES users(id),
    done_by INTEGER REFERENCES users(id),
    done_at TIMESTAMPTZ,
    CHECK ((status = 'done') = (done_at IS NOT NULL)),
    CHECK ((done_at IS NULL) = (done_by IS NULL))
);

-- Finder hurtigt opgaverne i en sag.
CREATE INDEX idx_offboarding_tasks_case ON offboarding_tasks (case_id);
-- Finder hurtigt en ansvarligs opgaver på tværs af sager.
CREATE INDEX idx_offboarding_tasks_assigned ON offboarding_tasks (assigned_to);