import Image from "next/image";

export default function AuthLayout({ children, title, subtitle }) {
  return (
    <div className="min-h-screen flex w-full bg-white dark:bg-black">
      {/* Left Form Section */}
      <div className="flex-1 flex flex-col justify-center px-8 sm:px-12 md:px-24 lg:px-32">
        <div className="w-full max-w-[440px] mx-auto">
          <div className="mb-8">
            {/* Logo / Brand */}
            <h1 className="text-2xl font-bold tracking-tight text-brand-3 mb-12">
              whatssapBot
            </h1>
            
            <h2 className="text-3xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
              {title}
            </h2>
            {subtitle && (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {subtitle}
              </p>
            )}
          </div>

          {children}
        </div>
      </div>

      {/* Right Hero Section */}
      <div className="hidden lg:flex flex-1 flex-col justify-center px-16 bg-gradient-to-br from-brand-1 via-brand-2 to-brand-3 text-white overflow-hidden relative">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-brand-4 opacity-20 rounded-full blur-3xl transform translate-x-1/3 -translate-y-1/3"></div>
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-brand-1 opacity-20 rounded-full blur-3xl transform -translate-x-1/3 translate-y-1/3"></div>

        <div className="relative z-10 max-w-[600px]">
          <h2 className="text-5xl font-bold leading-tight mb-6">
            The messaging platform that saves you time and connects you faster!
          </h2>
          <p className="text-lg text-brand-1/90 mb-12 text-white/80">
            Automate your conversations and reach your customers efficiently. Join thousands of users today.
          </p>
          
          {/* Abstract visual representation instead of a screenshot */}
          <div className="relative w-full h-[400px] bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 shadow-2xl p-6 overflow-hidden">
            <div className="w-full flex items-center justify-between mb-8">
               <div className="w-1/3 h-6 bg-white/20 rounded-md"></div>
               <div className="flex space-x-2">
                  <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                  <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                  <div className="w-3 h-3 bg-green-400 rounded-full"></div>
               </div>
            </div>
            <div className="space-y-4">
              <div className="flex justify-start">
                <div className="w-2/3 h-16 bg-white/20 rounded-r-2xl rounded-tl-2xl"></div>
              </div>
              <div className="flex justify-end">
                <div className="w-1/2 h-16 bg-brand-3/60 rounded-l-2xl rounded-tr-2xl"></div>
              </div>
              <div className="flex justify-start">
                <div className="w-3/4 h-24 bg-white/20 rounded-r-2xl rounded-tl-2xl"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
