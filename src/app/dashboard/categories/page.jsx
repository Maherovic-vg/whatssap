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
import { Plus, Search, MoreHorizontal, Edit, Trash2, ArrowUpDown, Filter, ChevronDown, Tags, CheckCircle, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';

export default function CategoriesPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [globalFilter, setGlobalFilter] = useState('');
  const [sorting, setSorting] = useState([]);
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  // Delete Modal
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const fileInputRef = useRef(null);

  const exportToCSV = () => {
    const headers = ['ID', 'Name', 'Description', 'Products Count'];
    const csvContent = data.map(d => `${d.id},"${d.name}","${d.description || ''}",${d._count?.products || 0}`).join('\n');
    const blob = new Blob([headers.join(',') + '\n' + csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'categories.csv';
    a.click();
    toast.success("Categories exported to CSV");
  };

  const handleImportCSV = (e) => {
    const file = e.target.files[0];
    if (file) {
      toast.success(`Processing ${file.name}...`);
      // Add real CSV parsing logic here in the future
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/categories');
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (error) {
      toast.error('Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setEditingCategory(null);
    setFormData({ name: '', description: '' });
    setErrors({});
    setIsModalOpen(true);
  };

  const openEditModal = (category) => {
    setEditingCategory(category);
    setFormData({ name: category.name, description: category.description || '' });
    setErrors({});
    setIsModalOpen(true);
  };

  const openDeleteModal = (category) => {
    setCategoryToDelete(category);
    setIsDeleteModalOpen(true);
  };

  const handleSave = async () => {
    setErrors({});
    if (!formData.name.trim()) {
      setErrors({ name: 'Category name is required' });
      toast.error('Please fill in all required fields');
      return;
    }
    setIsSubmitting(true);
    try {
      const url = editingCategory ? `/api/categories/${editingCategory.id}` : '/api/categories';
      const method = editingCategory ? 'PUT' : 'POST';
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      const json = await res.json();
      if (!res.ok) {
        // Handle backend validation errors
        if (json.error?.toLowerCase().includes('already exists') || json.error?.toLowerCase().includes('collision')) {
          setErrors({ name: 'A category with this name already exists' });
        }
        throw new Error(json.error || 'Failed to save');
      }
      
      toast.success(`Category ${editingCategory ? 'updated' : 'added'} successfully`);
      setIsModalOpen(false);
      fetchCategories();
    } catch (error) {
      toast.error(error.message || 'An unexpected error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!categoryToDelete) return;
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/categories/${categoryToDelete.id}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('Failed to delete');
      toast.success('Category deleted successfully');
      setIsDeleteModalOpen(false);
      fetchCategories();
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
            Category Name
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        )
      },
    },
    {
      accessorKey: 'description',
      header: 'Description',
      cell: ({ row }) => <span className="text-gray-500">{row.original.description || '-'}</span>
    },
    {
      accessorKey: '_count.products',
      header: 'Products',
      cell: ({ row }) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-brand-1/10 text-brand-3">
          {row.original._count?.products || 0} Products
        </span>
      )
    },
    {
      id: 'actions',
      header: () => <div className="text-center">ACTION</div>,
      cell: ({ row }) => {
        const category = row.original;
        return (
          <div className="flex items-center justify-center gap-1.5">
            <Button variant="outline" size="icon" onClick={() => openEditModal(category)} className="w-8 h-8 rounded-md border-gray-200 text-gray-500 hover:text-gray-900 hover:border-gray-300">
              <Edit className="w-3.5 h-3.5" />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger className="inline-flex items-center justify-center w-8 h-8 rounded-md border border-gray-200 bg-white text-gray-500 hover:text-gray-900 hover:border-gray-300 hover:bg-gray-50 focus:outline-none transition-colors">
                <MoreHorizontal className="h-3.5 w-3.5" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-white rounded-xl shadow-lg border border-gray-100 p-1 w-40">
                <div className="px-2 py-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Menu</div>
                <DropdownMenuItem onClick={() => openEditModal(category)} className="cursor-pointer text-sm font-medium text-gray-700 py-2 rounded-lg hover:bg-gray-50">
                  <Edit className="mr-2 h-4 w-4 text-brand-3" /> Details
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => openDeleteModal(category)} className="cursor-pointer text-sm font-medium text-red-600 py-2 rounded-lg hover:bg-red-50 focus:text-red-600 focus:bg-red-50 mt-1">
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
              placeholder="Search categories...."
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
              <Plus className="w-3.5 h-3.5 mr-1.5" /> Create Category
            </Button>
          </div>
        </div>


        {/* Table Area */}
        <div>
          {/* Tabs */}
          <div className="flex items-center gap-6 mb-4 px-2">
            <button className="text-sm font-semibold text-gray-900 border-b-2 border-gray-900 pb-2.5 flex items-center gap-2">
              <Tags className="w-4 h-4" /> All Categories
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
                        No categories found.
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
        title={editingCategory ? "Edit Category" : "Add New Category"}
        description={editingCategory ? "Update the details of this category." : "Create a new category to organize your products."}
        footer={
          <>
            <Button variant="outline" onClick={() => setIsModalOpen(false)} disabled={isSubmitting} className="px-5 py-2.5 border border-gray-300 text-gray-700 font-medium rounded-lg cursor-pointer hover:bg-gray-50 h-auto">Cancel</Button>
            <Button onClick={handleSave} disabled={isSubmitting} className="px-5 py-2.5 bg-brand-3 hover:bg-brand-4 text-white font-medium rounded-lg cursor-pointer h-auto">
              {isSubmitting ? 'Saving...' : 'Save Category'}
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
          <div className="space-y-2">
            <Label className={errors.name ? 'text-red-600' : ''}>Category Name <span className="text-red-500">*</span></Label>
            <Input 
              value={formData.name} 
              onChange={e => {
                setFormData({...formData, name: e.target.value});
                if (errors.name) setErrors({...errors, name: null});
              }} 
              placeholder="e.g. T-Shirts"
              className={`shadow-none ${errors.name ? 'border-red-300 focus-visible:ring-red-500' : ''}`}
            />
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <textarea 
              value={formData.description} 
              onChange={e => setFormData({...formData, description: e.target.value})} 
              placeholder="Brief description (optional)"
              className="flex min-h-[80px] w-full rounded-md border border-gray-200 bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gray-950 disabled:cursor-not-allowed disabled:opacity-50 custom-scrollbar"
            />
          </div>
        </div>
      </GlobalModal>

      {/* Delete Confirmation Modal */}
      <GlobalModal
        isOpen={isDeleteModalOpen}
        onClose={setIsDeleteModalOpen}
        title="Delete Category"
        description="Are you sure you want to delete this category?"
        footer={
          <>
            <Button variant="outline" onClick={() => setIsDeleteModalOpen(false)} disabled={isSubmitting} className="px-5 py-2.5 border border-gray-300 text-gray-700 font-medium rounded-lg cursor-pointer hover:bg-gray-50 h-auto">Cancel</Button>
            <Button onClick={handleDelete} disabled={isSubmitting} className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg cursor-pointer h-auto">
              {isSubmitting ? 'Deleting...' : 'Yes, Delete'}
            </Button>
          </>
        }
      >
        <div className="py-4 text-gray-700 bg-red-50 rounded-lg p-4 border border-red-100 mt-2">
          <p className="font-medium text-red-800 flex items-center gap-2">
            <Trash2 className="w-5 h-5" /> Warning: Cascading Delete
          </p>
          <p className="text-sm text-red-600 mt-1">
            Deleting <strong>{categoryToDelete?.name}</strong> will also permanently delete <strong>all products</strong> within this category. This action cannot be undone.
          </p>
        </div>
      </GlobalModal>
    </div>
  );
}
