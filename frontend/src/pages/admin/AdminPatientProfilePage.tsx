import { useParams, useNavigate } from 'react-router-dom';
import PatientProfile from '../doctor/PatientProfile';

/**
 * Admin route wrapper for 360° patient profile.
 * Route: /admin/patients/:patientId
 */
export default function AdminPatientProfilePage() {
  const { patientId } = useParams<{ patientId: string }>();
  const navigate = useNavigate();

  if (!patientId) {
    navigate('/admin/patients', { replace: true });
    return null;
  }

  return (
    <PatientProfile
      patientIdOverride={patientId}
      embedInTab
      onClose={() => navigate('/admin/patients')}
    />
  );
}
