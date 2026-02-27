-- ============================================================
-- V17: Seed Treatment Plan Templates for Departments
-- ============================================================
-- Provides default treatment plan templates for each department
-- Doctors can use these templates when creating patient treatment plans

-- General Medicine Templates
INSERT INTO department_treatment_templates (department_id, template_name, diagnosis_pattern, treatment_approach, treatment_goals, procedures_planned, estimated_duration, default_milestones, description, is_active)
SELECT d.id,
    'Fever Management Protocol',
    'Viral Fever, Bacterial Infection, Pyrexia',
    'Symptomatic treatment with antipyretics, adequate hydration, rest, and monitoring. Antibiotics if bacterial infection suspected.',
    'Reduce fever, identify underlying cause, prevent complications',
    'Blood tests, physical examination, medication administration',
    '5-7 days',
    '[{"name": "Initial Assessment", "description": "Complete blood count, vital signs monitoring", "targetDays": 1, "sequenceOrder": 1},
      {"name": "Treatment Initiation", "description": "Start antipyretics and supportive care", "targetDays": 2, "sequenceOrder": 2},
      {"name": "Follow-up Evaluation", "description": "Assess response to treatment", "targetDays": 4, "sequenceOrder": 3},
      {"name": "Recovery Confirmation", "description": "Confirm fever resolution and discharge", "targetDays": 7, "sequenceOrder": 4}]'::jsonb,
    'Standard protocol for managing fever of unknown origin',
    true
FROM departments d WHERE d.name = 'General Medicine';

INSERT INTO department_treatment_templates (department_id, template_name, diagnosis_pattern, treatment_approach, treatment_goals, procedures_planned, estimated_duration, default_milestones, description, is_active)
SELECT d.id,
    'Diabetes Care Plan',
    'Type 2 Diabetes Mellitus, Hyperglycemia',
    'Lifestyle modifications, oral hypoglycemics or insulin therapy, regular monitoring of blood glucose levels.',
    'Achieve target HbA1c < 7%, prevent complications, improve quality of life',
    'Fasting blood glucose, HbA1c, lipid profile, kidney function tests, eye examination',
    '3 months (ongoing)',
    '[{"name": "Baseline Assessment", "description": "Complete metabolic panel, HbA1c, lipid profile", "targetDays": 1, "sequenceOrder": 1},
      {"name": "Diet and Exercise Plan", "description": "Nutritionist consultation, exercise regimen", "targetDays": 7, "sequenceOrder": 2},
      {"name": "Medication Optimization", "description": "Adjust medications based on glucose levels", "targetDays": 30, "sequenceOrder": 3},
      {"name": "First Follow-up", "description": "Review glucose diary, adjust treatment", "targetDays": 45, "sequenceOrder": 4},
      {"name": "HbA1c Recheck", "description": "Assess 3-month glycemic control", "targetDays": 90, "sequenceOrder": 5}]'::jsonb,
    'Comprehensive diabetes management plan',
    true
FROM departments d WHERE d.name = 'General Medicine';

INSERT INTO department_treatment_templates (department_id, template_name, diagnosis_pattern, treatment_approach, treatment_goals, procedures_planned, estimated_duration, default_milestones, description, is_active)
SELECT d.id,
    'Hypertension Management',
    'Essential Hypertension, High Blood Pressure',
    'Lifestyle modifications, antihypertensive medications, regular BP monitoring, risk factor management.',
    'Achieve BP < 130/80 mmHg, prevent target organ damage',
    'BP monitoring, ECG, renal function tests, lipid profile',
    '2-3 months (ongoing)',
    '[{"name": "Initial Evaluation", "description": "Confirm diagnosis, assess cardiovascular risk", "targetDays": 1, "sequenceOrder": 1},
      {"name": "Lifestyle Counseling", "description": "DASH diet, sodium restriction, exercise", "targetDays": 7, "sequenceOrder": 2},
      {"name": "Medication Start", "description": "Initiate first-line antihypertensive", "targetDays": 14, "sequenceOrder": 3},
      {"name": "BP Control Assessment", "description": "Evaluate response, adjust if needed", "targetDays": 30, "sequenceOrder": 4},
      {"name": "Target Achievement", "description": "Confirm sustained BP control", "targetDays": 60, "sequenceOrder": 5}]'::jsonb,
    'Protocol for managing essential hypertension',
    true
