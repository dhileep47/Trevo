import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 via-green-50 to-teal-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <div className="absolute inset-0 bg-grid-slate-100 dark:bg-grid-slate-700/25 bg-[size:60px_60px]" />
      <div className="relative">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-green-600 mb-4">
            <div className="w-8 h-8 rounded-full bg-white/20" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
            Join Portfolio Tracker
          </h1>
          <div className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Already have an account?{" "}
            <a href="/sign-in" className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 font-medium underline">
              Sign in here
            </a>
          </div>
        </div>
        <div className="glass-card rounded-3xl p-6 max-w-md mx-auto">
          <SignUp
            routing="path"
            path="/sign-up"
            appearance={{
              elements: {
                formButtonPrimary: 'btn-gradient h-12 text-base font-semibold',
                card: 'shadow-none bg-transparent',
                headerTitle: 'hidden',
                headerSubtitle: 'hidden',
                socialButtonsBlockButton: 'btn-secondary h-12 text-base font-medium border-gray-200 dark:border-gray-700 hidden',
                dividerLine: 'bg-gray-200 dark:bg-gray-700 hidden',
                dividerText: 'text-gray-500 dark:text-gray-400 bg-transparent hidden',
                formButtonSocial: 'hidden', // Hide all social buttons
                formFieldInput: 'h-12 text-base border-gray-200 dark:border-gray-700 focus:border-emerald-500 dark:focus:border-emerald-400 bg-white dark:bg-gray-800',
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
