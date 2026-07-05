import React, { useState, useEffect } from 'react';
import { useBrandStore } from '../../store/brandStore';
import { Upload, Save, CheckCircle } from 'lucide-react';

export default function Settings() {
  const { config, updateConfig } = useBrandStore();

  const [companyName, setCompanyName] = useState('');
  const [primaryColor, setPrimaryColor] = useState('#1A1208');
  const [accentColor, setAccentColor] = useState('#C49A3C');
  const [surfaceColor, setSurfaceColor] = useState('#fef8f6');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactAddress, setContactAddress] = useState('');
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (config) {
      setCompanyName(config.companyName || '');
      setPrimaryColor(config.primaryColor || '#1A1208');
      setAccentColor(config.accentColor || '#C49A3C');
      setSurfaceColor(config.surfaceColor || '#fef8f6');
      setContactPhone(config.contactPhone || '');
      setContactEmail(config.contactEmail || '');
      setContactAddress(config.contactAddress || '');
      setLogoPreview(config.logoUrl || '');
    }
  }, [config]);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) { setLogoFile(file); setLogoPreview(URL.createObjectURL(file)); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true); setSaved(false);
    try {
      await updateConfig(
        { companyName, primaryColor, accentColor, surfaceColor, contactPhone, contactEmail, contactAddress },
        logoFile || undefined
      );
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) { console.error('Failed to save settings:', err); }
    finally { setSaving(false); }
  };

  return (
    <div className="max-w-2xl space-y-6 font-sans">
      <div className="flex justify-between items-center">
        <h3 className="text-primary text-md font-bold uppercase">Brand Settings</h3>
        {saved && <span className="text-accent text-xs flex items-center gap-1 font-semibold"><CheckCircle size={14} /> Saved</span>}
      </div>

      <form onSubmit={handleSubmit} className="bg-surface-bright keyline p-6 space-y-6">
        <div>
          <label className="block text-xs uppercase tracking-wider text-on-surface-variant mb-1 font-semibold">Company Name</label>
          <input type="text" required value={companyName} onChange={(e) => setCompanyName(e.target.value)} className="w-full bg-surface-container border-b-2 border-surface-container-high px-3 py-2 text-sm text-primary focus:outline-none focus:border-accent" />
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider text-on-surface-variant mb-1 font-semibold">Company Logo</label>
          <div className="flex flex-col items-center justify-center p-4 keyline bg-surface-container cursor-pointer hover:bg-surface-container-high transition" onClick={() => document.getElementById('logo-input')?.click()}>
            {logoPreview ? <img src={logoPreview} alt="Logo Preview" className="max-h-24 object-contain" /> : <><Upload size={24} className="text-on-surface-variant mb-2" /><span className="text-xs text-on-surface-variant font-medium">Click to upload logo</span></>}
            <input id="logo-input" type="file" accept="image/*" className="hidden" onChange={handleLogoChange} />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-on-surface-variant mb-1 font-semibold">Primary</label>
            <div className="flex items-center gap-2">
              <input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="w-10 h-10 p-0.5 keyline cursor-pointer" />
              <input type="text" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="flex-1 bg-surface-container border-b-2 border-surface-container-high px-2 py-1.5 text-xs font-mono text-primary focus:outline-none focus:border-accent" />
            </div>
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-on-surface-variant mb-1 font-semibold">Accent</label>
            <div className="flex items-center gap-2">
              <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="w-10 h-10 p-0.5 keyline cursor-pointer" />
              <input type="text" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="flex-1 bg-surface-container border-b-2 border-surface-container-high px-2 py-1.5 text-xs font-mono text-primary focus:outline-none focus:border-accent" />
            </div>
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-on-surface-variant mb-1 font-semibold">Surface</label>
            <div className="flex items-center gap-2">
              <input type="color" value={surfaceColor} onChange={(e) => setSurfaceColor(e.target.value)} className="w-10 h-10 p-0.5 keyline cursor-pointer" />
              <input type="text" value={surfaceColor} onChange={(e) => setSurfaceColor(e.target.value)} className="flex-1 bg-surface-container border-b-2 border-surface-container-high px-2 py-1.5 text-xs font-mono text-primary focus:outline-none focus:border-accent" />
            </div>
          </div>
        </div>

        <div className="keyline border-t-0 pt-6">
          <h4 className="text-xs uppercase tracking-wider text-on-surface-variant font-semibold mb-4">Contact Information</h4>
          <div className="space-y-4">
            <div><label className="block text-xs uppercase tracking-wider text-on-surface-variant mb-1 font-semibold">Phone</label><input type="text" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} className="w-full bg-surface-container border-b-2 border-surface-container-high px-3 py-2 text-sm text-primary focus:outline-none focus:border-accent" /></div>
            <div><label className="block text-xs uppercase tracking-wider text-on-surface-variant mb-1 font-semibold">Email</label><input type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} className="w-full bg-surface-container border-b-2 border-surface-container-high px-3 py-2 text-sm text-primary focus:outline-none focus:border-accent" /></div>
            <div><label className="block text-xs uppercase tracking-wider text-on-surface-variant mb-1 font-semibold">Address</label><textarea value={contactAddress} onChange={(e) => setContactAddress(e.target.value)} className="w-full bg-surface-container border-b-2 border-surface-container-high px-3 py-2 text-sm text-primary focus:outline-none focus:border-accent h-20" /></div>
          </div>
        </div>

        <button type="submit" disabled={saving} className="w-full bg-primary text-on-primary py-3 uppercase tracking-widest text-xs font-bold hover:bg-accent hover:text-primary transition-all duration-300 flex items-center justify-center gap-2">
          <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}
