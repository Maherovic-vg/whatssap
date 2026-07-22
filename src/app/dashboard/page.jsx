'use client';

import { useState, useEffect } from 'react';
import { Package, Tags, CheckCircle, TrendingUp, MoreHorizontal } from 'lucide-react';

export default function DashboardPage() {
  const [stats, setStats] = useState({
    categories: 0,
    products: 0,
    activeProducts: 0,
    avgPrice: 0,
  });

  useEffect(() => {
    async function fetchStats() {
      try {
        const [catsRes, prodsRes] = await Promise.all([
          fetch('/api/categories'),
          fetch('/api/products')
        ]);
        const categories = await catsRes.json();
        const products = await prodsRes.json();
        const cats = Array.isArray(categories) ? categories : [];
        const prods = Array.isArray(products) ? products : [];
        
        setStats({
          categories: cats.length,
          products: prods.length,
          activeProducts: prods.filter(p => p.isActive).length,
          avgPrice: prods.length ? (prods.reduce((acc, curr) => acc + (curr.basePrice || 0), 0) / prods.length).toFixed(2) : 0
        });
      } catch (err) {
        console.error(err);
      }
    }
    fetchStats();
  }, []);

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header section */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">Welcome back, Store Owner</h1>
        <p className="text-sm text-gray-500 mt-1">Manage your store metrics and configurations.</p>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { title: 'Total Categories', value: stats.categories, trend: '+5%', icon: Tags, color: 'bg-[#3D75F3]' },
          { title: 'Total Products', value: stats.products, trend: '+12%', icon: Package, color: 'bg-[#F5A623]' },
          { title: 'Active Products', value: stats.activeProducts, trend: '+8%', icon: CheckCircle, color: 'bg-[#10B981]' },
          { title: 'Avg Price (MAD)', value: stats.avgPrice, trend: '+2%', icon: TrendingUp, color: 'bg-[#E35472]' }
        ].map((metric, i) => (
          <div key={i} className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white ${metric.color}`}>
                  <metric.icon className="w-4 h-4" />
                </div>
                <span className="font-semibold text-gray-900 text-sm">{metric.title}</span>
              </div>
              <button className="text-gray-400 hover:text-gray-600"><MoreHorizontal className="w-5 h-5" /></button>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-2 tracking-tight">{metric.value}</div>
            <div className="text-[12px] font-medium text-green-600 flex items-center gap-1.5 mt-3">
              <TrendingUp className="w-3.5 h-3.5" /> {metric.trend} <span className="text-gray-400 font-normal">vs last month</span>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