FROM departments d WHERE d.name = 'General Medicine';

-- Cardiology Templates
INSERT INTO department_treatment_templates (department_id, template_name, diagnosis_pattern, treatment_approach, treatment_goals, procedures_planned, estimated_duration, default_milestones, description, is_active)
SELECT d.id,
    'Post-MI Recovery Program',
    'Acute Myocardial Infarction, Heart Attack, STEMI, NSTEMI',
    'Cardiac rehabilitation, dual antiplatelet therapy, statins, beta-blockers, ACE inhibitors, lifestyle modifications.',
    'Prevent reinfarction, restore cardiac function, improve exercise tolerance',
    'ECG monitoring, echocardiogram, cardiac enzymes, stress test, coronary angiography if needed',
    '12 weeks',
    '[{"name": "Acute Phase", "description": "Stabilization, medication initiation, risk stratification", "targetDays": 3, "sequenceOrder": 1},
      {"name": "Early Rehabilitation", "description": "Gradual mobilization, patient education", "targetDays": 7, "sequenceOrder": 2},
      {"name": "Outpatient Cardiac Rehab Start", "description": "Supervised exercise program begins", "targetDays": 14, "sequenceOrder": 3},
      {"name": "Exercise Progression", "description": "Increase exercise intensity gradually", "targetDays": 42, "sequenceOrder": 4},
      {"name": "Stress Test Evaluation", "description": "Assess functional capacity", "targetDays": 60, "sequenceOrder": 5},
      {"name": "Program Completion", "description": "Final assessment, long-term plan", "targetDays": 84, "sequenceOrder": 6}]'::jsonb,
    'Comprehensive post-myocardial infarction recovery protocol',
    true
FROM departments d WHERE d.name = 'Cardiology';

INSERT INTO department_treatment_templates (department_id, template_name, diagnosis_pattern, treatment_approach, treatment_goals, procedures_planned, estimated_duration, default_milestones, description, is_active)
SELECT d.id,
    'Heart Failure Management',
    'Congestive Heart Failure, CHF, Cardiomyopathy',
    'Diuretics, ACE inhibitors/ARBs, beta-blockers, aldosterone antagonists, fluid restriction, sodium restriction.',
    'Improve symptoms, reduce hospitalizations, improve ejection fraction',
    'Echocardiogram, BNP levels, chest X-ray, 6-minute walk test',
    '3 months (ongoing)',
    '[{"name": "Initial Assessment", "description": "Echo, BNP, functional class assessment", "targetDays": 1, "sequenceOrder": 1},
      {"name": "Medication Optimization", "description": "Titrate GDMT to target doses", "targetDays": 30, "sequenceOrder": 2},
      {"name": "Symptom Review", "description": "Assess NYHA class improvement", "targetDays": 45, "sequenceOrder": 3},
      {"name": "Echo Follow-up", "description": "Reassess EF and cardiac remodeling", "targetDays": 90, "sequenceOrder": 4}]'::jsonb,
    'Guideline-directed medical therapy for heart failure',
    true
FROM departments d WHERE d.name = 'Cardiology';

INSERT INTO department_treatment_templates (department_id, template_name, diagnosis_pattern, treatment_approach, treatment_goals, procedures_planned, estimated_duration, default_milestones, description, is_active)
SELECT d.id,
    'Arrhythmia Treatment Plan',
    'Atrial Fibrillation, SVT, Ventricular Arrhythmia',
    'Rate/rhythm control medications, anticoagulation if indicated, cardioversion, ablation referral if refractory.',
    'Control heart rate, restore sinus rhythm if possible, prevent stroke',
    'ECG, Holter monitoring, echocardiogram, electrophysiology study',
    '2-3 months',
    '[{"name": "Diagnosis Confirmation", "description": "ECG, Holter, thyroid function", "targetDays": 3, "sequenceOrder": 1},
      {"name": "Stroke Risk Assessment", "description": "CHA2DS2-VASc score, anticoagulation decision", "targetDays": 5, "sequenceOrder": 2},
      {"name": "Rate/Rhythm Control", "description": "Initiate appropriate therapy", "targetDays": 14, "sequenceOrder": 3},
      {"name": "Response Evaluation", "description": "Repeat Holter, symptom assessment", "targetDays": 45, "sequenceOrder": 4},
      {"name": "Long-term Plan", "description": "Ablation referral if needed, maintenance therapy", "targetDays": 90, "sequenceOrder": 5}]'::jsonb,
    'Management protocol for cardiac arrhythmias',
    true
