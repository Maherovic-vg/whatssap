'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/useAuthStore';

export default function LoginPage() {
  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    remember: false,
  });

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData(prev => ({ ...prev, [e.target.name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email, password: formData.password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Login failed');
      }

      toast.success('Login successful!');
      
      // Save user to Zustand store
      setUser(data.user);

      // Redirect based on role
      if (data.user.role === 'admin') {
        router.push('/admin-dashboard');
      } else {
        router.push('/dashboard');
      }
      
    } catch (err) {
      toast.error(err.message);
      setLoading(false); // Only set to false on error, keep true for smooth redirect on success
    }
  };

  const flatInputClass = "bg-[#f5f5f5] border-transparent hover:border-brand-1 focus-visible:ring-1 focus-visible:ring-brand-3 focus-visible:bg-white transition-all shadow-none h-10 text-sm rounded-lg text-brand-4";

  return (
    <div className="h-screen w-screen bg-white font-sans overflow-hidden">
      {/* Outer structural frame */}
      <div className="w-full h-full flex flex-col lg:flex-row relative">
        
        {/* Decorative corner markers */}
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
                <span className="font-serif italic font-light mr-2 tracking-normal text-brand-2">Welcome</span>
                <span className="font-semibold text-brand-3">Back</span>
              </h1>
              <p className="text-brand-4/70 text-xs">
                Log in to your account to continue.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">


              <div className="space-y-1">
                <Label htmlFor="email" className="text-[10px] font-semibold text-brand-4/80 uppercase tracking-wider">Email</Label>
                <Input id="email" name="email" type="email" placeholder="you@example.com" value={formData.email} onChange={handleChange} required className={flatInputClass} />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-[10px] font-semibold text-brand-4/80 uppercase tracking-wider">Password</Label>
                  <Link href="/forgot-password" className="text-[10px] font-semibold text-brand-3 hover:text-brand-4 transition-colors">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Input id="password" name="password" type={showPassword ? "text" : "password"} placeholder="Enter your password" value={formData.password} onChange={handleChange} required className={`${flatInputClass} pr-10`} />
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
                  id="remember"
                  name="remember"
                  checked={formData.remember}
                  onChange={handleChange}
                  className="w-3.5 h-3.5 rounded border-gray-300 text-brand-3 focus:ring-brand-3 cursor-pointer"
                />
                <Label htmlFor="remember" className="text-[10px] text-brand-4/70 font-normal cursor-pointer leading-none">
                  Remember me
                </Label>
              </div>

              <Button type="submit" disabled={loading} className="w-full h-11 bg-brand-3 hover:bg-brand-4 text-white transition-all shadow-none rounded-lg mt-2 font-medium">
                {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Logging in...</> : 'Log in'}
              </Button>
            </form>

            <div className="text-center text-xs text-brand-4/70 pt-2">
              Don't have an account?{' '}
              <Link href="/create-account" className="font-semibold text-brand-3 hover:text-brand-4 transition-colors">
                Create an account
              </Link>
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
                    <div className="px-3 py-1.5 bg-white shadow-sm border border-brand-1/10 rounded-md text-xs font-medium text-brand-3 flex items-center gap-2">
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
                <div className="bg-white p-4 rounded-xl border border-transparent shadow-sm space-y-3">
                  <h4 className="text-xs font-medium text-brand-4/60">Auto-Replies Today</h4>
                  <div className="text-3xl font-light text-brand-3">124</div>
                  <div className="h-1 bg-brand-1/20 rounded-full overflow-hidden">
                    <div className="h-full bg-brand-1 w-2/3" />
                  </div>
                  <p className="text-[10px] text-brand-2">+12% vs yesterday</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-transparent shadow-sm space-y-3">
                  <h4 className="text-xs font-medium text-brand-4/60">Time Saved</h4>
                  <div className="text-3xl font-light text-brand-3">4.5h</div>
                  <div className="h-1 bg-brand-1/20 rounded-full overflow-hidden">
                    <div className="h-full bg-brand-2 w-4/5" />
                  </div>
                  <p className="text-[10px] text-brand-2">+0.8h vs last week</p>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-transparent shadow-sm overflow-hidden">
                <div className="px-4 py-3 border-b border-gray-50 text-xs font-medium text-brand-4/60 flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-brand-1" />
                  Recent AI activity
                </div>
                <div className="p-2 space-y-1">
                  <div className="flex items-start gap-3 p-2 hover:bg-gray-50 rounded-lg transition-colors">
                    <div className="w-6 h-6 rounded bg-brand-1/20 text-brand-3 text-[10px] font-bold flex items-center justify-center shrink-0">OB</div>
                    <div>
                      <div className="text-[10px] text-brand-4/40">Today • 09:14</div>
                      <div className="text-xs text-brand-4">Order #1042 status — <span className="text-brand-2">auto-replied</span></div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-2 hover:bg-gray-50 rounded-lg transition-colors">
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
