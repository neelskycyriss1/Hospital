import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { departmentService } from '../../services/departmentService';
import { doctorService } from '../../services/doctorService';
import { appointmentService } from '../../services/appointmentService';
import { Department, Doctor, TimeSlot } from '../../types';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function BookAppointment() {
  const navigate = useNavigate();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);

  const [selectedDepartment, setSelectedDepartment] = useState<string>('');
  const [selectedDoctor, setSelectedDoctor] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);

  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const data = await departmentService.getAllDepartments();
        setDepartments(data);
      } catch (error) {
        toast.error('Failed to load departments');
      } finally {
        setLoading(false);
      }
    };

    fetchDepartments();
  }, []);

  useEffect(() => {
    if (selectedDepartment) {
      const fetchDoctors = async () => {
        try {
          const data = await doctorService.getDoctorsByDepartment(selectedDepartment);
          setDoctors(data);
          setSelectedDoctor('');
          setTimeSlots([]);
          setSelectedSlot(null);
        } catch (error) {
          toast.error('Failed to load doctors');
        }
      };

      fetchDoctors();
    }
  }, [selectedDepartment]);

  useEffect(() => {
    if (selectedDoctor && selectedDate) {
      const fetchSlots = async () => {
        try {
          const data = await doctorService.getAvailableSlots(selectedDoctor, selectedDate);
          setTimeSlots(data);
          setSelectedSlot(null);
        } catch (error) {
          toast.error('Failed to load time slots');
        }
      };

      fetchSlots();
    }
  }, [selectedDoctor, selectedDate]);

  const handleBooking = async () => {
    if (!selectedDoctor || !selectedDate || !selectedSlot) {
      toast.error('Please select all required fields');
      return;
    }

    setBooking(true);
    try {
      await appointmentService.bookAppointment({
        doctorId: selectedDoctor,
        appointmentDate: selectedDate,
        startTime: selectedSlot.startTime,
        timeSlotId: selectedSlot.id,
      });
      toast.success('Appointment booked successfully!');
      navigate('/patient/appointments');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to book appointment');
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const selectedDoctorDetails = doctors.find((d) => d.id === selectedDoctor);
  // If user logs in at 21:30 or later, don't allow selecting today (no bookable slots left)
  const now = new Date();
  const isLateEvening = now.getHours() > 21 || (now.getHours() === 21 && now.getMinutes() >= 30);
  const minBookingDate = (() => {
    const today = new Date().toISOString().split('T')[0];
    if (isLateEvening) {
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      return tomorrow.toISOString().split('T')[0];
    }
    return today;
  })();
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Book an Appointment</h1>

      {/* Department Selection */}
      <Card title="Select Department">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {departments.map((dept) => (
            <button
              key={dept.id}
              onClick={() => setSelectedDepartment(dept.id)}
              className={`p-4 rounded-lg border-2 text-left transition-colors ${
                selectedDepartment === dept.id
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <p className="font-medium text-gray-900">{dept.name}</p>
              <p className="text-sm text-gray-500">{dept.doctorCount} doctors</p>
            </button>
          ))}
        </div>
      </Card>

      {/* Doctor Selection */}
      {selectedDepartment && (
        <Card title="Select Doctor">
          {doctors.length === 0 ? (
            <p className="text-gray-500">No doctors available in this department</p>
          ) : (
            <div className="space-y-3">
              {doctors.map((doctor) => (
                <button
                  key={doctor.id}
                  onClick={() => setSelectedDoctor(doctor.id)}
                  className={`w-full p-4 rounded-lg border-2 text-left transition-colors ${
                    selectedDoctor === doctor.id
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-gray-900">
                        Dr. {doctor.firstName} {doctor.lastName}
                      </p>
                      <p className="text-sm text-gray-500">{doctor.specialization}</p>
                      <p className="text-sm text-gray-500">{doctor.qualification}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-primary-600">
                        Rs. {doctor.consultationFee}
                      </p>
                      <p className="text-sm text-gray-500">
                        {doctor.avgConsultationTimeMinutes} min
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Date Selection */}
      {selectedDoctor && (
        <Card title="Select Date">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            min={minBookingDate}
            className="input"
          />
        </Card>
      )}

      {/* Time Slot Selection */}
      {selectedDate && (
        <Card title="Select Time Slot">
          {timeSlots.length === 0 ? (
            <p className="text-gray-500">No available slots for this date</p>
          ) : (
            <div className="grid grid-cols-3 md:grid-cols-4 gap-2">
              {timeSlots.map((slot) => (
                <button
                  key={slot.id}
                  onClick={() => setSelectedSlot(slot)}
                  disabled={!slot.isAvailable}
                  className={`p-2 rounded-lg text-center transition-colors ${
                    selectedSlot?.id === slot.id
                      ? 'bg-primary-500 text-white'
                      : slot.isAvailable
                      ? 'bg-gray-100 hover:bg-gray-200'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  {slot.startTime}
                </button>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Booking Summary */}
      {selectedSlot && selectedDoctorDetails && (
        <Card title="Booking Summary">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Doctor</span>
              <span className="font-medium">Dr. {selectedDoctorDetails.firstName} {selectedDoctorDetails.lastName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Department</span>
              <span className="font-medium">{selectedDoctorDetails.departmentName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Date</span>
              <span className="font-medium">{selectedDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Time</span>
              <span className="font-medium">{selectedSlot.startTime} - {selectedSlot.endTime}</span>
            </div>
            <div className="flex justify-between pt-2 border-t">
              <span className="text-gray-500">Consultation Fee</span>
              <span className="font-bold text-primary-600">Rs. {selectedDoctorDetails.consultationFee}</span>
            </div>
          </div>

          <Button
            onClick={handleBooking}
            loading={booking}
            className="w-full mt-4"
          >
            Confirm Booking
          </Button>
        </Card>
      )}
    </div>
  );
}