FROM departments d WHERE d.name = 'Cardiology';

-- Orthopedics Templates
INSERT INTO department_treatment_templates (department_id, template_name, diagnosis_pattern, treatment_approach, treatment_goals, procedures_planned, estimated_duration, default_milestones, description, is_active)
SELECT d.id,
    'Fracture Recovery Protocol',
    'Bone Fracture, Simple Fracture, Compound Fracture',
    'Immobilization (cast/splint), pain management, calcium/vitamin D supplementation, physical therapy after healing.',
    'Achieve bone union, restore function, prevent complications',
    'X-ray imaging, cast application, physiotherapy, follow-up X-rays',
    '6-12 weeks',
    '[{"name": "Emergency Care", "description": "Pain control, immobilization, initial X-ray", "targetDays": 1, "sequenceOrder": 1},
      {"name": "Definitive Treatment", "description": "Cast/splint application or surgical fixation", "targetDays": 3, "sequenceOrder": 2},
      {"name": "First Follow-up", "description": "Check alignment, assess swelling", "targetDays": 14, "sequenceOrder": 3},
      {"name": "Healing Assessment", "description": "X-ray to confirm callus formation", "targetDays": 42, "sequenceOrder": 4},
      {"name": "Physiotherapy Start", "description": "Begin range of motion exercises", "targetDays": 56, "sequenceOrder": 5},
      {"name": "Full Recovery", "description": "Confirm union, full weight bearing", "targetDays": 84, "sequenceOrder": 6}]'::jsonb,
    'Standard fracture management and rehabilitation protocol',
    true
FROM departments d WHERE d.name = 'Orthopedics';

INSERT INTO department_treatment_templates (department_id, template_name, diagnosis_pattern, treatment_approach, treatment_goals, procedures_planned, estimated_duration, default_milestones, description, is_active)
SELECT d.id,
    'Joint Replacement Rehabilitation',
    'Total Knee Replacement, Total Hip Replacement, Arthroplasty',
    'Post-operative pain management, DVT prophylaxis, early mobilization, intensive physiotherapy.',
    'Restore joint function, achieve pain-free mobility, return to daily activities',
    'Surgery, physiotherapy, DVT prevention, wound care, follow-up X-rays',
    '12-16 weeks',
    '[{"name": "Post-Op Day 1", "description": "Pain control, DVT prophylaxis, first mobilization", "targetDays": 1, "sequenceOrder": 1},
      {"name": "Hospital Discharge", "description": "Achieve safe mobility for discharge", "targetDays": 5, "sequenceOrder": 2},
      {"name": "Wound Check", "description": "Suture removal, wound healing assessment", "targetDays": 14, "sequenceOrder": 3},
      {"name": "Physiotherapy Intensive", "description": "ROM exercises, strengthening", "targetDays": 42, "sequenceOrder": 4},
      {"name": "Functional Assessment", "description": "Evaluate gait, stair climbing", "targetDays": 84, "sequenceOrder": 5},
      {"name": "Final Review", "description": "X-ray, full functional assessment", "targetDays": 112, "sequenceOrder": 6}]'::jsonb,
    'Post-arthroplasty rehabilitation program',
    true
FROM departments d WHERE d.name = 'Orthopedics';

