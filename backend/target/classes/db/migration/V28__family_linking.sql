CREATE TABLE IF NOT EXISTS family_links (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    primary_patient_id UUID NOT NULL REFERENCES patients(id),
    linked_patient_id UUID NOT NULL REFERENCES patients(id),
    relationship VARCHAR(50) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(primary_patient_id, linked_patient_id)
);

CREATE INDEX IF NOT EXISTS idx_family_links_primary ON family_links(primary_patient_id);
CREATE INDEX IF NOT EXISTS idx_family_links_linked ON family_links(linked_patient_id);
