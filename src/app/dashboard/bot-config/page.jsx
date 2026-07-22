'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Loader2, Bot, MessageSquare, Save, Settings, PackageSearch, ShoppingBag, BookOpen, MapPin, Truck, Map, Globe, Edit3, CheckCircle2, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

const CustomToggle = ({ checked, onChange, disabled }) => (
  <button
    type="button"
    disabled={disabled}
    onClick={() => onChange(!checked)}
    className={cn(
      "relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-brand-3 focus:ring-offset-2",
      checked ? "bg-brand-3" : "bg-gray-200",
      disabled ? "opacity-50 cursor-not-allowed" : ""
    )}
  >
    <span
      className={cn(
        "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
        checked ? "translate-x-5" : "translate-x-0"
      )}
    />
  </button>
);

export default function BotConfigPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(true);
  const [config, setConfig] = useState({
    botName: '',
    botLanguage: 'en',
    welcomeMessage: '',
    canSearchProducts: true,
    canTakeOrders: false,
    canSendCatalogue: true,
    canSendStoreInfo: true,
    canGetDeliveryTariffs: true,
    canTrackOrder: false
  });

  useEffect(() => {
    async function fetchConfig() {
      try {
        const res = await fetch('/api/bot-config');
        if (res.ok) {
          const data = await res.json();
          if (data.config) {
            setConfig(data.config);
            setIsEditing(!data.exists); // Start in view mode if it exists
          }
        } else {
          toast.error("Failed to load bot configuration");
        }
      } catch (error) {
        console.error("Error fetching bot config:", error);
        toast.error("An error occurred while loading");
      } finally {
        setLoading(false);
      }
    }
    fetchConfig();
  }, []);

  const handleChange = (field, value) => {
    setConfig(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/bot-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });
      
      if (res.ok) {
        toast.success("Bot configuration saved successfully!");
        setIsEditing(false); // Switch to view mode on success
      } else {
        toast.error("Failed to save configuration");
      }
    } catch (error) {
      console.error("Error saving bot config:", error);
      toast.error("An error occurred while saving");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-brand-3" />
      </div>
    );
  }

  const permissions = [
    {
      id: 'canSearchProducts',
      title: 'Search Products',
      description: 'Allow bot to search products, prices, and variations based on customer requests.',
      icon: <PackageSearch className="w-5 h-5 text-blue-500" />
    },
    {
      id: 'canTakeOrders',
      title: 'Take Orders Automatically',
      description: 'Allow bot to securely process customer orders and drop them into your dashboard.',
      icon: <ShoppingBag className="w-5 h-5 text-emerald-500" />
    },
    {
      id: 'canSendCatalogue',
      title: 'Send PDF Catalogue',
      description: 'Allow bot to send your beautifully generated catalogue to users upon request.',
      icon: <BookOpen className="w-5 h-5 text-amber-500" />
    },
    {
      id: 'canSendStoreInfo',
      title: 'Send Store Information',
      description: 'Allow bot to provide physical address, phone number, and basic store data.',
      icon: <MapPin className="w-5 h-5 text-rose-500" />
    },
    {
      id: 'canGetDeliveryTariffs',
      title: 'Get Delivery Tariffs',
      description: 'Allow bot to estimate delivery costs and timing based on the customer\'s city.',
      icon: <Truck className="w-5 h-5 text-indigo-500" />
    },
    {
      id: 'canTrackOrder',
      title: 'Track & Check Orders',
      description: 'Allow bot to provide order status and tracking updates via tracking numbers.',
      icon: <Map className="w-5 h-5 text-orange-500" />
    }
  ];

  return (
    <div className="max-w-4xl mx-auto p-4 lg:p-8 pb-32">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Bot className="w-6 h-6 text-brand-3" />
            Bot Configuration
          </h1>
          <p className="text-gray-500 mt-1">Set up your AI assistant's permissions, welcome prompts, and behavior.</p>
        </div>
        {isEditing ? (
          <Button 
            onClick={handleSave} 
            disabled={saving}
            className="bg-brand-3 hover:bg-brand-4 shadow-md rounded-xl px-6"
          >
            {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
            Save Changes
          </Button>
        ) : (
          <Button 
            onClick={() => setIsEditing(true)} 
            variant="outline"
            className="bg-white border-gray-300 text-gray-700 hover:bg-gray-50 shadow-sm rounded-xl px-6"
          >
            <Edit3 className="w-4 h-4 mr-2" />
            Edit Configuration
          </Button>
        )}
      </div>

      <div className="space-y-6">
        {/* General Settings */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center gap-2 mb-6 border-b border-gray-100 pb-4">
            <Settings className="w-5 h-5 text-brand-3" />
            <h2 className="text-lg font-semibold text-gray-900">General Identity</h2>
          </div>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Bot Name</label>
              {isEditing ? (
                <>
                  <input
                    type="text"
                    value={config.botName}
                    onChange={(e) => handleChange('botName', e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:border-brand-3 focus:ring-2 focus:ring-brand-3 focus:ring-opacity-20 transition-all outline-none"
                    placeholder="e.g. MyStore AI Assistant"
                  />
                  <p className="text-xs text-gray-500 mt-1.5">This name might be used by the bot when introducing itself.</p>
                </>
              ) : (
                <div className="px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-gray-900 font-medium">
                  {config.botName || 'Not Set'}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <Globe className="w-4 h-4 text-gray-400" />
                Bot Primary Language
              </label>
              {isEditing ? (
                <>
                  <select
                    value={config.botLanguage}
                    onChange={(e) => handleChange('botLanguage', e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:border-brand-3 focus:ring-2 focus:ring-brand-3 focus:ring-opacity-20 transition-all outline-none appearance-none bg-white"
                  >
                    <option value="en">🇬🇧 English</option>
                    <option value="fr">🇫🇷 French</option>
                    <option value="ar">🇲🇦 Arabic</option>
                  </select>
                  <p className="text-xs text-gray-500 mt-1.5">The main language your bot will use to communicate.</p>
                </>
              ) : (
                <div className="px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-gray-900 font-medium flex items-center gap-2">
                  {config.botLanguage === 'en' && '🇬🇧 English'}
                  {config.botLanguage === 'fr' && '🇫🇷 French'}
                  {config.botLanguage === 'ar' && '🇲🇦 Arabic'}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-gray-400" />
                Welcome Message / Introduction Prompt
              </label>
              {isEditing ? (
                <>
                  <textarea
                    value={config.welcomeMessage}
                    onChange={(e) => handleChange('welcomeMessage', e.target.value)}
                    rows={4}
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-brand-3 focus:ring-2 focus:ring-brand-3 focus:ring-opacity-20 transition-all outline-none resize-none"
                    placeholder="e.g. Hello! I am {{botName}}. How can I help you today?"
                  />
                  <p className="text-xs text-gray-500 mt-1.5">This sets the tone and initial greeting. Use <b>{`{{botName}}`}</b> as a variable to automatically insert the bot's name!</p>
                </>
              ) : (
                <div className="px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-gray-900 min-h-[100px] whitespace-pre-wrap leading-relaxed">
                  {config.welcomeMessage || 'Not Set'}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Permissions & Behaviors */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center gap-2 mb-6 border-b border-gray-100 pb-4">
            <Bot className="w-5 h-5 text-brand-3" />
            <h2 className="text-lg font-semibold text-gray-900">Bot Features & Permissions</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {permissions.map((perm) => (
              <div 
                key={perm.id} 
                className={cn(
                  "flex items-start justify-between p-4 rounded-xl border transition-all duration-200",
                  config[perm.id] ? "border-brand-3/30 bg-brand-1/5" : "border-gray-200 bg-gray-50 hover:bg-gray-100"
                )}
              >
                <div className="flex items-start gap-3 pr-4">
                  <div className="mt-0.5 p-2 bg-white rounded-lg shadow-sm border border-gray-100">
                    {perm.icon}
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">{perm.title}</h3>
                    <p className="text-xs text-gray-500 mt-1 leading-relaxed">{perm.description}</p>
                  </div>
                </div>
                <div className="pt-1 flex-shrink-0">
                  {isEditing ? (
                    <CustomToggle 
                      checked={config[perm.id]}
                      onChange={(val) => handleChange(perm.id, val)}
                    />
                  ) : (
                    <div className="flex items-center gap-2">
                      {config[perm.id] ? (
                        <span className="flex items-center gap-1.5 text-xs font-semibold text-brand-3 bg-brand-1/20 px-2 py-1 rounded-md">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Enabled
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 bg-gray-200/50 px-2 py-1 rounded-md">
                          <XCircle className="w-3.5 h-3.5" />
                          Disabled
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
    </div>
  );
}