INSERT INTO department_treatment_templates (department_id, template_name, diagnosis_pattern, treatment_approach, treatment_goals, procedures_planned, estimated_duration, default_milestones, description, is_active)
SELECT d.id,
    'Spine Care Program',
    'Lower Back Pain, Herniated Disc, Sciatica, Spondylosis',
    'Conservative management with NSAIDs, muscle relaxants, physiotherapy, posture correction. Surgery if refractory.',
    'Relieve pain, improve mobility, prevent recurrence',
    'MRI spine, physiotherapy, epidural injections if needed',
    '6-8 weeks',
    '[{"name": "Initial Assessment", "description": "Clinical exam, MRI if indicated", "targetDays": 3, "sequenceOrder": 1},
      {"name": "Pain Management", "description": "Medications, activity modification", "targetDays": 7, "sequenceOrder": 2},
      {"name": "Physiotherapy Start", "description": "Core strengthening, flexibility exercises", "targetDays": 14, "sequenceOrder": 3},
      {"name": "Progress Review", "description": "Assess pain reduction, function", "targetDays": 28, "sequenceOrder": 4},
      {"name": "Maintenance Phase", "description": "Home exercise program, ergonomic advice", "targetDays": 56, "sequenceOrder": 5}]'::jsonb,
    'Conservative management of spinal conditions',
    true
FROM departments d WHERE d.name = 'Orthopedics';

-- Pediatrics Templates
INSERT INTO department_treatment_templates (department_id, template_name, diagnosis_pattern, treatment_approach, treatment_goals, procedures_planned, estimated_duration, default_milestones, description, is_active)
SELECT d.id,
    'Growth Monitoring Program',
    'Failure to Thrive, Growth Delay, Nutritional Deficiency',
    'Nutritional assessment, dietary supplementation, regular growth monitoring, treating underlying causes.',
    'Achieve age-appropriate growth, correct nutritional deficiencies',
    'Height/weight measurement, CBC, iron studies, thyroid function, dietary counseling',
    '6 months',
    '[{"name": "Baseline Assessment", "description": "Complete growth measurements, nutritional history", "targetDays": 1, "sequenceOrder": 1},
      {"name": "Laboratory Workup", "description": "CBC, iron, vitamin D, thyroid tests", "targetDays": 7, "sequenceOrder": 2},
      {"name": "Nutrition Plan", "description": "Dietitian consultation, supplement initiation", "targetDays": 14, "sequenceOrder": 3},
      {"name": "1-Month Review", "description": "Weight check, diet compliance", "targetDays": 30, "sequenceOrder": 4},
      {"name": "3-Month Assessment", "description": "Growth velocity evaluation", "targetDays": 90, "sequenceOrder": 5},
      {"name": "6-Month Completion", "description": "Full growth assessment, ongoing plan", "targetDays": 180, "sequenceOrder": 6}]'::jsonb,
    'Comprehensive pediatric growth monitoring and intervention',
    true
FROM departments d WHERE d.name = 'Pediatrics';

INSERT INTO department_treatment_templates (department_id, template_name, diagnosis_pattern, treatment_approach, treatment_goals, procedures_planned, estimated_duration, default_milestones, description, is_active)
SELECT d.id,
    'Vaccination Schedule',
    'Routine Immunization, Catch-up Vaccination',
    'Age-appropriate vaccinations as per national immunization schedule, documentation, adverse event monitoring.',
    'Complete immunization coverage, prevent vaccine-preventable diseases',
    'Vaccine administration, documentation, parent education',
    'Ongoing (birth to 18 years)',
    '[{"name": "Birth Vaccines", "description": "BCG, OPV-0, Hepatitis B birth dose", "targetDays": 1, "sequenceOrder": 1},
      {"name": "6-Week Vaccines", "description": "DPT-1, IPV-1, Hep B-2, Hib-1, Rotavirus-1, PCV-1", "targetDays": 42, "sequenceOrder": 2},
      {"name": "10-Week Vaccines", "description": "DPT-2, IPV-2, Hib-2, Rotavirus-2, PCV-2", "targetDays": 70, "sequenceOrder": 3},
      {"name": "14-Week Vaccines", "description": "DPT-3, IPV-3, Hib-3, Rotavirus-3, PCV-3", "targetDays": 98, "sequenceOrder": 4},
      {"name": "9-Month Vaccines", "description": "Measles-1, Vitamin A", "targetDays": 270, "sequenceOrder": 5},
      {"name": "12-Month Boosters", "description": "Hepatitis A, varicella if not given", "targetDays": 365, "sequenceOrder": 6}]'::jsonb,
    'Standard pediatric immunization schedule',
    true
FROM departments d WHERE d.name = 'Pediatrics';

