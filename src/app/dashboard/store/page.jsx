'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { toast } from 'sonner';
import { ChevronRight, ChevronLeft, Plus, Trash2, Clock, Phone, Store as StoreIcon, ChevronsUpDown, Check, MapPin, Edit2, Globe, Building2, CalendarX, ArrowLeft, Mail } from 'lucide-react';
import { cn } from "@/lib/utils";

const DAYS = [
  { id: 'monday', label: 'Monday' },
  { id: 'tuesday', label: 'Tuesday' },
  { id: 'wednesday', label: 'Wednesday' },
  { id: 'thursday', label: 'Thursday' },
  { id: 'friday', label: 'Friday' },
  { id: 'saturday', label: 'Saturday' },
  { id: 'sunday', label: 'Sunday' },
];

const FormRow = ({ label, description, required, children }) => (
  <div className="flex flex-col md:flex-row gap-2 md:gap-6 py-6 border-b border-gray-100 last:border-0 first:pt-2 last:pb-2">
    <div className="md:w-[240px] shrink-0 pt-2">
      <Label className="text-sm font-bold text-gray-900 block mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </Label>
      {description && <p className="text-[11px] text-gray-500 leading-relaxed pr-4 mt-1.5">{description}</p>}
    </div>
    <div className="flex-1 max-w-3xl">
      {children}
    </div>
  </div>
);

