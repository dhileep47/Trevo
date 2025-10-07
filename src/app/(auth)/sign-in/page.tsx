import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <div className="absolute inset-0 bg-grid-slate-100 dark:bg-grid-slate-700/25 bg-[size:60px_60px]" />
      <div className="relative">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 mb-6">
            <div className="w-8 h-8 rounded-full bg-white/20" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Welcome Back
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            Sign in to your investment portfolio
          </p>
          <div className="mt-4 text-sm text-gray-500 dark:text-gray-400">
            Don't have an account?{" "}
            <a href="/sign-up" className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium underline">
              Create one here
            </a>
          </div>
        </div>
        <div className="glass-card rounded-3xl p-8 max-w-md mx-auto">
          <SignIn
            appearance={{
              elements: {
                formButtonPrimary: 'btn-gradient h-12 text-base font-semibold',
                card: 'shadow-none bg-transparent',
                headerTitle: 'hidden',
                headerSubtitle: 'hidden',
                formButtonSocial: 'hidden', // Hide all social buttons
                dividerLine: 'bg-gray-200 dark:bg-gray-700 hidden',
                dividerText: 'text-gray-500 dark:text-gray-400 bg-transparent hidden',
                formFieldInput: 'h-12 text-base border-gray-200 dark:border-gray-700 focus:border-blue-500 dark:focus:border-blue-400 bg-white dark:bg-gray-800',
                formFieldLabel: 'text-gray-700 dark:text-gray-300 font-medium',
                footerActionText: 'hidden',
                footerActionLink: 'hidden',
              }
            }}
          />
        </div>
      </div>
    </div>
  );
}
