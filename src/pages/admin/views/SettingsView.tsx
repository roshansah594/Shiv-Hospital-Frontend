import React, { useEffect, useState } from 'react';
import { Settings, Save, CheckCircle, Lock, ShieldCheck, AlertCircle } from 'lucide-react';
import type { HospitalSettings } from '../../../api/settings';
import { authApi } from '../../../api/auth';

interface SettingsViewProps {
  settings: HospitalSettings;
  onSaveSettings: (settings: HospitalSettings) => Promise<void>;
}

const PRESET_TIMEZONES = [
  'Asia/Kolkata (IST +5:30)',
  'Asia/Kathmandu (NPT +5:45)',
  'UTC (+0:00)',
  'Asia/Dubai (GST +4:00)',
  'Europe/London (GMT/BST)',
  'America/New_York (EST/EDT)',
];

const PRESET_CURRENCIES = [
  'INR (₹)',
  'NPR (Rs.)',
  'USD ($)',
  'EUR (€)',
  'GBP (£)',
  'AED (د.إ)',
];

export const SettingsView: React.FC<SettingsViewProps> = ({ settings, onSaveSettings }) => {
  const [form, setForm] = useState<HospitalSettings>({ ...settings });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState('');

  // Custom timezone / currency mode when user picks "Custom..." or value isn't in presets
  const [customTz, setCustomTz] = useState(
    Boolean(settings.timezone && !PRESET_TIMEZONES.includes(settings.timezone))
  );
  const [customCurrency, setCustomCurrency] = useState(
    Boolean(settings.currency && !PRESET_CURRENCIES.includes(settings.currency))
  );

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwdChanging, setPwdChanging] = useState(false);
  const [pwdSuccess, setPwdSuccess] = useState('');
  const [pwdError, setPwdError] = useState('');

  useEffect(() => {
    setForm({ ...settings });
    setCustomTz(Boolean(settings.timezone && !PRESET_TIMEZONES.includes(settings.timezone)));
    setCustomCurrency(Boolean(settings.currency && !PRESET_CURRENCIES.includes(settings.currency)));
  }, [settings]);

  const handleChange = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
    setSaveError('');
  };

  const handleBedCapacityChange = (raw: string) => {
    // Allow clearing while typing, strip negative signs/decimals so bed capacity never goes negative
    const digitsOnly = raw.replace(/[^\d]/g, '');
    handleChange('bed_capacity_configured', digitsOnly);
  };

  const handleTaxRateChange = (raw: string) => {
    if (raw === '') {
      handleChange('tax_rate_percent', '');
      return;
    }
    const parsed = Number(raw);
    if (Number.isNaN(parsed) || parsed < 0 || parsed > 100) return;
    handleChange('tax_rate_percent', raw);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError('');
    setSaved(false);

    if (!form.hospital_name?.trim()) {
      setSaveError('Hospital Legal Name is required.');
      return;
    }
    if (!form.timezone?.trim()) {
      setSaveError('Please select or enter a valid Timezone.');
      return;
    }
    if (!form.currency?.trim()) {
      setSaveError('Please select or enter a valid Billing Currency.');
      return;
    }
    const taxRate = Number(form.tax_rate_percent ?? '0');
    if (form.tax_rate_percent === '' || !Number.isFinite(taxRate) || taxRate < 0 || taxRate > 100) {
      setSaveError('Statutory Tax Rate must be between 0% and 100%.');
      return;
    }
    const bedCapacity = Number(form.bed_capacity_configured ?? '');
    if (!form.bed_capacity_configured || !Number.isInteger(bedCapacity) || bedCapacity < 1) {
      setSaveError('Configured Bed Capacity must be a positive whole number (at least 1).');
      return;
    }

    setSaving(true);
    try {
      await onSaveSettings({
        ...form,
        bed_capacity_configured: String(bedCapacity),
        tax_rate_percent: String(taxRate),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3500);
    } catch (err: any) {
      setSaveError(
        err?.message || 'Unable to save hospital settings. Please verify the backend server is reachable and try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdError('');
    setPwdSuccess('');

    if (!currentPassword) {
      setPwdError('Please enter your current administrator password.');
      return;
    }
    if (newPassword.length < 8) {
      setPwdError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwdError('New passwords do not match.');
      return;
    }

    setPwdChanging(true);
    try {
      const res = await authApi.changePassword(currentPassword, newPassword);
      setPwdSuccess(res.message || 'Administrator password updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setPwdError(err?.message || 'Failed to update password. Please check your current password.');
    } finally {
      setPwdChanging(false);
    }
  };

  const currentTz = form.timezone ?? 'Asia/Kolkata (IST +5:30)';
  const currentCurrency = form.currency ?? 'INR (₹)';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Settings size={22} color="var(--brand-teal)" />
          Hospital Configuration &amp; Master Settings
        </h3>
        <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--gray-500)' }}>
          Institution profile, emergency hotlines, localization, operational capacity, and security parameters
        </p>
      </div>

      {saved && (
        <div className="alert alert-success" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CheckCircle size={16} /> Hospital settings saved and synchronized with MySQL successfully!
        </div>
      )}

      {saveError && (
        <div className="alert alert-danger" role="alert" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertCircle size={16} /> <span>{saveError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="card" style={{ padding: '28px', border: '1px solid var(--gray-200)', background: '#fff', display: 'flex', flexDirection: 'column', gap: '18px' }}>
        <h4 style={{ margin: 0, color: 'var(--gray-900)' }}>General Hospital Profile</h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px' }}>
          <div className="form-group">
            <label>Hospital Legal Name *</label>
            <input className="input" required value={form.hospital_name ?? ''} onChange={(e) => handleChange('hospital_name', e.target.value)} />
          </div>
          <div className="form-group">
            <label>Registration / License Number</label>
            <input className="input" value={form.registration_number ?? ''} onChange={(e) => handleChange('registration_number', e.target.value)} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
          <div className="form-group">
            <label>Public Reception Phone</label>
            <input className="input" value={form.contact_phone ?? ''} onChange={(e) => handleChange('contact_phone', e.target.value)} />
          </div>
          <div className="form-group">
            <label>24/7 Emergency Hotline</label>
            <input className="input" value={form.emergency_hotline ?? ''} onChange={(e) => handleChange('emergency_hotline', e.target.value)} />
          </div>
          <div className="form-group">
            <label>Official Contact Email</label>
            <input type="email" className="input" value={form.contact_email ?? ''} onChange={(e) => handleChange('contact_email', e.target.value)} />
          </div>
        </div>

        <div className="form-group">
          <label>Campus Physical Address</label>
          <input className="input" value={form.address ?? ''} onChange={(e) => handleChange('address', e.target.value)} />
        </div>

        <hr style={{ border: 'none', borderTop: '1px solid var(--gray-200)', margin: '10px 0' }} />

        <h4 style={{ margin: 0, color: 'var(--gray-900)' }}>Localization &amp; Operational Capacity</h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
          <div className="form-group">
            <label>Timezone *</label>
            <select
              className="input"
              value={customTz ? '__CUSTOM__' : PRESET_TIMEZONES.includes(currentTz) ? currentTz : '__CUSTOM__'}
              onChange={(e) => {
                if (e.target.value === '__CUSTOM__') {
                  setCustomTz(true);
                  handleChange('timezone', '');
                } else {
                  setCustomTz(false);
                  handleChange('timezone', e.target.value);
                }
              }}
            >
              {PRESET_TIMEZONES.map((tz) => (
                <option key={tz} value={tz}>{tz}</option>
              ))}
              <option value="__CUSTOM__">Custom Timezone...</option>
            </select>
            {(customTz || (!PRESET_TIMEZONES.includes(currentTz) && currentTz !== '')) && (
              <input
                className="input"
                style={{ marginTop: '8px' }}
                placeholder="Enter custom timezone (e.g. Asia/Singapore)"
                value={form.timezone ?? ''}
                onChange={(e) => handleChange('timezone', e.target.value)}
              />
            )}
          </div>

          <div className="form-group">
            <label>Billing Currency *</label>
            <select
              className="input"
              value={customCurrency ? '__CUSTOM__' : PRESET_CURRENCIES.includes(currentCurrency) ? currentCurrency : '__CUSTOM__'}
              onChange={(e) => {
                if (e.target.value === '__CUSTOM__') {
                  setCustomCurrency(true);
                  handleChange('currency', '');
                } else {
                  setCustomCurrency(false);
                  handleChange('currency', e.target.value);
                }
              }}
            >
              {PRESET_CURRENCIES.map((cur) => (
                <option key={cur} value={cur}>{cur}</option>
              ))}
              <option value="__CUSTOM__">Custom Currency...</option>
            </select>
            {(customCurrency || (!PRESET_CURRENCIES.includes(currentCurrency) && currentCurrency !== '')) && (
              <input
                className="input"
                style={{ marginTop: '8px' }}
                placeholder="Enter currency (e.g. SGD ($))"
                value={form.currency ?? ''}
                onChange={(e) => handleChange('currency', e.target.value)}
              />
            )}
          </div>

          <div className="form-group">
            <label>Statutory Tax Rate (%) *</label>
            <input
              type="number"
              min={0}
              max={100}
              step="0.01"
              className="input"
              value={form.tax_rate_percent ?? '5'}
              onChange={(e) => handleTaxRateChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === '-' || e.key === 'e' || e.key === 'E') e.preventDefault();
              }}
            />
          </div>

          <div className="form-group">
            <label>Configured Bed Capacity *</label>
            <input
              type="number"
              min={1}
              step={1}
              className="input"
              value={form.bed_capacity_configured ?? '40'}
              onChange={(e) => handleBedCapacityChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === '-' || e.key === '+' || e.key === '.' || e.key === 'e' || e.key === 'E') e.preventDefault();
              }}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
          <div className="form-group">
            <label>OPD Working Hours</label>
            <input
              className="input"
              placeholder="e.g. 08:00 AM - 08:00 PM"
              value={form.opd_working_hours ?? ''}
              onChange={(e) => handleChange('opd_working_hours', e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Emergency (ER) Status</label>
            <select
              className="input"
              value={form.er_status ?? '24/7 Operational'}
              onChange={(e) => handleChange('er_status', e.target.value)}
            >
              <option value="24/7 Operational">24/7 Operational</option>
              <option value="24/7 Fully Operational">24/7 Fully Operational</option>
              <option value="High Capacity Alert">High Capacity Alert</option>
              <option value="Scheduled Maintenance">Scheduled Maintenance</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '14px' }}>
          <button type="submit" disabled={saving} className="btn btn-primary" style={{ padding: '10px 24px' }}>
            <Save size={16} /> {saving ? 'Saving...' : 'Save Configuration'}
          </button>
        </div>
      </form>

      {/* Account Security & Password Change */}
      <form onSubmit={handlePasswordChange} className="card" style={{ padding: '28px', border: '1px solid var(--gray-200)', background: '#fff', display: 'flex', flexDirection: 'column', gap: '18px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--brand-teal-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--brand-teal)' }}>
            <Lock size={18} />
          </div>
          <div>
            <h4 style={{ margin: 0, color: 'var(--gray-900)' }}>Administrator Account Security</h4>
            <p style={{ margin: '2px 0 0', fontSize: '13px', color: 'var(--gray-500)' }}>
              Change your login password and enforce cryptographic hash updates
            </p>
          </div>
        </div>

        {pwdSuccess && (
          <div className="alert alert-success" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle size={16} /> {pwdSuccess}
          </div>
        )}

        {pwdError && (
          <div className="alert alert-danger" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertCircle size={16} /> {pwdError}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
          <div className="form-group">
            <label>Current Password *</label>
            <input
              type="password"
              className="input"
              placeholder="••••••••"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>New Password * (Min 8 characters)</label>
            <input
              type="password"
              className="input"
              placeholder="••••••••"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Confirm New Password *</label>
            <input
              type="password"
              className="input"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '6px' }}>
          <button type="submit" disabled={pwdChanging} className="btn btn-outline" style={{ padding: '8px 20px', borderColor: 'var(--brand-teal)', color: 'var(--brand-teal)' }}>
            <ShieldCheck size={16} /> {pwdChanging ? 'Updating Password...' : 'Update Password'}
          </button>
        </div>
      </form>
    </div>
  );
};
