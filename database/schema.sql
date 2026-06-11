CREATE TABLE Programs (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    budget NUMERIC(15, 2),
    target_impact_metric VARCHAR(255)
);

CREATE TABLE Field_Activities (
    id SERIAL PRIMARY KEY,
    program_id INT REFERENCES Programs(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    location VARCHAR(255),
    cost NUMERIC(15, 2),
    beneficiaries_reached INT
);

CREATE TABLE Demographics (
    id SERIAL PRIMARY KEY,
    activity_id INT REFERENCES Field_Activities(id) ON DELETE CASCADE,
    age_group VARCHAR(50),
    gender VARCHAR(50)
);

CREATE TABLE Outcomes (
    id SERIAL PRIMARY KEY,
    program_id INT REFERENCES Programs(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    actual_lives_changed INT,
    metric_type VARCHAR(255)
);