INSERT INTO department_treatment_templates (department_id, template_name, diagnosis_pattern, treatment_approach, treatment_goals, procedures_planned, estimated_duration, default_milestones, description, is_active)
SELECT d.id,
    'Pediatric Asthma Management',
    'Childhood Asthma, Bronchial Asthma, Wheezing',
    'Inhaled corticosteroids, bronchodilators, trigger avoidance, action plan education.',
    'Achieve asthma control, minimize exacerbations, normal activity level',
    'Pulmonary function tests, allergy testing, spacer training, action plan',
    '3 months (ongoing)',
    '[{"name": "Diagnosis Confirmation", "description": "Clinical assessment, PFT if age appropriate", "targetDays": 1, "sequenceOrder": 1},
      {"name": "Treatment Initiation", "description": "Start controller medication, reliever training", "targetDays": 3, "sequenceOrder": 2},
      {"name": "Technique Check", "description": "Inhaler technique assessment, spacer use", "targetDays": 14, "sequenceOrder": 3},
      {"name": "Control Assessment", "description": "Symptom review, ACT score", "targetDays": 30, "sequenceOrder": 4},
      {"name": "Step Adjustment", "description": "Step up or down based on control", "targetDays": 90, "sequenceOrder": 5}]'::jsonb,
    'Stepwise approach to pediatric asthma management',
    true
FROM departments d WHERE d.name = 'Pediatrics';

-- Dermatology Templates
INSERT INTO department_treatment_templates (department_id, template_name, diagnosis_pattern, treatment_approach, treatment_goals, procedures_planned, estimated_duration, default_milestones, description, is_active)
SELECT d.id,
    'Acne Treatment Protocol',
    'Acne Vulgaris, Comedonal Acne, Inflammatory Acne',
    'Topical retinoids, benzoyl peroxide, antibiotics if moderate-severe, isotretinoin for severe cases.',
    'Clear skin, prevent scarring, improve self-esteem',
    'Skin assessment, topical treatments, oral medications if needed, follow-up photos',
    '12-16 weeks',
    '[{"name": "Initial Assessment", "description": "Grade severity, identify type, take baseline photos", "targetDays": 1, "sequenceOrder": 1},
      {"name": "Treatment Start", "description": "Initiate topical therapy, skincare routine", "targetDays": 3, "sequenceOrder": 2},
      {"name": "First Review", "description": "Assess tolerance, adjust if needed", "targetDays": 14, "sequenceOrder": 3},
      {"name": "Progress Check", "description": "50% improvement expected, step up if needed", "targetDays": 42, "sequenceOrder": 4},
      {"name": "Final Assessment", "description": "Compare with baseline, maintenance plan", "targetDays": 84, "sequenceOrder": 5}]'::jsonb,
    'Evidence-based acne management protocol',
    true
FROM departments d WHERE d.name = 'Dermatology';

INSERT INTO department_treatment_templates (department_id, template_name, diagnosis_pattern, treatment_approach, treatment_goals, procedures_planned, estimated_duration, default_milestones, description, is_active)
SELECT d.id,
    'Psoriasis Management Plan',
    'Plaque Psoriasis, Psoriatic Arthritis, Scalp Psoriasis',
    'Topical corticosteroids, vitamin D analogs, phototherapy, systemic agents for moderate-severe.',
    'Clear or minimal skin involvement, improve quality of life',
    'PASI scoring, topical treatments, phototherapy sessions, biologics if severe',
    '3-6 months',
    '[{"name": "Baseline Assessment", "description": "PASI score, quality of life assessment", "targetDays": 1, "sequenceOrder": 1},
      {"name": "Topical Therapy", "description": "Start topicals, moisturizers", "targetDays": 7, "sequenceOrder": 2},
      {"name": "Response Evaluation", "description": "Assess PASI reduction at 4 weeks", "targetDays": 28, "sequenceOrder": 3},
      {"name": "Phototherapy/Systemic", "description": "Add if inadequate response", "targetDays": 42, "sequenceOrder": 4},
      {"name": "Maintenance Phase", "description": "Long-term management plan", "targetDays": 90, "sequenceOrder": 5}]'::jsonb,
    'Comprehensive psoriasis treatment protocol',
    true
FROM departments d WHERE d.name = 'Dermatology';

