-- Patient card data: stores doctor's typed/drawn content per patient (JSON: pages with canvasData + text)
CREATE TABLE IF NOT EXISTS patient_card_data (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ,

    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    content TEXT,

    UNIQUE(patient_id)
);

CREATE INDEX IF NOT EXISTS idx_patient_card_data_patient_id ON patient_card_data(patient_id);
