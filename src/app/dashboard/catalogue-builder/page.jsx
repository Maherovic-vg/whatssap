'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Loader2, BookOpen, GripVertical, Image as ImageIcon, Trash2, Printer, Palette, Layout } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function CatalogueBuilderPage() {
  const [storeData, setStoreData] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Design Settings
  const [bgColor, setBgColor] = useState('#ffffff');
  const [accentColor, setAccentColor] = useState('#2B5748');
  const [textColor, setTextColor] = useState('#111827');
  const [layoutType, setLayoutType] = useState('grid');
  
  // Products currently in the catalogue
  const [catalogueItems, setCatalogueItems] = useState([]);
  
  // View/Edit modes
  const [hasCatalogue, setHasCatalogue] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [storeRes, productsRes, catalogueRes] = await Promise.all([
          fetch('/api/store'),
          fetch('/api/products'),
          fetch('/api/catalogues')
        ]);
        
        let fetchedProducts = [];
        
        if (storeRes.ok) {
          const store = await storeRes.json();
          setStoreData(store);
        }
        
        if (productsRes.ok) {
          const prods = await productsRes.json();
          setProducts(prods);
          fetchedProducts = prods;
        }

        if (catalogueRes.ok) {
          const { catalogue } = await catalogueRes.json();
          if (catalogue) {
            setHasCatalogue(true);
            setIsEditing(false);
            setBgColor(catalogue.bgColor);
            setAccentColor(catalogue.accentColor);
            setTextColor(catalogue.textColor);
            setLayoutType(catalogue.layoutType);
            
            if (fetchedProducts.length > 0 && catalogue.productIds?.length > 0) {
              const mappedItems = catalogue.productIds
                .map(id => fetchedProducts.find(p => p.id === id))
                .filter(Boolean);
              setCatalogueItems(mappedItems);
            }
          } else {
            setHasCatalogue(false);
            setIsEditing(false);
          }
        }
      } catch (error) {
        console.error("Failed to fetch data:", error);
        toast.error("Failed to load data");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // --- Drag & Drop Handlers ---
  const handleDragStart = (e, product) => {
    e.dataTransfer.setData('application/json', JSON.stringify(product));
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleDragOver = (e) => {
    e.preventDefault(); // necessary to allow dropping
    e.dataTransfer.dropEffect = 'copy';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    try {
      const data = e.dataTransfer.getData('application/json');
      if (data) {
        const product = JSON.parse(data);
        
        // Check if already in catalogue
        if (catalogueItems.some(item => item.id === product.id)) {
          toast.info("Product is already in the catalogue");
          return;
        }
        
        setCatalogueItems(prev => [...prev, product]);
      }
    } catch (error) {
      console.error("Drop error", error);
    }
  };

  const handleRemove = (productId) => {
    setCatalogueItems(catalogueItems.filter(p => p.id !== productId));
  };

  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (catalogueItems.length === 0) {
      toast.error('Catalogue is empty!');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/catalogues', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          layoutType,
          bgColor,
          accentColor,
          textColor,
          productIds: catalogueItems.map(p => p.id)
        })
      });
      if (!res.ok) throw new Error('Failed to save');
      toast.success('Catalogue saved successfully!');
      setHasCatalogue(true);
      setIsEditing(false);
    } catch (error) {
      toast.error('Error saving catalogue');
    } finally {
      setSaving(false);
    }
  };

  const getItemsPerPage = () => {
    if (layoutType === 'grid') return 16;
    if (layoutType === 'list') return 10;
    if (layoutType === 'minimal') return 20;
    return 16;
  };

  const chunkArray = (array, size) => {
    const chunked = [];
    for (let i = 0; i < array.length; i += size) {
      chunked.push(array.slice(i, i + size));
    }
    return chunked.length > 0 ? chunked : [[]];
  };

  const pages = chunkArray(catalogueItems, getItemsPerPage());

  // --- Grouping Logic ---
  // 1. Group sidebar products
  const groupedProducts = products.reduce((acc, p) => {
    const cat = p.category?.name || 'Uncategorized';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(p);
    return acc;
  }, {});

  // 2. Group catalogue items
  const groupedCatalogue = catalogueItems.reduce((acc, p) => {
    const cat = p.category?.name || 'Uncategorized';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(p);
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-brand-3" />
      </div>
    );
  }

  // Empty State (No Catalogue, not editing)
  if (!hasCatalogue && !isEditing) {
    return (
      <div className="flex h-[calc(100vh-65px)] flex-col items-center justify-center bg-gray-50 p-8">
        <div className="bg-white p-10 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center text-center max-w-md">
          <div className="w-20 h-20 bg-brand-1/10 rounded-full flex items-center justify-center mb-6">
            <BookOpen className="w-10 h-10 text-brand-3" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">No Catalogue Yet</h2>
          <p className="text-gray-500 mb-8 leading-relaxed">
            Create a beautiful, multi-page product catalogue that you can print or export to PDF for your customers.
          </p>
          <Button 
            size="lg" 
            className="w-full bg-brand-3 hover:bg-brand-4 rounded-xl h-12 text-base font-semibold"
            onClick={() => setIsEditing(true)}
          >
            Create Your First Catalogue
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-65px)] overflow-hidden bg-gray-100 print:h-auto print:overflow-visible print:block print:bg-white">
      
      {/* LEFT SIDEBAR: Product Library (Only in Edit Mode) */}
      {isEditing && (
        <div className="w-80 border-r border-gray-200 bg-white flex flex-col h-full shrink-0 print:hidden">
        <div className="p-4 border-b border-gray-100 bg-gray-50/50">
          <h2 className="font-semibold text-gray-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-brand-3" />
            Product Library
          </h2>
          <p className="text-xs text-gray-500 mt-1">Drag items to the canvas to build your catalogue.</p>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
          {Object.entries(groupedProducts).length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-8">No products found.</p>
          ) : (
            Object.entries(groupedProducts).map(([categoryName, prods]) => (
              <div key={categoryName} className="mb-6">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">
                  {categoryName}
                </h3>
                <div className="flex flex-col gap-2">
                  {prods.map(product => (
                    <div 
                      key={product.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, product)}
                      className="group flex items-center gap-3 p-2 rounded-lg border border-gray-200 bg-white hover:border-brand-3 hover:shadow-sm cursor-grab active:cursor-grabbing transition-all"
                    >
                      <GripVertical className="w-4 h-4 text-gray-300 group-hover:text-brand-3 transition-colors" />
                      <div className="w-10 h-10 rounded-md bg-gray-100 overflow-hidden flex items-center justify-center shrink-0 border border-gray-100">
                        {product.imageUrl ? (
                          <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                        ) : (
                          <ImageIcon className="w-4 h-4 text-gray-400" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{product.name}</p>
                        <p className="text-xs text-gray-500 font-medium">{product.basePrice} {storeData?.currency || 'MAD'}</p>
                        {product.variants && product.variants.length > 0 && (
                          <p className="text-[10px] text-brand-3 font-semibold mt-0.5">{product.variants.length} Variations</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      )}
      
      {/* RIGHT SIDE: Canvas Area */}
      <div className="flex-1 flex flex-col h-full overflow-y-auto custom-scrollbar relative print:overflow-visible">
        
        {/* DESIGN SETTINGS TOOLBAR or VIEW MODE HEADER */}
        {isEditing ? (
          <div className="bg-white border-b border-gray-200 p-4 shrink-0 flex items-center justify-between shadow-sm z-10 sticky top-0 print:hidden">
          <div className="flex items-center gap-2">
            <Palette className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-semibold">Theme</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <label className="text-xs text-gray-500">Background</label>
              <input type="color" value={bgColor} onChange={e => setBgColor(e.target.value)} className="w-6 h-6 rounded cursor-pointer border-0 p-0" />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-gray-500">Accent</label>
              <input type="color" value={accentColor} onChange={e => setAccentColor(e.target.value)} className="w-6 h-6 rounded cursor-pointer border-0 p-0" />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-gray-500">Text</label>
              <select value={textColor} onChange={e => setTextColor(e.target.value)} className="text-xs border border-gray-200 rounded p-1">
                <option value="#111827">Dark</option>
                <option value="#ffffff">Light</option>
              </select>
            </div>
          </div>
          
          <div className="h-6 w-px bg-gray-200 mx-2" />
          
          <div className="flex items-center gap-2">
            <Layout className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-semibold">Layout</span>
          </div>
          <div className="flex items-center gap-3">
            {[
              { id: 'grid', label: 'Grid' },
              { id: 'list', label: 'List' },
              { id: 'minimal', label: 'Minimal' }
            ].map(l => (
              <button 
                key={l.id}
                onClick={() => setLayoutType(l.id)}
                className={cn(
                  "px-3 py-1.5 text-xs font-semibold rounded-md border transition-all",
                  layoutType === l.id 
                    ? "bg-brand-3 text-white border-brand-3 shadow-md" 
                    : "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100"
                )}
              >
                {l.label}
              </button>
            ))}
          </div>
          </div>
        ) : (
          <div className="bg-white border-b border-gray-200 px-6 py-4 shrink-0 flex items-center justify-between shadow-sm z-10 sticky top-0 print:hidden">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Catalogue Preview</h2>
              <p className="text-sm text-gray-500">This is how your catalogue looks when printed or saved as PDF.</p>
            </div>
            <Button 
              variant="outline" 
              className="border-gray-300 text-gray-700 bg-white hover:bg-gray-50 rounded-lg px-6"
              onClick={() => setIsEditing(true)}
            >
              Edit Catalogue
            </Button>
          </div>
        )}

        {/* Pages Container */}
        <div className="flex flex-col gap-12 items-center w-full pb-32">
          {pages.map((pageItems, pageIndex) => {
            const groupedPage = pageItems.reduce((acc, item) => {
              const cat = item.category?.name || 'Uncategorized';
              if (!acc[cat]) acc[cat] = [];
              if (!acc[cat].find(p => p.id === item.id)) {
                acc[cat].push(item);
              }
              return acc;
            }, {});

            return (
              <div 
                key={pageIndex}
                className="shadow-2xl relative transition-all w-[210mm] min-h-[297mm] p-[20mm] flex flex-col print:w-full print:min-h-0 print:p-0 print:shadow-none print:break-inside-avoid"
                style={{ 
                  backgroundColor: bgColor,
                  color: textColor,
                  WebkitPrintColorAdjust: 'exact',
                  printColorAdjust: 'exact',
                  pageBreakAfter: 'always'
                }}
                onDragOver={isEditing ? handleDragOver : undefined}
                onDrop={isEditing ? handleDrop : undefined}
              >
                {/* Document Header (Store Info) - Only on first page */}
                {pageIndex === 0 && (
                  <div className="flex items-center justify-between border-b-2 pb-4 mb-4" style={{ borderColor: accentColor }}>
                    <div className="flex items-center gap-4">
                      {storeData?.logoUrl ? (
                        <img src={storeData.logoUrl} alt="Store Logo" className="w-16 h-16 object-contain" />
                      ) : (
                        <div className="w-16 h-16 bg-gray-100 rounded flex items-center justify-center">
                          <ImageIcon className="w-6 h-6 text-gray-400" />
                        </div>
                      )}
                      <div>
                        <h1 className="text-2xl font-black tracking-tight" style={{ color: textColor }}>{storeData?.name || 'Your Store Name'}</h1>
                        <p className="text-sm opacity-70 mt-1 font-medium" style={{ color: textColor }}>Product Catalogue</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Document Body (Drop Zone) */}
                <div className="flex-1">
                  {pageItems.length === 0 && pageIndex === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-gray-400 border-2 border-dashed border-gray-200 rounded-xl p-12 mt-12">
                      <BookOpen className="w-12 h-12 mb-4 opacity-50" />
                      <p className="text-lg font-medium">Drag and drop products here</p>
                      <p className="text-sm opacity-75 mt-2 text-center max-w-sm">Products will be automatically arranged by category to create a beautiful PDF layout.</p>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-10">
                      {Object.entries(groupedPage).map(([categoryName, prods]) => (
                        <div key={categoryName} className="mb-6">
                          {/* Category Header */}
                          <div className="flex items-center gap-3 mb-3">
                            <h2 className="text-lg font-bold" style={{ color: accentColor }}>{categoryName}</h2>
                            <div className="flex-1 h-px opacity-30" style={{ backgroundColor: accentColor }} />
                          </div>
                          
                          {/* Products Container */}
                          <div className={cn(
                            layoutType === 'grid' && "grid grid-cols-4 gap-3",
                            layoutType === 'list' && "grid grid-cols-2 gap-4",
                            layoutType === 'minimal' && "grid grid-cols-5 gap-3"
                          )}>
                            {prods.map(product => {
                              const hasVariants = product.variants && product.variants.length > 0;
                              return (
                              <div key={product.id} className={cn(
                                "group relative transition-all bg-white rounded-lg shadow-sm border border-gray-100 hover:shadow-md",
                                layoutType === 'grid' && "flex flex-col gap-2 p-2",
                                layoutType === 'list' && "flex gap-3 p-3 w-full",
                                layoutType === 'minimal' && "flex flex-col gap-1 p-2 border-b border-transparent shadow-none hover:shadow-none bg-transparent"
                              )}>
                                {/* Remove button */}
                                {isEditing && (
                                  <button 
                                    onClick={() => handleRemove(product.id)}
                                    className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm z-10 print:hidden"
                                    title="Remove from catalogue"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                )}
                                
                                {/* Image */}
                                <div className={cn(
                                  "bg-gray-50 rounded-md overflow-hidden shrink-0 border border-gray-100 relative",
                                  layoutType === 'grid' && "w-full aspect-square",
                                  layoutType === 'list' && "w-20 h-auto min-h-20",
                                  layoutType === 'minimal' && "w-full aspect-square"
                                )}>
                                  {product.imageUrl ? (
                                    <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover absolute inset-0" />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center absolute inset-0">
                                      <ImageIcon className="w-6 h-6 text-gray-300" />
                                    </div>
                                  )}
                                </div>
                                
                                {/* Product Details */}
                                <div className={cn(
                                  "flex flex-col",
                                  layoutType === 'grid' && "justify-between flex-1",
                                  layoutType === 'list' && "flex-1 py-0.5",
                                  layoutType === 'minimal' && "text-center mt-1"
                                )}>
                                  <div>
                                    <h3 className="font-bold leading-tight mb-0.5 text-sm" style={{ color: layoutType === 'minimal' ? textColor : '#111827' }}>{product.name}</h3>
                                    {product.description && layoutType !== 'minimal' && (
                                      <p className="text-[10px] text-gray-500 line-clamp-2 leading-relaxed mb-1.5">{product.description}</p>
                                    )}
                                    
                                    {/* Variations rendering for List layout */}
                                    {hasVariants && layoutType === 'list' && (
                                      <div className="flex flex-col gap-1.5 mt-2">
                                        {product.variants.map(v => {
                                          const attrs = v.attributes ? Object.values(v.attributes).join(' / ') : v.sku;
                                          const variantPrice = v.price || product.basePrice;
                                          return (
                                            <div key={v.id} className="flex items-center gap-2 border-b border-gray-100 pb-1.5 last:border-0 last:pb-0">
                                              <div className="w-6 h-6 bg-gray-50 rounded overflow-hidden border border-gray-100 shrink-0">
                                                {v.image ? (
                                                  <img src={v.image} alt={attrs} className="w-full h-full object-cover" />
                                                ) : (
                                                  <div className="w-full h-full flex items-center justify-center bg-gray-100"><ImageIcon className="w-3 h-3 text-gray-300" /></div>
                                                )}
                                              </div>
                                              <div className="flex-1 min-w-0">
                                                <p className="text-[10px] font-semibold text-gray-800 truncate">{attrs}</p>
                                              </div>
                                              <span className="text-xs font-bold shrink-0" style={{ color: accentColor }}>{variantPrice} {storeData?.currency}</span>
                                            </div>
                                          );
                                        })}
                                      </div>
                                    )}
                                  </div>
                                  
                                  {/* Price / Info Footer */}
                                  {!hasVariants || layoutType !== 'list' ? (
                                    <div className="mt-1 font-black text-sm" style={{ color: accentColor }}>
                                      {hasVariants && layoutType === 'minimal' ? 'From ' : ''}{product.basePrice} <span className="text-[10px] font-semibold">{storeData?.currency || 'MAD'}</span>
                                    </div>
                                  ) : null}
                                  
                                  {/* Variations badge for Grid/Minimal */}
                                  {hasVariants && layoutType !== 'list' && (
                                    <div className={cn(
                                      "text-[9px] font-semibold mt-0.5",
                                      layoutType === 'minimal' ? "text-center opacity-70" : "text-gray-500"
                                    )} style={layoutType === 'minimal' ? { color: textColor } : {}}>
                                      + {product.variants.length} variations
                                    </div>
                                  )}
                                </div>
                              </div>
                            )})}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                
                {/* Document Footer (Store Info) - Only on last page */}
                {pageIndex === pages.length - 1 && (
                  <div className="mt-6 pt-4 border-t opacity-80 flex flex-col items-center justify-center text-center text-[10px] print:break-inside-avoid" style={{ borderColor: accentColor, color: textColor }}>
                    <h3 className="font-bold text-xs mb-1">{storeData?.name}</h3>
                    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
                      {storeData?.email && <p>Email: {storeData.email}</p>}
                      {storeData?.phone && <p>Tel: {storeData.phone}</p>}
                      {storeData?.address && <p>{storeData.address}</p>}
                      {storeData?.city && <p>{storeData.city}{storeData?.country ? `, ${storeData.country}` : ''}</p>}
                    </div>
                  </div>
                )}

                {/* Page Number Indicator */}
                <div className="mt-4 text-center text-[9px] font-semibold opacity-40 print:hidden" style={{ color: textColor }}>
                  Page {pageIndex + 1} of {pages.length}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      
      {/* Action Buttons Overlay (Fixed to screen, not canvas) */}
      <div className="fixed bottom-8 right-8 print:hidden flex items-center gap-4">
        {isEditing ? (
          <Button 
            size="lg" 
            variant="outline"
            className="bg-white hover:bg-gray-50 shadow-lg text-gray-700 rounded-full px-6"
            onClick={handleSave}
            disabled={catalogueItems.length === 0 || saving}
          >
            {saving ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : null}
            Save Catalogue
          </Button>
        ) : null}
      </div>
      
    </div>
  );
}
