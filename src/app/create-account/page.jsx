'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Loader2, CheckCircle2, ChevronsUpDown, Check, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from "@/lib/utils";

export default function CreateAccountPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    country: '',
    city: '',
    password: '',
    tos: false,
  });

  const [countries, setCountries] = useState([]);
  const [cities, setCities] = useState([]);
  const [loadingCountries, setLoadingCountries] = useState(true);
  const [loadingCities, setLoadingCities] = useState(false);
  const [openCountry, setOpenCountry] = useState(false);
  const [openCity, setOpenCity] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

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

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData(prev => ({ ...prev, [e.target.name]: value }));
  };

  const handleCountrySelect = (val) => {
    setFormData(prev => ({ ...prev, country: val, city: '' }));
    setOpenCountry(false);
  };

  const handleCitySelect = (val) => {
    setFormData(prev => ({ ...prev, city: val }));
    setOpenCity(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (!formData.tos) {
      toast.error('You must agree to the Terms of Service.');
      setLoading(false);
      return;
    }

    if (!formData.country || !formData.city) {
      toast.error('Please select both a country and a city.');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      toast.success('Account Created! Redirecting to login...');
      setTimeout(() => {
        router.push('/login');
      }, 2000);

    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };



  // Shared input styling for flat aesthetic
  const flatInputClass = "bg-[#f5f5f5] border-transparent hover:border-brand-1 focus-visible:ring-1 focus-visible:ring-brand-3 focus-visible:bg-white transition-all shadow-none h-10 text-sm rounded-lg text-brand-4";

  return (
    <div className="h-screen w-screen bg-white font-sans overflow-hidden">
      {/* Outer structural frame */}
      <div className="w-full h-full flex flex-col lg:flex-row relative">
        
        {/* Decorative corner markers (moved or removed as they might not be needed without a gap, but let's keep them flush) */}
        <div className="absolute top-6 left-6 text-brand-2/40 font-light select-none z-20">⌜</div>
        <div className="absolute top-6 right-6 text-brand-2/40 font-light select-none z-20">⌝</div>
        <div className="absolute bottom-6 left-6 text-brand-2/40 font-light select-none z-20">⌞</div>
        <div className="absolute bottom-6 right-6 text-brand-2/40 font-light select-none z-20">⌟</div>

        {/* Left Form Section */}
        <div className="w-full lg:w-[45%] h-full p-8 lg:px-16 flex flex-col justify-center relative z-10 overflow-y-auto custom-scrollbar">
          
          <div className="w-full max-w-md mx-auto space-y-6">
            
            {/* Header */}
            <div className="space-y-2">
              <div className="inline-block px-3 py-1 bg-brand-1/10 text-brand-3 text-[10px] uppercase font-bold tracking-widest rounded-sm border border-brand-1/20">
                whatssapBot AI-POWERED AGENT
              </div>
              
              <h1 className="text-3xl tracking-tight text-brand-4">
                <span className="font-serif italic font-light mr-2 tracking-normal text-brand-2">Create your</span>
                <span className="font-semibold text-brand-3">Account</span>
              </h1>
              <p className="text-brand-4/70 text-xs">
                Set up your tenant store. No credit card required.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">


              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="firstName" className="text-[10px] font-semibold text-brand-4/80 uppercase tracking-wider">First Name</Label>
                  <Input id="firstName" name="firstName" placeholder="First name" value={formData.firstName} onChange={handleChange} required className={flatInputClass} />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="lastName" className="text-[10px] font-semibold text-brand-4/80 uppercase tracking-wider">Last Name</Label>
                  <Input id="lastName" name="lastName" placeholder="Last name" value={formData.lastName} onChange={handleChange} required className={flatInputClass} />
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor="email" className="text-[10px] font-semibold text-brand-4/80 uppercase tracking-wider">Work Email</Label>
                <Input id="email" name="email" type="email" placeholder="m@example.com" value={formData.email} onChange={handleChange} required className={flatInputClass} />
              </div>

              <div className="space-y-1">
                <Label htmlFor="phoneNumber" className="text-[10px] font-semibold text-brand-4/80 uppercase tracking-wider">Phone Number</Label>
                <Input id="phoneNumber" name="phoneNumber" type="tel" placeholder="+1 (555) 000-0000" value={formData.phoneNumber} onChange={handleChange} className={flatInputClass} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1 flex flex-col">
                  <Label className="text-[10px] font-semibold text-brand-4/80 uppercase tracking-wider">Country</Label>
                  <Popover open={openCountry} onOpenChange={setOpenCountry}>
                    <PopoverTrigger className={cn("flex w-full items-center justify-between px-3 font-normal", flatInputClass, !formData.country && "text-brand-4/50")}>
                      {loadingCountries ? (
                        <span className="flex items-center text-brand-4/50"><Loader2 className="w-3 h-3 mr-2 animate-spin" /> Loading</span>
                      ) : formData.country ? (
                        <span className="truncate text-brand-4">{formData.country}</span>
                      ) : (
                        "Select country"
                      )}
                      <ChevronsUpDown className="ml-2 h-3 w-3 shrink-0 opacity-50" />
                    </PopoverTrigger>
                    <PopoverContent side="bottom" align="start" sideOffset={0} className="w-[200px] p-0 absolute z-50 mt-1">
                      <Command>
                        <CommandInput placeholder="Search country..." className="h-9 text-xs" />
                        <CommandList className="max-h-[140px]">
                          <CommandEmpty>No country found.</CommandEmpty>
                          <CommandGroup>
                            {countries.map((country) => (
                              <CommandItem
                                key={country}
                                value={country}
                                onSelect={() => handleCountrySelect(country)}
                                className="aria-selected:bg-brand-1/20 aria-selected:text-brand-4 text-xs cursor-pointer"
                              >
                                <Check
                                  className={cn("mr-2 h-3 w-3 text-brand-3", formData.country === country ? "opacity-100" : "opacity-0")}
                                />
                                {country}
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-1 flex flex-col">
                  <Label className="text-[10px] font-semibold text-brand-4/80 uppercase tracking-wider">City</Label>
                  <Popover open={openCity} onOpenChange={setOpenCity}>
                    <PopoverTrigger disabled={!formData.country || loadingCountries} className={cn("flex w-full items-center justify-between px-3 font-normal disabled:opacity-50 disabled:cursor-not-allowed", flatInputClass, !formData.city && "text-brand-4/50")}>
                      {loadingCities ? (
                        <span className="flex items-center text-brand-4/50"><Loader2 className="w-3 h-3 mr-2 animate-spin" /> Loading</span>
                      ) : formData.city ? (
                        <span className="truncate text-brand-4">{formData.city}</span>
                      ) : (
                        "Select city"
                      )}
                      <ChevronsUpDown className="ml-2 h-3 w-3 shrink-0 opacity-50" />
                    </PopoverTrigger>
                    <PopoverContent side="bottom" align="start" sideOffset={0} className="w-[200px] p-0 absolute z-50 mt-1">
                      <Command>
                        <CommandInput placeholder="Search city..." className="h-9 text-xs" />
                        <CommandList className="max-h-[140px]">
                          <CommandEmpty>No city found.</CommandEmpty>
                          <CommandGroup>
                            {cities.map((city) => (
                              <CommandItem
                                key={city}
                                value={city}
                                onSelect={() => handleCitySelect(city)}
                                className="aria-selected:bg-brand-1/20 aria-selected:text-brand-4 text-xs cursor-pointer"
                              >
                                <Check
                                  className={cn("mr-2 h-3 w-3 text-brand-3", formData.city === city ? "opacity-100" : "opacity-0")}
                                />
                                {city}
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor="password" className="text-[10px] font-semibold text-brand-4/80 uppercase tracking-wider">Password</Label>
                <div className="relative">
                  <Input id="password" name="password" type={showPassword ? "text" : "password"} placeholder="Create a password" value={formData.password} onChange={handleChange} required className={cn(flatInputClass, "pr-10")} />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-4/50 hover:text-brand-4 transition-colors"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center space-x-2 pt-1">
                <input
                  type="checkbox"
                  id="tos"
                  name="tos"
                  checked={formData.tos}
                  onChange={handleChange}
                  className="w-3.5 h-3.5 rounded border-gray-300 text-brand-3 focus:ring-brand-3 cursor-pointer"
                />
                <Label htmlFor="tos" className="text-[10px] text-brand-4/70 font-normal cursor-pointer leading-none">
                  I agree to the Terms of Service and Privacy Policy
                </Label>
              </div>

              <Button type="submit" disabled={loading || loadingCountries || loadingCities} className="w-full h-11 bg-brand-3 hover:bg-brand-4 text-white transition-all shadow-none rounded-lg mt-2 font-medium">
                {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Creating account...</> : 'Create Account'}
              </Button>
            </form>

            <div className="text-center text-xs text-brand-4/70 pt-2">
              Already have an account?{' '}
              <a href="/login" className="font-semibold text-brand-3 hover:text-brand-4 transition-colors">
                Sign in
              </a>
            </div>
            
          </div>
        </div>

        {/* Right Decorative Mock Dashboard Panel */}
        <div className="hidden lg:block w-[55%] h-full bg-gradient-to-br from-white via-brand-1/10 to-brand-2/10 border-l border-brand-1/10 p-8 relative overflow-hidden select-none">
          
          {/* Faded Background Elements */}
          <div className="absolute top-10 right-10 w-[800px] h-[800px] bg-[url('/grid-pattern.svg')] opacity-[0.04]" />
          <div className="absolute -top-32 -right-32 w-[500px] h-[500px] bg-brand-1 rounded-full mix-blend-multiply opacity-20 blur-[100px] animate-pulse" />
          <div className="absolute -bottom-32 -left-32 w-[500px] h-[500px] bg-brand-2 rounded-full mix-blend-multiply opacity-10 blur-[100px]" />

          <div className="relative z-10 max-w-2xl mx-auto flex h-full gap-6">
            
            {/* Mock Sidebar */}
            <div className="w-48 pt-8 space-y-8">
              <div className="flex items-center gap-2 px-3">
                <div className="w-5 h-5 bg-brand-3 rounded flex items-center justify-center">
                  <span className="text-white text-[10px] font-bold">W</span>
                </div>
                <span className="text-sm font-semibold text-brand-4">whatssapBot</span>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="px-3 text-[10px] font-bold text-brand-4/40 tracking-wider mb-2">WORKSPACE</h3>
                  <div className="space-y-1">
                    <div className="px-3 py-1.5 bg-[#f5f5f5] shadow-sm border border-brand-1/10 rounded-md text-xs font-medium text-brand-3 flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full border border-brand-3" />
                      Command Centre
                    </div>
                    <div className="px-3 py-1.5 text-xs text-brand-4/60 flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full border border-brand-4/20" />
                      Active Threads <span className="ml-auto text-[10px] bg-brand-1/20 text-brand-3 px-1 rounded">60</span>
                    </div>
                    <div className="px-3 py-1.5 text-xs text-brand-4/60 flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full border border-brand-4/20" />
                      AI Automations
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="px-3 text-[10px] font-bold text-brand-4/40 tracking-wider mb-2">TEAM</h3>
                  <div className="space-y-1">
                    <div className="px-3 py-1.5 text-xs text-brand-4/60 flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full border border-brand-4/20" />
                      Team Members
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Mock Main Content */}
            <div className="flex-1 pt-8 space-y-6">
              <div className="text-xs text-brand-4/50 flex items-center gap-2">
                <span className="block w-2 h-2 rounded-full bg-brand-1"></span>
                Tuesday, Mar 31 • Tenant Workspace
              </div>

              <div>
                <h2 className="text-3xl font-serif italic text-brand-4">Good morning, Store Owner</h2>
                <p className="text-xs text-brand-4/50 mt-1">Let's make today productive. Here are some suggestions.</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-[#f5f5f5] p-4 rounded-xl border border-transparent shadow-sm space-y-3">
                  <h4 className="text-xs font-medium text-brand-4/60">Auto-Replies Today</h4>
                  <div className="text-3xl font-light text-brand-3">124</div>
                  <div className="h-1 bg-brand-1/20 rounded-full overflow-hidden">
                    <div className="h-full bg-brand-1 w-2/3" />
                  </div>
                  <p className="text-[10px] text-brand-2">+12% vs yesterday</p>
                </div>
                <div className="bg-[#f5f5f5] p-4 rounded-xl border border-transparent shadow-sm space-y-3">
                  <h4 className="text-xs font-medium text-brand-4/60">Time Saved</h4>
                  <div className="text-3xl font-light text-brand-3">4.5h</div>
                  <div className="h-1 bg-brand-1/20 rounded-full overflow-hidden">
                    <div className="h-full bg-brand-2 w-4/5" />
                  </div>
                  <p className="text-[10px] text-brand-2">+0.8h vs last week</p>
                </div>
              </div>

              <div className="bg-[#f5f5f5] rounded-xl border border-transparent shadow-sm overflow-hidden">
                <div className="px-4 py-3 border-b border-white text-xs font-medium text-brand-4/60 flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-brand-1" />
                  Recent AI activity
                </div>
                <div className="p-2 space-y-1">
                  <div className="flex items-start gap-3 p-2 hover:bg-white rounded-lg transition-colors">
                    <div className="w-6 h-6 rounded bg-brand-1/20 text-brand-3 text-[10px] font-bold flex items-center justify-center shrink-0">OB</div>
                    <div>
                      <div className="text-[10px] text-brand-4/40">Today • 09:14</div>
                      <div className="text-xs text-brand-4">Order #1042 status — <span className="text-brand-2">auto-replied</span></div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-2 hover:bg-white rounded-lg transition-colors">
                    <div className="w-6 h-6 rounded bg-brand-2/20 text-brand-3 text-[10px] font-bold flex items-center justify-center shrink-0">SF</div>
                    <div>
                      <div className="text-[10px] text-brand-4/40">Today • 08:52</div>
                      <div className="text-xs text-brand-4">Customer inquiry — <span className="text-brand-2">summarised</span></div>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
