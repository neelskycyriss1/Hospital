import { useEffect, useState } from 'react';
import { adminService, HospitalSetting } from '../../services/adminService';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const CATEGORIES = ['GENERAL', 'PRICING', 'DISCOUNT', 'TAX', 'NOTIFICATION'];

export default function HospitalSettings() {
  const [settings, setSettings] = useState<HospitalSetting[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeCategory, setActiveCategory] = useState('GENERAL');
  const [editedValues, setEditedValues] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const data = await adminService.getAllSettings();
      setSettings(data);
      // Initialize edited values
      const values: Record<string, string> = {};
      data.forEach((s) => (values[s.settingKey] = s.settingValue));
      setEditedValues(values);
    } catch (error) {
      console.error('Failed to fetch settings:', error);
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleValueChange = (key: string, value: string) => {
    setEditedValues((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const changedSettings = settings
        .filter((s) => editedValues[s.settingKey] !== s.settingValue)
        .map((s) => ({
          settingKey: s.settingKey,
          settingValue: editedValues[s.settingKey],
        }));

      if (changedSettings.length === 0) {
        toast('No changes to save');
        return;
      }

      await adminService.updateSettings(changedSettings);
      toast.success('Settings saved successfully');
      fetchSettings();
    } catch (error) {
      console.error('Failed to save settings:', error);
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const getCategorySettings = () => {
    return settings.filter((s) => s.category === activeCategory);
  };

  const formatLabel = (key: string): string => {
    return key
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };

  const renderInput = (setting: HospitalSetting) => {
    const value = editedValues[setting.settingKey] || '';
    const isChanged = value !== setting.settingValue;

    if (setting.settingType === 'BOOLEAN') {
      return (
        <select
          value={value}
          onChange={(e) => handleValueChange(setting.settingKey, e.target.value)}
          className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 ${
            isChanged ? 'border-yellow-400 bg-yellow-50' : 'border-gray-300'
          }`}
        >
          <option value="true">Yes</option>
          <option value="false">No</option>
        </select>
      );
    }

    if (setting.settingType === 'NUMBER') {
      return (
        <input
          type="number"
          value={value}
          onChange={(e) => handleValueChange(setting.settingKey, e.target.value)}
          className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 ${
            isChanged ? 'border-yellow-400 bg-yellow-50' : 'border-gray-300'
          }`}
        />
      );
    }

    return (
      <input
        type="text"
        value={value}
        onChange={(e) => handleValueChange(setting.settingKey, e.target.value)}
        className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 ${
          isChanged ? 'border-yellow-400 bg-yellow-50' : 'border-gray-300'
        }`}
      />
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Hospital Settings</h1>
        <Button onClick={handleSave} disabled={saving}>
          {saving ? <LoadingSpinner size="sm" /> : 'Save Changes'}
        </Button>
      </div>

      {/* Category Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeCategory === category
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {category}
            </button>
          ))}
        </nav>
      </div>

      {/* Settings Form */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {getCategorySettings().map((setting) => (
            <div key={setting.id}>
              <label className="block text-sm font-medium text-gray-700">
                {formatLabel(setting.settingKey)}
                {setting.settingType === 'NUMBER' && activeCategory === 'PRICING' && (
                  <span className="text-gray-400 ml-1">(INR)</span>
                )}
                {setting.settingType === 'NUMBER' && activeCategory === 'DISCOUNT' && (
                  <span className="text-gray-400 ml-1">(%)</span>
                )}
              </label>
              {renderInput(setting)}
              {setting.description && (
                <p className="mt-1 text-sm text-gray-500">{setting.description}</p>
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* Quick Reference */}
      {activeCategory === 'PRICING' && (
        <Card title="Pricing Information">
          <div className="text-sm text-gray-600 space-y-2">
            <p>
              <strong>Default Consultation Fee:</strong> Applied to new doctors when created.
            </p>
            <p>
              <strong>Emergency Consultation Fee:</strong> Higher rate for emergency visits.
            </p>
            <p>
              <strong>Follow-up Consultation Fee:</strong> Reduced rate for return visits.
            </p>
          </div>
        </Card>
      )}

      {activeCategory === 'DISCOUNT' && (
        <Card title="Discount Information">
          <div className="text-sm text-gray-600 space-y-2">
            <p>
              <strong>Senior Citizen:</strong> Automatically applied for patients 65+ years.
            </p>
            <p>
              <strong>Child Discount:</strong> Applied for patients under 12 years.
            </p>
            <p>
              <strong>Follow-up Discount:</strong> Applied when booking a follow-up within the
              treatment plan.
            </p>
            <p>
              <strong>Bulk Lab Test:</strong> Applied when ordering 5 or more lab tests.
            </p>
          </div>
        </Card>
      )}

      {activeCategory === 'TAX' && (
        <Card title="Tax Information">
          <div className="text-sm text-gray-600 space-y-2">
            <p>
              <strong>GST Rate:</strong> The percentage of GST applied to all billable services.
            </p>
            <p>
              <strong>GST Applicable:</strong> Toggle to enable/disable GST on invoices.
            </p>
            <p>
              <strong>GST Registration Number:</strong> Your hospital&apos;s GSTIN displayed on invoices.
            </p>
          </div>
        </Card>
      )}

      {activeCategory === 'NOTIFICATION' && (
        <Card title="Notification Information">
          <div className="text-sm text-gray-600 space-y-2">
            <p>Toggle various notification channels for patient communication.</p>
            <p>
              <strong>Appointment Reminder:</strong> Hours before appointment to send reminder
              notifications.
            </p>
          </div>
        </Card>
      )}
    </div>
  );
}