export default function StoreSettingsPage() {
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  
  // View/Edit Mode & Tabs
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('store-info'); // 'store-info', 'address', 'schedules'
  const [isTabLoading, setIsTabLoading] = useState(false);

  const switchTab = (tab) => {
    if (activeTab === tab) return;
    setIsTabLoading(true);
    setTimeout(() => {
      setActiveTab(tab);
      setIsTabLoading(false);
    }, 300);
  };

  // Country & City States
  const [countries, setCountries] = useState([]);
  const [cities, setCities] = useState([]);
  const [loadingCountries, setLoadingCountries] = useState(true);
  const [loadingCities, setLoadingCities] = useState(false);
  const [openCountry, setOpenCountry] = useState(false);
  const [openCity, setOpenCity] = useState(false);

  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    logoUrl: '',
    name: '',
    description: '',
    activity: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    country: '',
    currency: '',
    hasPhysicalStore: true,
    socialMedia: {
      facebook: '',
      instagram: '',
      tiktok: '',
      twitter: '',
      youtube: '',
      linkedin: '',
      whatsapp: ''
    },
    openingHours: {
      monday: { open: '08:00', close: '18:00', closed: false },
      tuesday: { open: '08:00', close: '18:00', closed: false },
      wednesday: { open: '08:00', close: '18:00', closed: false },
      thursday: { open: '08:00', close: '18:00', closed: false },
      friday: { open: '08:00', close: '18:00', closed: false },
      saturday: { open: '', close: '', closed: true },
      sunday: { open: '', close: '', closed: true },
    },
    closingDays: []
  });

  // Fetch initial store data
  useEffect(() => {
    async function fetchStore() {
      try {
        const res = await fetch('/api/store');
        if (res.ok) {
          const data = await res.json();
          if (data && data.name) {
            setFormData(prev => ({ 
              ...prev, 
              ...data,
              socialMedia: data.socialMedia || prev.socialMedia,
              openingHours: data.openingHours || prev.openingHours,
              closingDays: data.closingDays || prev.closingDays
            }));
            setIsEditing(false); // Existing store, default to View Mode
          } else {
            setIsEditing(true); // New store, default to Edit Mode
          }
        }
      } catch (err) {
        console.error('Failed to fetch store data', err);
      } finally {
        setFetching(false);
      }
    }
    fetchStore();
  }, []);

  // Fetch Countries List
  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const res = await fetch('https://countriesnow.space/api/v0.1/countries');
        const json = await res.json();
        if (!json.error) {
          const sorted = json.data.map(d => d.country.trim()).sort();
          setCountries(sorted);
        }
      } catch (err) {
        console.error('Failed to fetch countries', err);
      } finally {
        setLoadingCountries(false);
      }
    };
    fetchCountries();
  }, []);

  // Fetch Cities when Country changes
  useEffect(() => {
    const fetchCities = async () => {
      if (!formData.country) {
        setCities([]);
        return;
      }
      setLoadingCities(true);
      try {
        const res = await fetch('https://countriesnow.space/api/v0.1/countries/cities', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ country: formData.country })
        });
        const json = await res.json();
        if (!json.error) {
          setCities(json.data.sort());
        } else {
          setCities([]);
        }
      } catch (err) {
        console.error('Failed to fetch cities', err);
        setCities([]);
      } finally {
        setLoadingCities(false);
      }
    };
    fetchCities();
  }, [formData.country]);

  // Fetch Currency for selected Country
  const fetchCurrency = async (countryName) => {
    try {
      const res = await fetch('https://countriesnow.space/api/v0.1/countries/currency', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ country: countryName })
      });
      const json = await res.json();
      if (!json.error && json.data && json.data.currency) {
        setFormData(prev => ({ ...prev, currency: json.data.currency }));
      }
    } catch (err) {
      console.error('Failed to fetch currency', err);
    }
  };

  const handleCountrySelect = (val) => {
    setFormData(prev => ({ ...prev, country: val, city: '' }));
    setOpenCountry(false);
    fetchCurrency(val);
  };

  const handleCitySelect = (val) => {
    setFormData(prev => ({ ...prev, city: val }));
    setOpenCity(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: null }));
  };

  const handleSocialMediaChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      socialMedia: {
        ...prev.socialMedia,
        [name]: value
      }
    }));
    if (errors[`socialMedia.${name}`] || errors.socialMedia) {
      setErrors(prev => ({ ...prev, [`socialMedia.${name}`]: null, socialMedia: null }));
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingLogo(true);
    const data = new FormData();
    data.append('file', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: data,
      });
      const json = await res.json();
      if (res.ok && json.url) {
        setFormData(prev => ({ ...prev, logoUrl: json.url }));
        toast.success("Logo uploaded successfully");
      } else {
        throw new Error(json.error || "Upload failed");
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleDayChange = (dayId, field, value) => {
    setFormData(prev => ({
      ...prev,
      openingHours: {
        ...prev.openingHours,
        [dayId]: {
          ...prev.openingHours[dayId],
          [field]: value,
          ...(field === 'closed' && value === true ? { open: '', close: '' } : {})
        }
      }
    }));
  };

  const addClosingDay = () => {
    setFormData(prev => ({
      ...prev,
      closingDays: [
        ...prev.closingDays,
        { date: '', reason: '', closed: true, open: '', close: '' }
      ]
    }));
  };

  const updateClosingDay = (index, field, value) => {
    const newClosingDays = [...formData.closingDays];
    newClosingDays[index][field] = value;
    if (field === 'closed' && value === true) {
      newClosingDays[index].open = '';
      newClosingDays[index].close = '';
    }
    setFormData(prev => ({ ...prev, closingDays: newClosingDays }));
  };

  const removeClosingDay = (index) => {
    const newClosingDays = [...formData.closingDays];
    newClosingDays.splice(index, 1);
    setFormData(prev => ({ ...prev, closingDays: newClosingDays }));
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    setErrors({});
    const newErrors = {};
    if (!formData.name?.trim()) newErrors.name = "Store Name is required";
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error("Please fix the validation errors");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/store', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 400 && data.details) {
          const zodErrors = {};
          Object.keys(data.details).forEach(key => {
            if (key === '_errors') return;
            if (data.details[key]?._errors?.length > 0) {
              zodErrors[key] = data.details[key]._errors[0];
            } else if (typeof data.details[key] === 'object') {
              Object.keys(data.details[key]).forEach(subKey => {
                if (subKey === '_errors') return;
                if (data.details[key][subKey]?._errors?.length > 0) {
                  zodErrors[`${key}.${subKey}`] = data.details[key][subKey]._errors[0];
                }
              });
            }
          });
          
          if (Object.keys(zodErrors).length > 0) {
            setErrors(zodErrors);
            toast.error('Please fix the validation errors');
            return;
          }
        }
        throw new Error(data.error || 'Failed to save store settings');
      }

      toast.success('Store settings saved successfully!');
      setIsEditing(false);
      window.dispatchEvent(new Event('store-updated'));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-3"></div>
      </div>
    );
  }

  const flatInputClass = "shadow-none border-gray-200 bg-gray-50 focus-visible:bg-white transition-colors h-10 w-full";
  const viewModeTextClass = "text-sm text-gray-900 font-medium py-2.5 block";

  return (
    <div className="min-h-screen bg-gray-50/50 pb-24 -mx-4 lg:-mx-8 -mt-4 lg:-mt-8">
      
      {/* Top Banner Area */}
      <div className="relative bg-gradient-to-r from-brand-4 to-brand-3 border-b border-gray-200 pt-20 pb-8 px-8 overflow-hidden">
        {/* Subtle grid background */}
        <div className="absolute inset-0 opacity-[0.05] pointer-events-none" style={{ backgroundImage: 'linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(90deg, #ffffff 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
        
        {/* Huge stylized store name in the background */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
          <span className="text-[120px] font-black text-white/10 whitespace-nowrap tracking-tighter select-none uppercase">
            {formData.name || 'YOUR STORE'}
          </span>
        </div>
        
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex justify-between items-end">
            <div className="flex items-center gap-6">
              <div className="w-28 h-28 rounded-full bg-brand-3 flex items-center justify-center overflow-hidden shrink-0 text-white relative shadow-2xl border-4 border-white">
                {formData.logoUrl ? (
                   <img src={formData.logoUrl} alt="Store Logo" className="w-full h-full object-contain bg-white p-2" />
                ) : (
                   <StoreIcon className="w-10 h-10" />
                )}
                {isEditing && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer">
                    {uploadingLogo ? (
                      <span className="text-xs font-medium animate-pulse text-white">Uploading</span>
                    ) : (
                      <span className="text-xs font-medium text-white">Change</span>
                    )}
                    <input type="file" accept="image/*" onChange={handleLogoUpload} className="absolute inset-0 opacity-0 cursor-pointer" disabled={uploadingLogo} />
                  </div>
                )}
              </div>
              <div className="mb-2">
                <h1 className="text-2xl font-bold text-white tracking-tight drop-shadow-md">{formData.name || 'Your Store Name'}</h1>
                <p className="text-sm text-white/80 mt-1 flex items-center gap-1.5 drop-shadow-sm">
                  <MapPin className="w-3.5 h-3.5" /> {formData.city ? `${formData.city}, ${formData.country}` : 'Location not set'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs & Save Header (Sticky) */}
      <div className="bg-white border-b border-gray-200 sticky top-[-16px] lg:top-[-32px] z-40 shadow-sm transition-all">
        <div className="max-w-7xl mx-auto px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Settings Account</h2>
            <div className="flex gap-8 -mb-4 overflow-x-auto custom-scrollbar">
              <button 
                onClick={() => switchTab('store-info')} 
                className={`pb-4 text-sm whitespace-nowrap transition-colors border-b-2 ${activeTab === 'store-info' ? 'font-bold border-brand-3 text-brand-3' : 'font-medium border-transparent text-gray-500 hover:text-gray-900'}`}
              >
                Store Information
              </button>
              <button 
                onClick={() => switchTab('address')} 
                className={`pb-4 text-sm whitespace-nowrap transition-colors border-b-2 ${activeTab === 'address' ? 'font-bold border-brand-3 text-brand-3' : 'font-medium border-transparent text-gray-500 hover:text-gray-900'}`}
              >
                Address Information
              </button>
              {formData.hasPhysicalStore && (
                <button 
                  onClick={() => switchTab('schedules')} 
                  className={`pb-4 text-sm whitespace-nowrap transition-colors border-b-2 ${activeTab === 'schedules' ? 'font-bold border-brand-3 text-brand-3' : 'font-medium border-transparent text-gray-500 hover:text-gray-900'}`}
                >
                  Store Schedules
                </button>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-3 w-full sm:w-auto">
            {!isEditing ? (
              <Button onClick={() => setIsEditing(true)} className="bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 shadow-sm font-medium px-8 w-full sm:w-auto">
                <Edit2 className="w-4 h-4 mr-2" /> Edit Settings
              </Button>
            ) : (
              <>
                <Button onClick={() => setIsEditing(false)} variant="ghost" className="text-gray-500 hover:text-gray-900 font-medium px-6">
                  Cancel
                </Button>
                <Button onClick={handleSave} disabled={loading} className="bg-brand-3 hover:bg-brand-4 text-white shadow-sm font-medium px-8 w-full sm:w-auto">
                  {loading ? 'Saving...' : 'Save Change'}
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main Form Content */}
      <div className="max-w-7xl mx-auto px-8 py-8 min-h-[400px]">
        
        {isTabLoading ? (
          <div className="flex items-center justify-center min-h-[400px] bg-white rounded-xl border border-gray-200 shadow-sm animate-in fade-in duration-200">
             <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-3"></div>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.keys(errors).length > 0 && (
              <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-200 flex flex-col gap-2 shadow-sm animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center border border-red-200 shrink-0">
                    <span className="text-red-600 text-xs font-bold">!</span>
                  </div>
                  <span className="font-semibold text-red-800">Please fix the following validation errors:</span>
                </div>
                <ul className="list-disc pl-9 text-sm text-red-700">
                  {Object.entries(errors).map(([field, err], i) => {
                    if (!err) return null;
                    const fieldName = field.includes('.') ? field.split('.')[1].charAt(0).toUpperCase() + field.split('.')[1].slice(1) : field.charAt(0).toUpperCase() + field.slice(1);
                    return <li key={i}><strong>{fieldName}:</strong> {err}</li>;
                  })}
                </ul>
              </div>
            )}
            
            {/* TAB: STORE INFORMATION */}
            {activeTab === 'store-info' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            
            {/* Store Photo Card */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
              <div className="flex flex-col md:flex-row gap-4 md:gap-6 items-start">
                <div className="md:w-[240px] shrink-0 pt-2">
                  <h3 className="text-sm font-bold text-gray-900 block mb-1">Store Photo</h3>
                  {isEditing && <p className="text-[11px] text-gray-500 leading-relaxed pr-4 mt-1.5">Image format .jpg .jpeg .png and minimum size 300 x 300px.</p>}
                </div>
                <div className="flex-1 flex gap-4">
                  {formData.logoUrl && (
                    <div className="w-24 h-24 rounded-lg border border-gray-200 overflow-hidden shrink-0 shadow-sm bg-white p-2">
                      <img src={formData.logoUrl} alt="Store Photo" className="w-full h-full object-contain" />
                    </div>
                  )}
                  {isEditing && (
                    <div className="w-24 h-24 rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center text-brand-3 cursor-pointer hover:bg-brand-1/10 transition-colors relative">
                       <Plus className="w-5 h-5 mb-1" />
                       <span className="text-[10px] font-medium uppercase tracking-wider">Upload</span>
                       <input type="file" accept="image/*" onChange={handleLogoUpload} className="absolute inset-0 opacity-0 cursor-pointer" disabled={uploadingLogo} />
                    </div>
                  )}
                  {!isEditing && !formData.logoUrl && (
                    <div className="flex items-center text-sm text-gray-400 italic h-24">No photo uploaded</div>
                  )}
                </div>
              </div>
            </div>

            {/* General Info Card */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
              <div className="px-6 py-5 border-b border-gray-100">
                <h3 className="text-base font-bold text-gray-900">Store Information</h3>
              </div>
              <div className="px-6 pb-2">
                <FormRow label="Store Name" required={isEditing} description={isEditing ? "Will appear on receipts, invoices, and other communications" : ""}>
                   {isEditing ? (
                     <div className="space-y-1.5">
                       <Input name="name" value={formData.name} onChange={handleChange} className={`${flatInputClass} ${errors.name ? 'border-red-300 ring-1 ring-red-500 bg-red-50' : ''}`} placeholder="e.g. Acme Store" />
                       {errors.name && <p className="text-xs text-red-500 font-medium">{errors.name}</p>}
                     </div>
                   ) : (
                     <span className={viewModeTextClass}>{formData.name || '-'}</span>
                   )}
                </FormRow>
                
                <FormRow label="Store Description" required={isEditing} description={isEditing ? "Will appear on your public Profile" : ""}>
                   {isEditing ? (
                     <textarea name="description" value={formData.description} onChange={handleChange} className="flex min-h-[80px] w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-3 focus-visible:bg-white transition-colors resize-y" placeholder="Briefly describe your store..." />
                   ) : (
                     <span className={viewModeTextClass}>{formData.description || '-'}</span>
                   )}
                </FormRow>

                <FormRow label="Business Sector" description={isEditing ? "Primary classification of your store's activity" : ""}>
                   {isEditing ? (
                     <Input name="activity" value={formData.activity} onChange={handleChange} className={flatInputClass} placeholder="e.g. Electronics, Clothing" />
                   ) : (
                     <span className={viewModeTextClass}>{formData.activity || '-'}</span>
                   )}
                </FormRow>

                <FormRow label="Email" required={isEditing} description={isEditing ? "Used for email receipts and customer contact" : ""}>
                   {isEditing ? (
                     <div className="relative w-full">
                       <Mail className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                       <Input name="email" value={formData.email} onChange={handleChange} className={cn(flatInputClass, "pl-9")} placeholder="store@example.com" />
                     </div>
                   ) : (
                     <span className={viewModeTextClass}>{formData.email || '-'}</span>
                   )}
                </FormRow>

                <FormRow label="Phone Number" description={isEditing ? "Used for customer support and calls" : ""}>
                   {isEditing ? (
                     <div className="relative w-full">
                       <Phone className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                       <Input name="phone" value={formData.phone} onChange={handleChange} className={cn(flatInputClass, "pl-9")} placeholder="+212 600 000 000" />
                     </div>
                   ) : (
                     <span className={viewModeTextClass}>{formData.phone || '-'}</span>
                   )}
                </FormRow>
              </div>
            </div>

            {/* Social Media Card */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm mt-6">
              <div className="px-6 py-5 border-b border-gray-100">
                <h3 className="text-base font-bold text-gray-900">Social Media & Links</h3>
              </div>
              <div className="px-6 pb-2">
                <FormRow label="Facebook" required={false}>
                   {isEditing ? (
                     <div className="space-y-1.5">
                       <Input name="facebook" value={formData.socialMedia.facebook} onChange={handleSocialMediaChange} className={`${flatInputClass} ${errors['socialMedia.facebook'] ? 'border-red-300 ring-1 ring-red-500 bg-red-50' : ''}`} placeholder="https://facebook.com/yourstore" />
                       {errors['socialMedia.facebook'] && <p className="text-xs text-red-500 font-medium">{errors['socialMedia.facebook']}</p>}
                     </div>
                   ) : (
                     <span className={viewModeTextClass}>{formData.socialMedia.facebook || '-'}</span>
                   )}
                </FormRow>
                <FormRow label="Instagram" required={false}>
                   {isEditing ? (
                     <div className="space-y-1.5">
                       <Input name="instagram" value={formData.socialMedia.instagram} onChange={handleSocialMediaChange} className={`${flatInputClass} ${errors['socialMedia.instagram'] ? 'border-red-300 ring-1 ring-red-500 bg-red-50' : ''}`} placeholder="https://instagram.com/yourstore" />
                       {errors['socialMedia.instagram'] && <p className="text-xs text-red-500 font-medium">{errors['socialMedia.instagram']}</p>}
                     </div>
                   ) : (
                     <span className={viewModeTextClass}>{formData.socialMedia.instagram || '-'}</span>
                   )}
                </FormRow>
                <FormRow label="TikTok" required={false}>
                   {isEditing ? (
                     <div className="space-y-1.5">
                       <Input name="tiktok" value={formData.socialMedia.tiktok} onChange={handleSocialMediaChange} className={`${flatInputClass} ${errors['socialMedia.tiktok'] ? 'border-red-300 ring-1 ring-red-500 bg-red-50' : ''}`} placeholder="https://tiktok.com/@yourstore" />
                       {errors['socialMedia.tiktok'] && <p className="text-xs text-red-500 font-medium">{errors['socialMedia.tiktok']}</p>}
                     </div>
                   ) : (
                     <span className={viewModeTextClass}>{formData.socialMedia.tiktok || '-'}</span>
                   )}
                </FormRow>
                <FormRow label="WhatsApp Business" required={false}>
                   {isEditing ? (
                     <div className="space-y-1.5">
                       <Input name="whatsapp" value={formData.socialMedia.whatsapp} onChange={handleSocialMediaChange} className={`${flatInputClass} ${errors['socialMedia.whatsapp'] ? 'border-red-300 ring-1 ring-red-500 bg-red-50' : ''}`} placeholder="+212 600 000 000" />
                       {errors['socialMedia.whatsapp'] && <p className="text-xs text-red-500 font-medium">{errors['socialMedia.whatsapp']}</p>}
                     </div>
                   ) : (
                     <span className={viewModeTextClass}>{formData.socialMedia.whatsapp || '-'}</span>
                   )}
                </FormRow>
              </div>
            </div>
          </div>
        )}

        {/* TAB: ADDRESS INFORMATION */}
        {activeTab === 'address' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
              <div className="px-6 py-5 border-b border-gray-100">
                <h3 className="text-base font-bold text-gray-900">Address Information</h3>
              </div>
              <div className="px-6 pb-2">

                <FormRow label="Physical Store" description={isEditing ? "Do you have a physical location for customers to visit?" : ""}>
                  {isEditing ? (
                    <Switch 
                      checked={formData.hasPhysicalStore} 
                      onCheckedChange={v => setFormData(prev => ({...prev, hasPhysicalStore: v}))}
                      className="data-[state=checked]:bg-brand-3 mt-2"
                    />
                  ) : (
                    <span className={viewModeTextClass}>{formData.hasPhysicalStore ? 'Yes, Physical Location' : 'No, Online Only'}</span>
                  )}
                </FormRow>

                <FormRow label="Address" required={isEditing} description={isEditing ? "Will appear on email receipt, store profile, delivery" : ""}>
                   {isEditing ? (
                     <Input name="address" value={formData.address} onChange={handleChange} className={flatInputClass} placeholder="Full street address" />
                   ) : (
                     <span className={viewModeTextClass}>{formData.address || '-'}</span>
                   )}
                </FormRow>

                <FormRow label="Country" required={isEditing} description={isEditing ? "Select the country of your operations" : ""}>
                    {isEditing ? (
                      <Popover open={openCountry} onOpenChange={setOpenCountry}>
                        <PopoverTrigger className={cn("flex h-10 w-full items-center justify-between rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-left shadow-none transition-colors hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-brand-3", !formData.country && "text-gray-500")} disabled={loadingCountries}>
                          {formData.country || "Select country..."}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </PopoverTrigger>
                        <PopoverContent className="w-[300px] p-0 z-50">
                          <Command>
                            <CommandInput placeholder="Search country..." />
                            <CommandList>
                              <CommandEmpty>No country found.</CommandEmpty>
                              <CommandGroup>
                                {countries.map((country) => (
                                  <CommandItem
                                    key={country}
                                    value={country}
                                    onSelect={(currentValue) => {
                                      const actualValue = countries.find(c => c.toLowerCase() === currentValue.toLowerCase()) || currentValue;
                                      handleCountrySelect(actualValue);
                                    }}
                                  >
                                    <Check className={cn("mr-2 h-4 w-4", formData.country === country ? "opacity-100" : "opacity-0")} />
                                    {country}
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>
                    ) : (
                      <span className={viewModeTextClass}>{formData.country || '-'}</span>
                    )}
                </FormRow>

                <FormRow label="City" required={isEditing} description={isEditing ? "Select the city where you operate" : ""}>
                    {isEditing ? (
                      <Popover open={openCity} onOpenChange={setOpenCity}>
                        <PopoverTrigger className={cn("flex h-10 w-full items-center justify-between rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-left shadow-none transition-colors hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-brand-3", !formData.city && "text-gray-500")} disabled={!formData.country || loadingCities}>
                          {formData.city || (loadingCities ? "Loading cities..." : "Select city...")}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </PopoverTrigger>
                        {formData.country && (
                          <PopoverContent className="w-[300px] p-0 z-50">
                            <Command>
                              <CommandInput placeholder="Search city..." />
                              <CommandList>
                                <CommandEmpty>No city found.</CommandEmpty>
                                <CommandGroup>
                                  {cities.map((city) => (
                                    <CommandItem
                                      key={city}
                                      value={city}
                                      onSelect={(currentValue) => {
                                        const actualValue = cities.find(c => c.toLowerCase() === currentValue.toLowerCase()) || currentValue;
                                        handleCitySelect(actualValue);
                                      }}
                                    >
                                      <Check className={cn("mr-2 h-4 w-4", formData.city === city ? "opacity-100" : "opacity-0")} />
                                      {city}
                                    </CommandItem>
                                  ))}
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        )}
                      </Popover>
                    ) : (
                      <span className={viewModeTextClass}>{formData.city || '-'}</span>
                    )}
                </FormRow>

                <FormRow label="Currency" description={isEditing ? "Base currency used for pricing and reporting" : ""}>
                   {isEditing ? (
                     <Input value={formData.currency} disabled className={cn(flatInputClass, "md:w-1/2 bg-gray-100")} placeholder="Auto-filled from Country" />
                   ) : (
                     <span className={viewModeTextClass}>{formData.currency || '-'}</span>
                   )}
                </FormRow>

              </div>
            </div>
          </div>
        )}

        {/* TAB: STORE SCHEDULES */}
        {activeTab === 'schedules' && formData.hasPhysicalStore && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
              <div className="px-6 py-5 border-b border-gray-100">
                <h3 className="text-base font-bold text-gray-900">Store Schedules</h3>
              </div>
              <div className="px-6 pb-2">
                
                <FormRow label="Weekly Hours" description={isEditing ? "Define your standard operating hours" : ""}>
                   <div className="space-y-3 pt-1">
                     {DAYS.map(day => (
                        <div key={day.id} className="flex flex-col sm:flex-row sm:items-center justify-between py-2 sm:py-0 sm:h-12 border-b border-gray-100 last:border-0">
                          {isEditing ? (
                            <>
                              <div className="w-32 flex items-center gap-3 mb-2 sm:mb-0">
                                <input
                                  type="checkbox"
                                  id={`closed-${day.id}`}
                                  checked={!formData.openingHours[day.id]?.closed}
                                  onChange={(e) => handleDayChange(day.id, 'closed', !e.target.checked)}
                                  className="h-4 w-4 rounded border-gray-300 text-brand-3 focus:ring-brand-3 cursor-pointer"
                                />
                                <Label htmlFor={`closed-${day.id}`} className={`font-medium cursor-pointer ${formData.openingHours[day.id]?.closed ? 'text-gray-400' : 'text-gray-900'}`}>
                                  {day.label}
                                </Label>
                              </div>
                              
                              {!formData.openingHours[day.id]?.closed ? (
                                <div className="flex items-center gap-2">
                                  <Input type="time" className="w-28 h-8 text-sm bg-gray-50 shadow-none border-gray-200" value={formData.openingHours[day.id]?.open || ''} onChange={(e) => handleDayChange(day.id, 'open', e.target.value)} />
                                  <span className="text-gray-400 text-sm">to</span>
                                  <Input type="time" className="w-28 h-8 text-sm bg-gray-50 shadow-none border-gray-200" value={formData.openingHours[day.id]?.close || ''} onChange={(e) => handleDayChange(day.id, 'close', e.target.value)} />
                                </div>
                              ) : (
                                <div className="flex items-center sm:justify-end w-full sm:w-[250px]">
                                  <span className="text-[11px] uppercase tracking-wider font-bold text-red-500 bg-red-50 px-3 py-1 rounded border border-red-100">Closed</span>
                                </div>
                              )}
                            </>
                          ) : (
                            <>
                              <span className={cn("text-sm font-medium w-32", formData.openingHours[day.id]?.closed ? "text-gray-400" : "text-gray-900")}>
                                {day.label}
                              </span>
                              {!formData.openingHours[day.id]?.closed ? (
                                <span className="text-sm font-medium text-gray-900">{formData.openingHours[day.id]?.open || '--:--'} - {formData.openingHours[day.id]?.close || '--:--'}</span>
                              ) : (
                                <span className="text-[11px] uppercase tracking-wider font-bold text-red-500 bg-red-50 px-3 py-1 rounded border border-red-100">Closed</span>
                              )}
                            </>
                          )}
                        </div>
                      ))}
                   </div>
                </FormRow>

                <FormRow label="Exceptions & Holidays" description={isEditing ? "Specific dates where standard hours do not apply" : ""}>
                   {isEditing && (
                     <Button type="button" variant="outline" size="sm" onClick={addClosingDay} className="mb-4 text-brand-3 border-brand-3 hover:bg-brand-1/10 shadow-none">
                       <Plus className="w-4 h-4 mr-2" /> Add Exception
                     </Button>
                   )}
                   
                   {formData.closingDays.length === 0 ? (
                      <div className="text-center p-6 border border-dashed border-gray-200 rounded-lg text-gray-400 text-sm bg-gray-50/50">
                        No exceptions added. Store follows standard schedule.
                      </div>
                    ) : (
                     <div className="space-y-3">
                       {formData.closingDays.map((exception, index) => (
                          <div key={index} className="flex flex-col gap-3 p-4 border border-gray-200 rounded-lg bg-gray-50/50 relative group">
                            
                            {isEditing ? (
                              <>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pr-8">
                                  <div className="space-y-1.5">
                                    <Label className="text-[11px] uppercase tracking-wider font-bold text-gray-500">Date</Label>
                                    <Input type="date" className="h-9 text-sm bg-white shadow-none" value={exception.date} onChange={(e) => updateClosingDay(index, 'date', e.target.value)} />
                                  </div>
                                  <div className="space-y-1.5">
                                    <Label className="text-[11px] uppercase tracking-wider font-bold text-gray-500">Reason</Label>
                                    <Input className="h-9 text-sm bg-white shadow-none" value={exception.reason} onChange={(e) => updateClosingDay(index, 'reason', e.target.value)} placeholder="e.g. National Holiday" />
                                  </div>
                                </div>
                                <div className="flex items-center justify-between bg-white p-3 rounded-md border border-gray-200 pr-8">
                                  <div className="flex items-center gap-2">
                                    <input type="checkbox" id={`exc-closed-${index}`} checked={exception.closed} onChange={(e) => updateClosingDay(index, 'closed', e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-brand-3 cursor-pointer" />
                                    <Label htmlFor={`exc-closed-${index}`} className="text-sm font-medium cursor-pointer">Fully Closed</Label>
                                  </div>
                                  {!exception.closed && (
                                    <div className="flex items-center gap-2">
                                      <Input type="time" className="w-24 h-8 text-xs bg-gray-50 shadow-none" value={exception.open} onChange={(e) => updateClosingDay(index, 'open', e.target.value)} />
                                      <span className="text-xs text-gray-400">to</span>
                                      <Input type="time" className="w-24 h-8 text-xs bg-gray-50 shadow-none" value={exception.close} onChange={(e) => updateClosingDay(index, 'close', e.target.value)} />
                                    </div>
                                  )}
                                </div>
                                <button type="button" onClick={() => removeClosingDay(index)} className="absolute top-4 right-4 text-gray-400 hover:text-red-500 transition-colors">
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </>
                            ) : (
                              <div className="flex justify-between items-center">
                                <div>
                                  <span className="font-medium text-gray-900 block">{exception.date}</span>
                                  <span className="text-xs text-gray-500">{exception.reason || 'Exception'}</span>
                                </div>
                                {exception.closed ? (
                                  <span className="text-[11px] uppercase tracking-wider font-bold text-red-500 bg-red-50 px-3 py-1 rounded border border-red-100">Closed</span>
                                ) : (
                                  <span className="text-sm font-medium text-gray-900">{exception.open} - {exception.close}</span>
                                )}
                              </div>
                            )}

                          </div>
                        ))}
                     </div>
                   )}
                </FormRow>

              </div>
            </div>
          </div>
        )}
        </div>
      )}
      </div>
    </div>
  );
}
