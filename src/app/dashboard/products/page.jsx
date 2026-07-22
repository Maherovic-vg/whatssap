'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { 
  flexRender, 
  getCoreRowModel, 
  useReactTable, 
  getPaginationRowModel,
  getFilteredRowModel,
  getSortedRowModel
} from '@tanstack/react-table';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { GlobalModal } from '@/components/ui/reusable-modal';
import { Plus, Search, MoreHorizontal, Edit, Trash2, ArrowUpDown, Package, Filter, ChevronDown, CheckCircle, TrendingUp, Eye } from 'lucide-react';
import { toast } from 'sonner';

export default function ProductsPage() {
  const [data, setData] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [globalFilter, setGlobalFilter] = useState('');
  const [sorting, setSorting] = useState([]);
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  
  // Basic Form State (For a complete app, this would be split into tabs or use React Hook Form)
  const [formData, setFormData] = useState({ 
    name: '', 
    description: '', 
    basePrice: '', 
    categoryId: '',
    imageUrl: '',
    isActive: true,
    variants: []
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [errors, setErrors] = useState({});

  // Delete Modal
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);

  // View Variations Modal
  const [isViewVariantsModalOpen, setIsViewVariantsModalOpen] = useState(false);
  const [viewingProduct, setViewingProduct] = useState(null);

  const fileInputRef = useRef(null);

  const exportToCSV = () => {
    const headers = ['ID', 'Name', 'Category', 'Base Price', 'Active'];
    const csvContent = data.map(d => `${d.id},"${d.name}","${d.category?.name || ''}",${d.basePrice},${d.isActive}`).join('\n');
    const blob = new Blob([headers.join(',') + '\n' + csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'products.csv';
    a.click();
    toast.success("Products exported to CSV");
  };

  const handleImportCSV = (e) => {
    const file = e.target.files[0];
    if (file) {
      toast.success(`Processing ${file.name}...`);
      // Add real CSV parsing logic here in the future
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resProd, resCat] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/categories')
      ]);
      if (resProd.ok) setData(await resProd.json());
      if (resCat.ok) setCategories(await resCat.json());
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData({ name: '', description: '', basePrice: '', categoryId: categories[0]?.id || '', imageUrl: '', isActive: true, variants: [] });
    setErrors({});
    setIsModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setFormData({ 
      name: product.name, 
      description: product.description || '', 
      basePrice: product.basePrice,
      categoryId: product.categoryId,
      imageUrl: product.imageUrl || '',
      isActive: product.isActive,
      variants: product.variants?.map(v => ({
        id: v.id,
        sku: v.sku,
        stock: v.stock,
        price: v.price || '',
        image: v.image || '',
        size: v.attributes?.Size || v.attributes?.size || '',
        color: v.attributes?.Color || v.attributes?.color || ''
      })) || []
    });
    setErrors({});
    setIsModalOpen(true);
  };

  const openDeleteModal = (product) => {
    setProductToDelete(product);
    setIsDeleteModalOpen(true);
  };

  const openViewVariantsModal = (product) => {
    setViewingProduct(product);
    setIsViewVariantsModalOpen(true);
  };

  const handleAddVariant = () => {
    setFormData(prev => ({
      ...prev,
      variants: [...prev.variants, { id: `temp-${Date.now()}`, sku: '', stock: 0, price: '', image: '', size: '', color: '' }]
    }));
  };

  const handleRemoveVariant = (index) => {
    setFormData(prev => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== index)
    }));
  };

  const handleVariantChange = (index, field, value) => {
    const newVariants = [...formData.variants];
    newVariants[index][field] = value;
    setFormData(prev => ({ ...prev, variants: newVariants }));
  };

  const handleImageUpload = async (e, isVariant = false, variantIndex = null) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formPayload = new FormData();
    formPayload.append('file', file);

    setIsUploading(true);
    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formPayload,
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error || 'Failed to upload');

      if (isVariant && variantIndex !== null) {
        handleVariantChange(variantIndex, 'image', data.url);
      } else {
        setFormData(prev => ({ ...prev, imageUrl: data.url }));
      }
      toast.success('Image uploaded successfully');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = async () => {
    setErrors({});
    const newErrors = {};
    if (!formData.name?.trim()) newErrors.name = 'Product name is required';
    if (!formData.categoryId) newErrors.categoryId = 'Category is required';
    if (formData.basePrice === '' || formData.basePrice < 0) newErrors.basePrice = 'Valid base price is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error('Please fix the validation errors');
      return;
    }
    
    // Parse variant options
    const payload = { ...formData };
    payload.variants = payload.variants.map(v => {
      const attributes = {};
      if (v.size?.trim()) attributes['Size'] = v.size.trim();
      if (v.color?.trim()) attributes['Color'] = v.color.trim();
      return {
        sku: v.sku || undefined,
        stock: parseInt(v.stock) || 0,
        price: v.price ? parseFloat(v.price) : null,
        image: v.image || null,
        attributes
      };
    });

    setIsSubmitting(true);
    try {
      const url = editingProduct ? `/api/products/${editingProduct.id}` : '/api/products';
      const method = editingProduct ? 'PUT' : 'POST';
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save');
      
      toast.success(`Product ${editingProduct ? 'updated' : 'added'} successfully`);
      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      toast.error(error.message || 'An unexpected error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!productToDelete) return;
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/products/${productToDelete.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      toast.success('Product deleted successfully');
      setIsDeleteModalOpen(false);
      fetchData();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns = useMemo(() => [
    {
      accessorKey: 'name',
      header: ({ column }) => {
        return (
          <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")} className="hover:bg-transparent px-0 font-bold text-gray-900">
            Product Name
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        )
      },
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          {row.original.imageUrl ? (
            <div className="w-10 h-10 rounded bg-gray-100 flex items-center justify-center shrink-0 border border-gray-200 overflow-hidden">
              <img src={row.original.imageUrl} alt={row.original.name} className="w-full h-full object-cover" />
            </div>
          ) : (
            <div className="w-10 h-10 rounded bg-gray-100 flex items-center justify-center shrink-0 border border-gray-200">
              <Package className="w-5 h-5 text-gray-400" />
            </div>
          )}
          <div>
            <div className="font-medium text-gray-900">{row.original.name}</div>
            <div className="text-xs text-gray-500 truncate max-w-[200px]">{row.original.description || '-'}</div>
          </div>
        </div>
      )
    },
    {
      accessorKey: 'category.name',
      header: 'Category',
      cell: ({ row }) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
          {row.original.category?.name || 'Unknown'}
        </span>
      )
    },
    {
      accessorKey: 'basePrice',
      header: 'Base Price',
      cell: ({ row }) => <span className="font-medium">{row.original.basePrice.toFixed(2)} MAD</span>
    },
    {
      accessorKey: 'isActive',
      header: 'Status',
      cell: ({ row }) => (
        row.original.isActive 
          ? <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">Active</span>
          : <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">Inactive</span>
      )
    },
    {
      id: 'actions',
      header: () => <div className="text-center">ACTION</div>,
      cell: ({ row }) => {
        const product = row.original;
        return (
          <div className="flex items-center justify-center gap-1.5">
            <Button variant="outline" size="icon" title="View Variations" onClick={() => openViewVariantsModal(product)} className="w-8 h-8 rounded-md border-gray-200 text-gray-500 hover:text-gray-900 hover:border-gray-300">
              <Eye className="w-3.5 h-3.5" />
            </Button>
            <Button variant="outline" size="icon" title="Edit Product" onClick={() => openEditModal(product)} className="w-8 h-8 rounded-md border-gray-200 text-gray-500 hover:text-gray-900 hover:border-gray-300">
              <Edit className="w-3.5 h-3.5" />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger className="inline-flex items-center justify-center w-8 h-8 rounded-md border border-gray-200 bg-white text-gray-500 hover:text-gray-900 hover:border-gray-300 hover:bg-gray-50 focus:outline-none transition-colors">
                <MoreHorizontal className="h-3.5 w-3.5" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-white rounded-xl shadow-lg border border-gray-100 p-1 w-40">
                <div className="px-2 py-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Menu</div>
                <DropdownMenuItem onClick={() => openEditModal(product)} className="cursor-pointer text-sm font-medium text-gray-700 py-2 rounded-lg hover:bg-gray-50">
                  <Edit className="mr-2 h-4 w-4 text-brand-3" /> Details
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => openDeleteModal(product)} className="cursor-pointer text-sm font-medium text-red-600 py-2 rounded-lg hover:bg-red-50 focus:text-red-600 focus:bg-red-50 mt-1">
                  <Trash2 className="mr-2 h-4 w-4" /> Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )
      },
    }
  ], []);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    state: {
      globalFilter,
      sorting
    },
    onGlobalFilterChange: setGlobalFilter,
    onSortingChange: setSorting,
  });

  return (
    <div className="min-h-screen bg-[#F4F5F7] p-8 -mx-4 lg:-mx-8 -mt-4 lg:-mt-8">
      <div className="max-w-[1400px] mx-auto space-y-8">
        
        {/* Top Header Row */}
        <div className="flex flex-col xl:flex-row items-center justify-between gap-4">
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search products...."
              value={globalFilter ?? ''}
              onChange={(e) => setGlobalFilter(e.target.value)}
              className="pl-9 bg-white shadow-sm border-gray-200 h-9 text-[13px] w-full rounded-md"
            />
          </div>
          <div className="flex items-center gap-2.5 w-full xl:w-auto overflow-x-auto pb-2 xl:pb-0 hide-scrollbar">
            <Button variant="outline" onClick={exportToCSV} className="bg-white border-gray-200 shadow-sm h-9 px-3 text-[13px] rounded-md shrink-0">
              Export To CSV <ChevronDown className="w-3.5 h-3.5 ml-1.5 text-gray-500" />
            </Button>
            <input type="file" accept=".csv" className="hidden" ref={fileInputRef} onChange={handleImportCSV} />
            <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="bg-white border-gray-200 shadow-sm h-9 px-3 text-[13px] rounded-md shrink-0">
              Import To CSV <ChevronDown className="w-3.5 h-3.5 ml-1.5 text-gray-500" />
            </Button>
            <Button onClick={openAddModal} className="bg-brand-3 hover:bg-brand-4 text-white shadow-sm h-9 px-4 text-[13px] rounded-md shrink-0 font-medium">
              <Plus className="w-3.5 h-3.5 mr-1.5" /> Create Product
            </Button>
          </div>
        </div>


        {/* Table Area */}
        <div>
          {/* Tabs */}
          <div className="flex items-center gap-6 mb-4 px-2">
            <button className="text-sm font-semibold text-gray-900 border-b-2 border-gray-900 pb-2.5 flex items-center gap-2">
              <Package className="w-4 h-4" /> All Products
            </button>
            <button className="text-sm font-medium text-gray-500 hover:text-gray-900 border-b-2 border-transparent pb-2.5 flex items-center gap-2">
              <CheckCircle className="w-4 h-4" /> My Products
            </button>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow key={headerGroup.id} className="border-gray-100 hover:bg-transparent">
                      {headerGroup.headers.map((header) => (
                        <TableHead key={header.id} className="h-12 px-6 text-[11px] font-semibold text-gray-500 uppercase tracking-widest bg-white">
                          {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                        </TableHead>
                      ))}
                    </TableRow>
                  ))}
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={columns.length} className="h-32 text-center">
                        <div className="flex justify-center items-center">
                          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-brand-3"></div>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : table.getRowModel().rows?.length ? (
                    table.getRowModel().rows.map((row) => (
                      <TableRow key={row.id} className="border-gray-100 hover:bg-gray-50/50">
                        {row.getVisibleCells().map((cell) => (
                          <TableCell key={cell.id} className="px-6 py-4 text-[13px]">
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={columns.length} className="h-32 text-center text-gray-500 text-sm">
                        No products found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Pagination Footer */}
            {data.length > 10 && (
              <div className="p-4 border-t border-gray-100 flex items-center justify-between bg-white">
                <Button variant="outline" size="sm" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()} className="h-9 px-4 rounded-lg text-gray-600 font-medium border-gray-200 shadow-sm cursor-pointer">
                  &lt; Previous
                </Button>
                
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5, '...', 15].map((pageNum, idx) => (
                    <button 
                      key={idx} 
                      className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm font-medium ${pageNum === 1 ? 'bg-brand-3 text-white' : 'text-gray-500 hover:bg-gray-100'}`}
                    >
                      {pageNum}
                    </button>
                  ))}
                </div>

                <Button variant="outline" size="sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()} className="h-9 px-4 rounded-lg text-gray-600 font-medium border-gray-200 shadow-sm cursor-pointer">
                  Next &gt;
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      <GlobalModal
        isOpen={isModalOpen}
        onClose={setIsModalOpen}
        title={editingProduct ? "Edit Product" : "Add New Product"}
        description={editingProduct ? "Update product details." : "Create a new product in your catalog."}
        footer={
          <>
            <Button variant="outline" onClick={() => setIsModalOpen(false)} disabled={isSubmitting || isUploading} className="px-5 py-2.5 border border-gray-300 text-gray-700 font-medium rounded-lg cursor-pointer hover:bg-gray-50 h-auto">Cancel</Button>
            <Button onClick={handleSave} disabled={isSubmitting || isUploading} className="px-5 py-2.5 bg-brand-3 hover:bg-brand-4 text-white font-medium rounded-lg cursor-pointer h-auto">
              {isSubmitting ? 'Saving...' : 'Save Product'}
            </Button>
          </>
        }
      >
        <div className="space-y-4 pt-2">
          {Object.keys(errors).length > 0 && (
            <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm border border-red-100 flex flex-col gap-1">
              <span className="font-semibold">Please fix the following errors:</span>
              <ul className="list-disc pl-5">
                {Object.values(errors).map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
            <div className="space-y-2">
              <Label className={errors.name ? 'text-red-600' : ''}>Product Name <span className="text-red-500">*</span></Label>
              <Input 
                value={formData.name} 
                onChange={e => {
                  setFormData({...formData, name: e.target.value});
                  if (errors.name) setErrors({...errors, name: null});
                }} 
                placeholder="e.g. Leather Jacket"
                className={`h-9 shadow-none ${errors.name ? 'border-red-300 focus-visible:ring-red-500' : ''}`}
              />
            </div>
            <div className="space-y-2">
              <Label className={errors.categoryId ? 'text-red-600' : ''}>Category <span className="text-red-500">*</span></Label>
              <select
                value={formData.categoryId}
                onChange={e => {
                  setFormData({...formData, categoryId: e.target.value});
                  if (errors.categoryId) setErrors({...errors, categoryId: null});
                }}
                className={`flex h-9 w-full items-center justify-between rounded-md border ${errors.categoryId ? 'border-red-300 ring-1 ring-red-500' : 'border-gray-200'} bg-transparent px-3 py-2 text-sm shadow-sm ring-offset-white placeholder:text-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-950 disabled:cursor-not-allowed disabled:opacity-50`}
              >
                <option value="" disabled>Select Category</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label className={errors.basePrice ? 'text-red-600' : ''}>Price (MAD) <span className="text-red-500">*</span></Label>
              <Input 
                type="number"
                step="0.01"
                value={formData.basePrice} 
                onChange={e => {
                  setFormData({...formData, basePrice: e.target.value});
                  if (errors.basePrice) setErrors({...errors, basePrice: null});
                }} 
                placeholder="0.00"
                className={`h-9 shadow-none ${errors.basePrice ? 'border-red-300 focus-visible:ring-red-500' : ''}`}
              />
            </div>
            <div className="hidden md:block"></div>
            
            <div className="space-y-2 md:col-span-2 pb-2">
              <Label>Image (Optional)</Label>
              <Input 
                type="file"
                accept="image/*"
                onChange={e => handleImageUpload(e, false)} 
                className="h-9 shadow-none cursor-pointer file:border-0 file:bg-brand-1/10 file:text-brand-3 file:text-xs file:font-semibold file:mr-2 file:py-1 file:px-2 file:rounded-md hover:file:bg-brand-1/20 p-1"
              />
              {formData.imageUrl && <div className="text-[11px] text-green-600 font-medium mt-1">✓ Image uploaded successfully</div>}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Description</Label>
            <textarea
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
              placeholder="Product description..."
              className="flex min-h-[80px] w-full rounded-md border border-gray-200 bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gray-950 disabled:cursor-not-allowed disabled:opacity-50 custom-scrollbar"
            />
          </div>

          <div className="space-y-3 pt-4 border-t border-gray-100">
            <div className="flex items-center justify-between">
              <Label className="font-bold text-gray-900">Product Variations</Label>
              <Button type="button" variant="outline" size="sm" onClick={handleAddVariant} className="h-8 text-xs text-brand-3 border-brand-3 hover:bg-brand-1/10 shadow-none">
                <Plus className="w-3.5 h-3.5 mr-1" /> Add Variant
              </Button>
            </div>
            
            {formData.variants.length === 0 ? (
              <div className="text-sm text-gray-500 text-center py-4 border border-dashed border-gray-200 rounded-lg bg-gray-50/50">
                No variants added. Product will be sold as a single item.
              </div>
            ) : (
              <div className="space-y-3">
                {formData.variants.map((variant, index) => (
                  <div key={variant.id || index} className="flex flex-col gap-3 p-4 border border-gray-200 rounded-lg bg-gray-50/50 relative group">
                    <button type="button" onClick={() => handleRemoveVariant(index)} className="absolute top-4 right-4 text-gray-400 hover:text-red-500 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                    
                    <div className="grid grid-cols-2 gap-3 pr-8 items-start">
                      <div className="space-y-1.5">
                        <Label className="text-[10px] uppercase font-semibold text-gray-500">Size</Label>
                        <Input 
                          value={variant.size} 
                          onChange={e => handleVariantChange(index, 'size', e.target.value)} 
                          placeholder="e.g. 33, M" 
                          className="h-9 text-sm bg-white shadow-none" 
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-[10px] uppercase font-semibold text-gray-500">Color</Label>
                        <Input 
                          value={variant.color} 
                          onChange={e => handleVariantChange(index, 'color', e.target.value)} 
                          placeholder="e.g. Red" 
                          className="h-9 text-sm bg-white shadow-none" 
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-[10px] uppercase font-semibold text-gray-500">SKU (Opt)</Label>
                        <Input 
                          value={variant.sku} 
                          onChange={e => handleVariantChange(index, 'sku', e.target.value)} 
                          placeholder="Auto" 
                          className="h-9 text-sm bg-white shadow-none" 
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-[10px] uppercase font-semibold text-gray-500">Stock</Label>
                        <Input 
                          type="number"
                          value={variant.stock} 
                          onChange={e => handleVariantChange(index, 'stock', e.target.value)} 
                          className="h-9 text-sm bg-white shadow-none" 
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-[10px] uppercase font-semibold text-gray-500">Price (Opt)</Label>
                        <Input 
                          type="number"
                          step="0.01"
                          value={variant.price} 
                          onChange={e => handleVariantChange(index, 'price', e.target.value)} 
                          placeholder={formData.basePrice || '0.00'}
                          className="h-9 text-sm bg-white shadow-none" 
                        />
                      </div>
                      <div className="hidden sm:block"></div>
                      
                      <div className="space-y-1.5 col-span-2">
                        <Label className="text-[10px] uppercase font-semibold text-gray-500">Variant Image</Label>
                        <div className="flex items-center gap-2">
                          <Input 
                            type="file"
                            accept="image/*"
                            onChange={e => handleImageUpload(e, true, index)} 
                            className="h-9 text-[10px] bg-white shadow-none cursor-pointer file:border-0 file:bg-brand-1/10 file:text-brand-3 file:font-semibold file:mr-1 file:py-1 file:px-2 file:rounded hover:file:bg-brand-1/20 p-1.5 flex-1" 
                          />
                          {variant.image && (
                            <img src={variant.image} alt="Variant" className="w-9 h-9 rounded object-cover shrink-0 border border-gray-200" />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-2 mt-4 p-3 bg-gray-50 rounded-lg border border-gray-100">
            <input 
              type="checkbox" 
              id="isActive"
              checked={formData.isActive}
              onChange={e => setFormData({...formData, isActive: e.target.checked})}
              className="w-4 h-4 text-brand-3 rounded border-gray-300 focus:ring-brand-3"
            />
            <Label htmlFor="isActive" className="cursor-pointer">Product is Active (Visible on store)</Label>
          </div>
        </div>
      </GlobalModal>

      {/* Delete Confirmation Modal */}
      <GlobalModal
        isOpen={isDeleteModalOpen}
        onClose={setIsDeleteModalOpen}
        title="Delete Product"
        description="Are you sure you want to delete this product?"
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsDeleteModalOpen(false)} disabled={isSubmitting}>Cancel</Button>
            <Button onClick={handleDelete} disabled={isSubmitting} className="bg-red-600 hover:bg-red-700 text-white">
              {isSubmitting ? 'Deleting...' : 'Yes, Delete'}
            </Button>
          </>
        }
      >
        <div className="py-4 text-gray-700 bg-red-50 rounded-lg p-4 border border-red-100 mt-2">
          <p className="font-medium text-red-800 flex items-center gap-2">
            <Trash2 className="w-5 h-5" /> Warning
          </p>
          <p className="text-sm text-red-600 mt-1">
            Deleting <strong>{productToDelete?.name}</strong> will also permanently delete all its variations and stock history. This action cannot be undone.
          </p>
        </div>
      </GlobalModal>

      {/* View Variations Modal */}
      <GlobalModal
        isOpen={isViewVariantsModalOpen}
        onClose={setIsViewVariantsModalOpen}
        title={`Variations: ${viewingProduct?.name}`}
        description="Read-only view of product variations."
        footer={
          <Button variant="outline" onClick={() => setIsViewVariantsModalOpen(false)} className="px-5 py-2.5 border border-gray-300 text-gray-700 font-medium rounded-lg cursor-pointer hover:bg-gray-50 h-auto">Close</Button>
        }
      >
        <div className="py-4 space-y-4">
          {!viewingProduct?.variants || viewingProduct.variants.length === 0 ? (
            <div className="text-sm text-gray-500 text-center py-8 border border-dashed border-gray-200 rounded-lg bg-gray-50/50">
              No variations exist for this product.
            </div>
          ) : (
            <div className="grid gap-3 max-h-[60vh] overflow-y-auto custom-scrollbar pr-2">
              {viewingProduct.variants.map((variant, idx) => (
                <div key={variant.id || idx} className="flex items-center gap-4 p-3 border border-gray-200 rounded-lg bg-gray-50/50">
                  {variant.image ? (
                    <img src={variant.image} alt="Variant" className="w-12 h-12 rounded object-cover border border-gray-200 shrink-0" />
                  ) : (
                    <div className="w-12 h-12 rounded bg-gray-100 flex items-center justify-center shrink-0 border border-gray-200">
                      <Package className="w-5 h-5 text-gray-400" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0 grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <p className="text-[10px] uppercase font-bold text-gray-400">Attributes</p>
                      <p className="font-medium text-gray-900">
                        {variant.attributes?.Size || variant.attributes?.size ? `Size: ${variant.attributes?.Size || variant.attributes?.size}` : ''}
                        {(variant.attributes?.Size || variant.attributes?.size) && (variant.attributes?.Color || variant.attributes?.color) ? ' / ' : ''}
                        {variant.attributes?.Color || variant.attributes?.color ? `Color: ${variant.attributes?.Color || variant.attributes?.color}` : ''}
                        {!variant.attributes?.Size && !variant.attributes?.size && !variant.attributes?.Color && !variant.attributes?.color ? 'Standard' : ''}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold text-gray-400">SKU</p>
                      <p className="text-gray-700 truncate">{variant.sku || '-'}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold text-gray-400">Stock</p>
                      <p className="text-gray-700">{variant.stock}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold text-gray-400">Price</p>
                      <p className="text-gray-700">{variant.price ? `${variant.price.toFixed(2)}` : '-'}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </GlobalModal>
    </div>
  );
}
