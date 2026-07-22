'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { Save, Globe, MapPin, Truck, Check, ChevronsUpDown, ArrowRight, Loader2, Search } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { cn } from "@/lib/utils";

export default function DeliveryTariffsPage() {
  const [selectedCountry, setSelectedCountry] = useState('');
  const [loadingStore, setLoadingStore] = useState(true);

  const [loadingCities, setLoadingCities] = useState(false);
  const [loadingTariffs, setLoadingTariffs] = useState(false);
  const [saving, setSaving] = useState(false);
  
  const [tariffs, setTariffs] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch Store to get its country
  useEffect(() => {
    const fetchStore = async () => {
      try {
        const res = await fetch('/api/store');
        if (res.ok) {
          const data = await res.json();
          if (data && data.country) {
            setSelectedCountry(data.country);
          } else {
            toast.error("Please configure your store's country first.");
          }
        }
      } catch (err) {
        console.error('Failed to fetch store', err);
        toast.error("Failed to load store information.");
      } finally {
        setLoadingStore(false);
      }
    };
    fetchStore();
  }, []);

  // Fetch Cities and existing tariffs when Country changes
  useEffect(() => {
    const fetchCitiesAndTariffs = async () => {
      if (!selectedCountry) {
        setTariffs([]);
        return;
      }

      setLoadingCities(true);
      setLoadingTariffs(true);
      
      try {
        // 1. Fetch Cities
        const citiesRes = await fetch('https://countriesnow.space/api/v0.1/countries/cities', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ country: selectedCountry })
        });
        const citiesJson = await citiesRes.json();
        const cityList = citiesJson.error ? [] : citiesJson.data.sort();

        // 2. Fetch existing tariffs from our DB
        const tariffsRes = await fetch(`/api/delivery-tariffs?country=${encodeURIComponent(selectedCountry)}`);
        const existingTariffs = await tariffsRes.json();
        const safeExistingTariffs = Array.isArray(existingTariffs) ? existingTariffs : [];

        // 3. Merge them
        // We create an array of objects for all cities
        const merged = cityList.map(city => {
          const existing = safeExistingTariffs.find(t => t.city === city);
          return {
            city,
            timing: existing ? (existing.timing || '') : '',
            price: existing && existing.price !== null ? existing.price : '',
            isActive: existing ? existing.isActive : true,
            isModified: false // track if user changed this row
          };
        });

        setTariffs(merged);
      } catch (err) {
        console.error('Failed to fetch data', err);
        toast.error("Failed to load delivery data for this country");
        setTariffs([]);
      } finally {
        setLoadingCities(false);
        setLoadingTariffs(false);
      }
    };
    fetchCitiesAndTariffs();
  }, [selectedCountry]);

  const handleTariffChange = (city, field, value) => {
    setTariffs(prev => prev.map(t => 
      t.city === city ? { ...t, [field]: value, isModified: true } : t
    ));
  };

  const filteredTariffs = tariffs.filter(t => 
    t.city.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSave = async () => {
    if (!selectedCountry) return;
    
    // Only send the ones that have been modified by the user, OR have existing data
    // so we don't save 300 empty rows.
    const toSave = tariffs.filter(t => t.isModified || t.price !== '' || t.timing !== '');

    if (toSave.length === 0) {
      toast.info("No tariffs to save");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/delivery-tariffs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          country: selectedCountry,
          tariffs: toSave.map(t => ({
            city: t.city,
            timing: t.timing,
            price: t.price,
            isActive: t.isActive
          }))
        })
      });

      if (!res.ok) throw new Error("Failed to save");
      
      toast.success("Delivery tariffs saved successfully!");
      
      // Reset modified flags
      setTariffs(tariffs.map(t => ({ ...t, isModified: false })));
      
    } catch (error) {
      console.error(error);
      toast.error("An error occurred while saving tariffs");
    } finally {
      setSaving(false);
    }
  };

  const activeCount = tariffs.filter(t => t.isActive && (t.price !== '' || t.timing !== '')).length;

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 custom-scrollbar">
      <div className="max-w-9xl mx-auto p-4 sm:p-5 lg:p-4">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
              <Truck className="w-6 h-6 text-brand-3" />
              Delivery Tariffs
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Configure shipping times and prices for different cities.
            </p>
          </div>
          <Button 
            onClick={handleSave}
            disabled={saving || tariffs.length === 0} 
            className="w-full sm:w-auto bg-brand-3 hover:bg-brand-4 text-white shadow-md shadow-brand-3/20 transition-all"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Save className="w-4 h-4 mr-2" />
            )}
            Save Tariffs
          </Button>
        </div>

        {/* Content Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-[calc(100vh-220px)] min-h-[500px]">
          
          {/* Top Controls */}
          <div className="p-5 border-b border-gray-100 bg-gray-50/50 flex flex-col sm:flex-row items-center gap-4">
            <div className="flex-1 w-full max-w-sm">
              <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">Store Country</Label>
              <div className="w-full h-10 px-3 flex items-center bg-white border border-gray-200 rounded-md shadow-sm text-sm font-medium text-gray-900 cursor-not-allowed opacity-80">
                {loadingStore ? "Loading..." : (selectedCountry || "Not configured")}
              </div>
            </div>
            
            {selectedCountry && !loadingCities && (
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mt-6 sm:mt-0 ml-auto w-full sm:w-auto">
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                  <Input 
                    placeholder="Search city..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 h-10 w-full"
                  />
                </div>
                <div className="flex items-center gap-3 bg-brand-1/10 px-4 py-2.5 rounded-lg border border-brand-1/20 shrink-0">
                  <Globe className="w-4 h-4 text-brand-3" />
                  <span className="text-sm font-medium text-brand-4">
                    {tariffs.length} total <span className="text-brand-3 opacity-60 px-1">•</span> {activeCount} configured
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Table Container */}
          <div className="flex-1 overflow-auto custom-scrollbar relative">
            {!selectedCountry ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8 bg-white">
                <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center mb-4 border border-gray-100 shadow-sm">
                  <MapPin className="w-6 h-6 text-gray-300" />
                </div>
                <h3 className="text-base font-semibold text-gray-900 mb-1">Store Country Missing</h3>
                <p className="text-sm text-gray-500 max-w-sm">Please configure your store's country in the Store settings to view and configure delivery tariffs.</p>
              </div>
            ) : loadingCities || loadingTariffs ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8 bg-white/80 backdrop-blur-sm z-10">
                <Loader2 className="w-8 h-8 text-brand-3 animate-spin mb-4" />
                <p className="text-sm font-medium text-gray-600">Loading cities and tariffs...</p>
              </div>
            ) : (
              <div className="min-w-[700px]">
                {/* Table Header */}
                <div className="sticky top-0 bg-white border-b border-gray-200 flex px-6 py-3 z-10 shadow-sm">
                  <div className="w-[30%] flex-shrink-0 text-xs font-semibold text-gray-500 uppercase tracking-wider">City Name</div>
                  <div className="w-[35%] flex-shrink-0 text-xs font-semibold text-gray-500 uppercase tracking-wider px-4">Delivery Time (e.g. 24h-48h)</div>
                  <div className="w-[25%] flex-shrink-0 text-xs font-semibold text-gray-500 uppercase tracking-wider px-4">Price (MAD)</div>
                  <div className="w-[10%] flex-shrink-0 text-xs font-semibold text-gray-500 uppercase tracking-wider text-center">Status</div>
                </div>
                
                {/* Table Body */}
                <div className="divide-y divide-gray-100">
                  {filteredTariffs.length > 0 ? (
                    filteredTariffs.map((tariff) => (
                      <div key={tariff.city} className="flex px-6 py-2.5 items-center hover:bg-gray-50/80 transition-colors group">
                        
                        {/* City Name */}
                        <div className="w-[30%] flex-shrink-0 flex items-center gap-3">
                          <div className={cn("w-1.5 h-1.5 rounded-full", tariff.price !== '' || tariff.timing !== '' ? "bg-green-500" : "bg-gray-300")} />
                          <span className="text-sm font-medium text-gray-900">{tariff.city}</span>
                        </div>
                        
                        {/* Delivery Timing */}
                        <div className="w-[35%] flex-shrink-0 px-4">
                          <select
                            value={tariff.timing}
                            onChange={(e) => handleTariffChange(tariff.city, 'timing', e.target.value)}
                            className="flex h-8 w-full items-center justify-between rounded-md border border-gray-200 bg-white px-3 py-1 text-sm shadow-sm transition-colors focus:outline-none focus:ring-1 focus:ring-brand-3 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <option value="">Select timing...</option>
                            <option value="12 Hours">12 Hours</option>
                            <option value="24 Hours">24 Hours</option>
                            <option value="48 Hours">48 Hours</option>
                            <option value="72 Hours">72 Hours</option>
                            <option value="1-2 Days">1-2 Days</option>
                            <option value="2-3 Days">2-3 Days</option>
                            <option value="3-5 Days">3-5 Days</option>
                            <option value="1 Week">1 Week</option>
                            <option value="2 Weeks">2 Weeks</option>
                          </select>
                        </div>
                        
                        {/* Delivery Price */}
                        <div className="w-[25%] flex-shrink-0 px-4">
                          <Input 
                            type="number"
                            step="0.01"
                            value={tariff.price}
                            onChange={(e) => handleTariffChange(tariff.city, 'price', e.target.value)}
                            placeholder="0.00"
                            className="h-8 text-sm shadow-none border-gray-200 group-hover:border-gray-300 focus-visible:ring-brand-3 focus-visible:border-brand-3 transition-colors bg-white"
                          />
                        </div>
                        
                        {/* Status Toggle */}
                        <div className="w-[10%] flex-shrink-0 flex justify-center">
                          <Switch 
                            checked={tariff.isActive}
                            onCheckedChange={(val) => handleTariffChange(tariff.city, 'isActive', val)}
                            className="data-[state=checked]:bg-brand-3"
                          />
                        </div>
                        
                      </div>
                    ))
                  ) : (
                    <div className="p-8 text-center text-sm text-gray-500">
                      {searchQuery ? "No cities match your search." : "No cities found for this country."}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