INSERT INTO department_treatment_templates (department_id, template_name, diagnosis_pattern, treatment_approach, treatment_goals, procedures_planned, estimated_duration, default_milestones, description, is_active)
SELECT d.id,
    'Wound Care Protocol',
    'Chronic Wound, Diabetic Ulcer, Pressure Sore, Surgical Wound',
    'Wound debridement, appropriate dressings, infection control, underlying cause management.',
    'Complete wound healing, prevent infection, minimize scarring',
    'Wound assessment, debridement, culture if infected, regular dressing changes',
    '4-8 weeks',
    '[{"name": "Initial Assessment", "description": "Wound measurement, photo documentation, culture", "targetDays": 1, "sequenceOrder": 1},
      {"name": "Debridement", "description": "Remove necrotic tissue if present", "targetDays": 3, "sequenceOrder": 2},
      {"name": "Weekly Review", "description": "Assess granulation, change dressing type if needed", "targetDays": 7, "sequenceOrder": 3},
      {"name": "Progress Evaluation", "description": "Measure wound size reduction", "targetDays": 21, "sequenceOrder": 4},
      {"name": "Healing Confirmation", "description": "Complete epithelialization", "targetDays": 56, "sequenceOrder": 5}]'::jsonb,
    'Systematic approach to wound healing',
    true
FROM departments d WHERE d.name = 'Dermatology';

-- Dental Templates (added in V4)
INSERT INTO department_treatment_templates (department_id, template_name, diagnosis_pattern, treatment_approach, treatment_goals, procedures_planned, estimated_duration, default_milestones, description, is_active)
SELECT d.id,
    'Root Canal Treatment Recovery',
    'Pulpitis, Periapical Abscess, Tooth Infection',
    'Root canal therapy, temporary filling, permanent restoration, antibiotics if infection present.',
    'Eliminate infection, preserve tooth, restore function',
    'X-ray, root canal procedure, crown placement',
    '2-4 weeks',
    '[{"name": "Diagnosis", "description": "X-ray, vitality testing, treatment planning", "targetDays": 1, "sequenceOrder": 1},
      {"name": "RCT Procedure", "description": "Canal cleaning, shaping, obturation", "targetDays": 3, "sequenceOrder": 2},
      {"name": "Post-Op Review", "description": "Assess healing, pain resolution", "targetDays": 7, "sequenceOrder": 3},
      {"name": "Permanent Restoration", "description": "Crown or filling placement", "targetDays": 21, "sequenceOrder": 4}]'::jsonb,
    'Root canal treatment and restoration protocol',
    true
FROM departments d WHERE d.name = 'Dental';

INSERT INTO department_treatment_templates (department_id, template_name, diagnosis_pattern, treatment_approach, treatment_goals, procedures_planned, estimated_duration, default_milestones, description, is_active)
SELECT d.id,
    'Dental Implant Care Plan',
    'Missing Tooth, Edentulous Area, Tooth Loss',
    'Implant placement, osseointegration period, abutment and crown placement.',
    'Replace missing tooth, restore chewing function, improve aesthetics',
    'CT scan, implant surgery, healing abutment, final crown',
    '4-6 months',
    '[{"name": "Pre-Surgical Planning", "description": "CT scan, treatment planning, bone assessment", "targetDays": 7, "sequenceOrder": 1},
      {"name": "Implant Placement", "description": "Surgical implant insertion", "targetDays": 14, "sequenceOrder": 2},
      {"name": "Suture Removal", "description": "10-14 days post surgery", "targetDays": 28, "sequenceOrder": 3},
      {"name": "Osseointegration Check", "description": "X-ray to confirm bone integration", "targetDays": 90, "sequenceOrder": 4},
      {"name": "Abutment Placement", "description": "Healing abutment or final abutment", "targetDays": 120, "sequenceOrder": 5},
      {"name": "Final Crown", "description": "Impression and crown delivery", "targetDays": 150, "sequenceOrder": 6}]'::jsonb,
    'Complete dental implant treatment protocol',
    true
FROM departments d WHERE d.name = 'Dental';

