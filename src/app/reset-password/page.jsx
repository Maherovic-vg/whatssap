'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: '',
  });

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      setLoading(false);
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      setLoading(false);
      return;
    }

    try {
      // Simulate reset API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      router.push('/login?reset=success');
    } catch (err) {
      setError('Failed to reset password. The link might be expired.');
    } finally {
      setLoading(false);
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
                <span className="font-serif italic font-light mr-2 tracking-normal text-brand-2">Set new</span>
                <span className="font-semibold text-brand-3">Password</span>
              </h1>
              <p className="text-brand-4/70 text-xs">
                Your new password must be different from previously used passwords.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 text-xs text-red-600 bg-red-50 rounded-lg border border-red-100">
                  {error}
                </div>
              )}

              <div className="space-y-1">
                <Label htmlFor="password" className="text-[10px] font-semibold text-brand-4/80 uppercase tracking-wider">New Password</Label>
                <Input id="password" name="password" type="password" placeholder="Must be at least 8 characters" value={formData.password} onChange={handleChange} required className={flatInputClass} />
              </div>

              <div className="space-y-1">
                <Label htmlFor="confirmPassword" className="text-[10px] font-semibold text-brand-4/80 uppercase tracking-wider">Confirm Password</Label>
                <Input id="confirmPassword" name="confirmPassword" type="password" placeholder="Confirm your new password" value={formData.confirmPassword} onChange={handleChange} required className={flatInputClass} />
              </div>

              <Button type="submit" disabled={loading} className="w-full h-11 bg-brand-3 hover:bg-brand-4 text-white transition-all shadow-none rounded-lg mt-4 font-medium">
                {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Resetting password...</> : 'Reset Password'}
              </Button>
            </form>

            <div className="text-center text-xs text-brand-4/70 pt-2">
              <Link href="/login" className="font-semibold text-brand-3 hover:text-brand-4 transition-colors flex items-center justify-center gap-1">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
                Back to log in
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
