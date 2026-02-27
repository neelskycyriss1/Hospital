-- ============================================================
-- V14: Department Treatment Plan Templates
-- ============================================================
-- Stores default treatment plan templates per department
-- Allows doctors to create treatment plans from department-specific templates

CREATE TABLE IF NOT EXISTS department_treatment_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    department_id UUID NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
    
    template_name VARCHAR(200) NOT NULL,
    diagnosis_pattern VARCHAR(500), -- Pattern or common diagnosis this template applies to
    treatment_approach TEXT NOT NULL,
    treatment_goals TEXT,
    procedures_planned TEXT,
    estimated_duration VARCHAR(100),
    
    -- Default milestones stored as JSONB for flexibility
    default_milestones JSONB, -- Array of milestone objects: [{name, description, targetDays, sequenceOrder}]
    
    -- Metadata
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_by UUID REFERENCES doctors(id),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX IF NOT EXISTS idx_dept_templates_department ON department_treatment_templates(department_id);
CREATE INDEX IF NOT EXISTS idx_dept_templates_active ON department_treatment_templates(is_active) WHERE is_active = TRUE;
CREATE INDEX IF NOT EXISTS idx_dept_templates_name ON department_treatment_templates(template_name);

COMMENT ON TABLE department_treatment_templates IS 'Default treatment plan templates organized by department';
COMMENT ON COLUMN department_treatment_templates.default_milestones IS 'JSONB array of milestone templates: [{"name": "Initial Assessment", "description": "...", "targetDays": 7, "sequenceOrder": 1}]';
