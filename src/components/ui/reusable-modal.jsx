import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

export function GlobalModal({ 
  isOpen, 
  onClose, 
  title, 
  description, 
  children, 
  footer, 
  maxWidth = "sm:max-w-[600px]" 
}) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className={`${maxWidth} bg-white border-0 shadow-2xl overflow-hidden p-0 rounded-2xl gap-0`}>
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100 bg-white">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-gray-900">{title}</DialogTitle>
            {description && (
              <DialogDescription className="text-sm text-gray-500 mt-1.5">
                {description}
              </DialogDescription>
            )}
          </DialogHeader>
        </div>

        {/* Body */}
        <div className="px-6 py-6 max-h-[65vh] overflow-y-auto custom-scrollbar bg-white">
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="px-6 py-4 bg-gray-50/80 border-t border-gray-100 flex items-center justify-end gap-3 rounded-b-2xl">
            {footer}
          </div>
        )}
        
      </DialogContent>
    </Dialog>
  );
}