INSERT INTO department_treatment_templates (department_id, template_name, diagnosis_pattern, treatment_approach, treatment_goals, procedures_planned, estimated_duration, default_milestones, description, is_active)
SELECT d.id,
    'Orthodontic Treatment Plan',
    'Malocclusion, Crooked Teeth, Overbite, Underbite',
    'Braces or clear aligners, regular adjustments, retainer after treatment.',
    'Achieve proper alignment, improve bite, enhance smile aesthetics',
    'Records (X-rays, photos, impressions), braces/aligner fitting, monthly adjustments',
    '18-24 months',
    '[{"name": "Initial Records", "description": "X-rays, photos, impressions, treatment plan", "targetDays": 7, "sequenceOrder": 1},
      {"name": "Appliance Placement", "description": "Braces bonding or first aligner set", "targetDays": 14, "sequenceOrder": 2},
      {"name": "Early Alignment", "description": "First major adjustment phase", "targetDays": 90, "sequenceOrder": 3},
      {"name": "Mid-Treatment Review", "description": "Progress assessment, plan adjustment", "targetDays": 270, "sequenceOrder": 4},
      {"name": "Finishing Phase", "description": "Fine-tuning alignment", "targetDays": 540, "sequenceOrder": 5},
      {"name": "Debonding/Retainer", "description": "Remove appliances, fit retainers", "targetDays": 720, "sequenceOrder": 6}]'::jsonb,
    'Comprehensive orthodontic treatment protocol',
    true
FROM departments d WHERE d.name = 'Dental';

-- Add templates for Neurology
INSERT INTO department_treatment_templates (department_id, template_name, diagnosis_pattern, treatment_approach, treatment_goals, procedures_planned, estimated_duration, default_milestones, description, is_active)
SELECT d.id,
    'Migraine Management Plan',
    'Migraine, Chronic Headache, Tension Headache',
    'Acute treatment with triptans/NSAIDs, preventive medications if frequent, lifestyle modifications.',
    'Reduce frequency and severity, improve quality of life',
    'Headache diary, MRI if indicated, medication trials',
    '3 months',
    '[{"name": "Diagnosis", "description": "Headache history, rule out secondary causes", "targetDays": 1, "sequenceOrder": 1},
      {"name": "Acute Treatment Trial", "description": "Optimize acute medications", "targetDays": 14, "sequenceOrder": 2},
      {"name": "Preventive Start", "description": "If >4 headaches/month, start preventive", "targetDays": 30, "sequenceOrder": 3},
      {"name": "Response Assessment", "description": "Review headache diary, adjust treatment", "targetDays": 60, "sequenceOrder": 4},
      {"name": "Maintenance Plan", "description": "Long-term management strategy", "targetDays": 90, "sequenceOrder": 5}]'::jsonb,
    'Evidence-based migraine management protocol',
    true
FROM departments d WHERE d.name = 'Neurology';

-- Add templates for ENT
INSERT INTO department_treatment_templates (department_id, template_name, diagnosis_pattern, treatment_approach, treatment_goals, procedures_planned, estimated_duration, default_milestones, description, is_active)
SELECT d.id,
    'Chronic Sinusitis Treatment',
    'Chronic Rhinosinusitis, Nasal Polyps, Sinusitis',
    'Nasal corticosteroids, saline irrigation, antibiotics if bacterial, surgery if refractory.',
    'Relieve symptoms, restore sinus drainage, improve quality of life',
    'Nasal endoscopy, CT sinuses, medical management, FESS if needed',
    '8-12 weeks',
    '[{"name": "Initial Assessment", "description": "Endoscopy, symptom scoring, CT if indicated", "targetDays": 3, "sequenceOrder": 1},
      {"name": "Medical Treatment", "description": "Nasal steroids, saline rinse, antibiotics", "targetDays": 7, "sequenceOrder": 2},
      {"name": "4-Week Review", "description": "Assess symptom improvement", "targetDays": 28, "sequenceOrder": 3},
      {"name": "Treatment Escalation", "description": "Add oral steroids or consider surgery", "targetDays": 56, "sequenceOrder": 4},
      {"name": "Final Assessment", "description": "Determine need for surgical intervention", "targetDays": 84, "sequenceOrder": 5}]'::jsonb,
    'Stepwise management of chronic sinusitis',
    true
FROM departments d WHERE d.name = 'ENT';

COMMENT ON TABLE department_treatment_templates IS 'Treatment plan templates seeded with V17 migration - provides default templates for each department';
