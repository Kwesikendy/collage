import { type FormEvent, useEffect, useState } from 'react';
import { Link, useLocation } from 'wouter';
import { ArrowLeft, Check, LoaderCircle } from 'lucide-react';
import { Brand } from '@/components/brand';
import {
  fetchAuthSetupStatus,
  loginWithNeon,
  registerWithNeon,
  syncStoreFromNeon,
  type NeonAuthUser,
} from '@/lib/api-client/custom-fetch';

export interface UnifiedAuthScreenProps {
  onLoginSuccess?: (user: NeonAuthUser) => void;
  signup?: boolean;
}

export function UnifiedAuthScreen({
  onLoginSuccess,
  signup = false,
}: UnifiedAuthScreenProps) {
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [office, setOffice] = useState('Accra HQ');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [needsInitialAdmin, setNeedsInitialAdmin] = useState(false);

  useEffect(() => {
    let active = true;
    void fetchAuthSetupStatus().then((status) => {
      if (active) setNeedsInitialAdmin(status.needsInitialAdmin);
    });
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      const result = signup
        ? await registerWithNeon({ email, password, firstName, lastName, office })
        : await loginWithNeon({ email, password });
      if (onLoginSuccess) {
        onLoginSuccess(result.user);
      }
      await syncStoreFromNeon();
      setLocation('/dashboard');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Authentication failed. Please verify credentials.',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-[100dvh] lg:grid-cols-[1.1fr_1fr]">
      {/* Left Editorial Panel */}
      <section className="flex flex-col justify-between bg-[#111110] p-8 text-[#f7f5ee] md:p-14 border-r border-white/[0.08]">
        <div>
          <Brand inverse />
        </div>
        <div className="my-14 max-w-[500px]">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] font-bold uppercase tracking-[.18em] text-[#E02B20]">
            Operations Workspace
          </div>
          <h1 className="font-sans text-[34px] font-extrabold leading-[1.1] tracking-[-0.035em] text-white md:text-[46px]">
            Every brief has a clear next step.
          </h1>
          <p className="mt-5 max-w-[420px] text-[14px] leading-relaxed text-[#aba8a1]">
            Multi-role workspace connecting Marketing, HR, and Operations desks
            across Ghana on one unified ledger.
          </p>

          <div className="mt-8 space-y-3.5 text-[12px] text-[#ccc9c0]">
            <div className="flex items-center gap-2.5">
              <Check size={16} className="text-[#E02B20]" />
              <span>Executive Admin: Tax invoices, quotation lifecycles, and fleet rentals</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Check size={16} className="text-[#E02B20]" />
              <span>Marketer Hub: Client leads conversion, campaign ROI, and pipeline briefs</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Check size={16} className="text-[#E02B20]" />
              <span>HR People Desk: Staff directory, internal notice bulletins, and attendance tracking</span>
            </div>
          </div>
        </div>
        <div className="font-mono text-[11px] text-[#7d7a74] tracking-wider">
          COLLAGE · CREATING RESULTS · GHANA
        </div>
      </section>

      {/* Right Sign-In Panel */}
      <section className="flex items-center justify-center bg-[#F7F7F8] p-6 md:p-12">
        <div className="w-full max-w-[440px]">
          <Link
            href="/"
            className="mb-6 inline-flex items-center gap-2 text-[12px] font-medium text-neutral-600 hover:text-[#C61C2E] transition-colors no-underline"
          >
            <ArrowLeft size={14} /> Back to Collage Home
          </Link>

          <div className="panel border border-neutral-200/80 bg-white p-6 md:p-8 rounded-xl shadow-sm">
            <div className="mb-2 text-[10px] font-bold uppercase tracking-[.18em] text-[#C61C2E]">
              {signup ? 'Initial Admin Setup' : 'Workspace Sign In'}
            </div>
            <h2 className="m-0 font-sans text-[24px] font-bold tracking-tight text-neutral-900">
              {signup ? 'Create Admin Account' : 'Sign in to Collage'}
            </h2>
            <p className="mb-0 mt-1.5 text-[12.5px] leading-5 text-neutral-500">
              {signup
                ? 'Set up the primary administrator account for your production workspace.'
                : 'Enter your Collage work email and password to access your desk.'}
            </p>

            {!signup && needsInitialAdmin && (
              <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                <div className="font-semibold">No workspace accounts exist yet.</div>
                <Link
                  href="/sign-up"
                  className="mt-1 inline-block font-semibold text-[#C61C2E] underline"
                >
                  Create the initial Admin account →
                </Link>
              </div>
            )}

            {errorMsg && (
              <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {signup && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11.5px] font-semibold text-neutral-700 mb-1">
                      First Name
                    </label>
                    <input
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="First name"
                      required
                      className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-xs text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[11.5px] font-semibold text-neutral-700 mb-1">
                      Last Name
                    </label>
                    <input
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Last name"
                      className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-xs text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900"
                    />
                  </div>
                </div>
              )}

              {signup && (
                <div>
                  <label className="block text-[11.5px] font-semibold text-neutral-700 mb-1">
                    Office / Desk
                  </label>
                  <input
                    type="text"
                    value={office}
                    onChange={(e) => setOffice(e.target.value)}
                    placeholder="Accra HQ"
                    className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-xs text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900"
                  />
                </div>
              )}

              <div>
                <label className="block text-[11.5px] font-semibold text-neutral-700 mb-1">
                  Work Email Address
                </label>
                <input
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@collage.com.gh"
                  required
                  className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-xs text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900"
                />
              </div>

              <div>
                <label className="block text-[11.5px] font-semibold text-neutral-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  autoComplete={signup ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  minLength={6}
                  required
                  className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-xs text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full h-10 items-center justify-center gap-2 rounded-md bg-[#111110] px-4 font-mono text-[12px] font-semibold uppercase tracking-wider text-white transition-colors hover:bg-neutral-800 disabled:opacity-50 cursor-pointer"
              >
                {loading ? (
                  <>
                    <LoaderCircle size={14} className="animate-spin" />
                    <span>{signup ? 'Creating Account...' : 'Signing In...'}</span>
                  </>
                ) : (
                  <span>{signup ? 'Create Admin Account' : 'Sign In to Workspace'}</span>
                )}
              </button>

              {signup && (
                <div className="pt-1 text-center text-[11.5px] text-neutral-500">
                  Already have an account?{' '}
                  <Link href="/sign-in" className="font-semibold text-[#C61C2E] no-underline hover:underline">
                    Sign in
                  </Link>
                </div>
              )}
            </form>
          </div>

          <div className="mt-5 text-center text-[11px] text-neutral-400 font-mono">
            Secure Workspace · Collage Ghana
          </div>
        </div>
      </section>
    </div>
  );
}

export default UnifiedAuthScreen;
