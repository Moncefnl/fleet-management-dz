import React, { useState, useEffect } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogIn,
  Mail,
  MailCheck,
  ShieldCheck,
  Truck,
  UserPlus,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MilitaryRank, UserRole } from '../types';
import { ALGERIAN_RANK_CATEGORIES } from '../utils/permissions';

interface AuthViewProps {
  isModal?: boolean;
  onCloseModal?: () => void;
  lang?: 'ar' | 'en';
}

type AuthMode = 'login' | 'register' | 'forgot';
type ForgotStep = 'request' | 'verify';

function normalizeAlgerianPhone(rawPhone: string): string {
  let digits = rawPhone.replace(/\D/g, '');
  if (digits.startsWith('00213')) {
    digits = digits.slice(5);
  } else if (digits.startsWith('213') && digits.length >= 12) {
    digits = digits.slice(3);
  }
  return digits.replace(/^0+/, '');
}

const AlgerianFlagSvg: React.FC = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 36 24"
    className="w-5 h-3.5 rounded-[2px] shrink-0 border border-white/10"
    aria-hidden="true"
  >
    <rect width="18" height="24" x="0" y="0" fill="#006233" />
    <rect width="18" height="24" x="18" y="0" fill="#ffffff" />
    <path
      d="M21.2 15.8a4.6 4.6 0 1 1 0-7.6 3.7 3.7 0 1 0 0 7.6z"
      fill="#D21034"
    />
    <polygon
      points="21.4,10.2 22.0,11.8 23.7,11.8 22.3,12.8 22.8,14.4 21.4,13.4 20.0,14.4 20.5,12.8 19.1,11.8 20.8,11.8"
      fill="#D21034"
    />
  </svg>
);

export const AuthView: React.FC<AuthViewProps> = ({
  isModal = false,
  onCloseModal,
  lang = 'ar',
}) => {
  const {
    login,
    registerAccount,
    requestPasswordResetOtp,
    verifyOtpAndResetPassword,
  } = useApp();

  const [mode, setMode] = useState<AuthMode>('login');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Login Form State
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Forgot Password (2-Step Email OTP) State
  const [forgotStep, setForgotStep] = useState<ForgotStep>('request');
  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [forgotMaskedEmail, setForgotMaskedEmail] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [forgotNewPassword, setForgotNewPassword] = useState('');
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState('');
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Register Form State
  const [militaryRank, setMilitaryRank] = useState<MilitaryRank>('نقيب');
  const [selectedRole, setSelectedRole] = useState<UserRole>('operations_officer');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirmPassword, setShowRegConfirmPassword] = useState(false);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setErrorMsg(null);
    setSuccessMsg(null);
    if (nextMode === 'forgot') {
      setForgotStep('request');
      setForgotOtp('');
      setForgotNewPassword('');
      setForgotConfirmPassword('');
      setForgotMaskedEmail('');
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!loginIdentifier.trim()) {
      setErrorMsg('يرجى إدخال البريد الإلكتروني أو الرقم العسكري / المهني.');
      return;
    }
    if (!loginPassword) {
      setErrorMsg('يرجى إدخال كلمة المرور.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await login(loginIdentifier, loginPassword, rememberMe);
      if (!res.success) {
        console.error('[AuthView] Login failed:', res.error);
        setErrorMsg(res.error || 'تعذر تسجيل الدخول، يرجى التحقق من البيانات المدخلة.');
      }
    } catch (err) {
      console.error('[AuthView] Unexpected login exception:', err);
      const detail = err instanceof Error && err.message ? ` (${err.message})` : '';
      setErrorMsg(`حدث خطأ غير متوقع أثناء محاولة تسجيل الدخول${detail}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!firstName.trim() || !lastName.trim()) {
      setErrorMsg('يرجى إدخال الاسم الأول واللقب.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(regEmail.trim())) {
      setErrorMsg('يرجى إدخال بريد إلكتروني صحيح (مثال: name@domain.dz).');
      return;
    }

    const normalizedDigits = normalizeAlgerianPhone(regPhone);
    if (normalizedDigits.length < 9 || normalizedDigits.length > 10) {
      setErrorMsg('يرجى إدخال رقم هاتف جزائري صحيح مكون من 9 أرقام بعد رمز الدولة (+213).');
      return;
    }

    if (regPassword.length < 6) {
      setErrorMsg('يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.');
      return;
    }

    if (regPassword !== regConfirmPassword) {
      setErrorMsg('كلمة المرور وتأكيد كلمة المرور غير متطابقتين.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await registerAccount({
        titlePrefix: 'military_rank',
        militaryRank,
        role: selectedRole,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: regEmail.trim(),
        phone: normalizedDigits,
        password: regPassword,
        rememberMe: true,
      });

      if (!res.success) {
        console.error('[AuthView] Registration failed:', res.error);
        setErrorMsg(res.error || 'تعذر إنشاء الحساب، يرجى مراجعة البيانات المدخلة والمحاولة مجدداً.');
      }
    } catch (err) {
      console.error('[AuthView] Unexpected registration exception:', err);
      const detail = err instanceof Error && err.message ? ` (${err.message})` : '';
      setErrorMsg(`فشل إتمام التسجيل بسبب خطأ تقني${detail}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRequestOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isSubmitting) return;
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!forgotIdentifier.trim()) {
      setErrorMsg('يرجى إدخال البريد الإلكتروني أو الرقم العسكري المسجل.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await requestPasswordResetOtp(forgotIdentifier);
      if (!res.success) {
        console.error('[AuthView] Request OTP failed:', res.error);
        if (res.retryAfterSeconds) {
          setResendCooldown(res.retryAfterSeconds);
        }
        setErrorMsg(res.error || 'تعذر إرسال رمز التحقق إلى البريد الإلكتروني.');
        return;
      }

      setForgotMaskedEmail(res.maskedEmail || forgotIdentifier.trim());
      setResendCooldown(res.resendCooldownSeconds || 60);
      setForgotStep('verify');
      setSuccessMsg(
        `تم إرسال رمز تحقق مكون من 6 أرقام إلى بريدك الإلكتروني المسجل (${res.maskedEmail || forgotIdentifier.trim()}). يرجى فحص صندوق الوارد أو الرسائل غير المرغوب فيها.`
      );
    } catch (err) {
      console.error('[AuthView] Unexpected OTP request exception:', err);
      const detail = err instanceof Error && err.message ? ` (${err.message})` : '';
      setErrorMsg(`تعذر إرسال رمز التحقق بسبب خطأ غير متوقع${detail}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyAndResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!/^\d{6}$/.test(forgotOtp.trim())) {
      setErrorMsg('يرجى إدخال رمز التحقق المكون من 6 أرقام المرسل إلى بريدك الإلكتروني.');
      return;
    }

    if (forgotNewPassword.length < 6) {
      setErrorMsg('يجب أن تتكون كلمة المرور الجديدة من 6 أحرف على الأقل.');
      return;
    }

    if (forgotNewPassword !== forgotConfirmPassword) {
      setErrorMsg('كلمتا المرور غير متطابقتين.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await verifyOtpAndResetPassword(
        forgotIdentifier,
        forgotOtp.trim(),
        forgotNewPassword
      );
      if (!res.success) {
        console.error('[AuthView] Verify OTP & reset failed:', res.error);
        setErrorMsg(res.error || 'رمز التحقق غير صحيح أو منتهي الصلاحية.');
        return;
      }

      setMode('login');
      setForgotStep('request');
      setLoginIdentifier(forgotIdentifier.trim());
      setLoginPassword('');
      setForgotOtp('');
      setForgotNewPassword('');
      setForgotConfirmPassword('');
      setSuccessMsg('تم التحقق من الرمز وتحديث كلمة المرور بنجاح. يمكنك الآن تسجيل الدخول.');
    } catch (err) {
      console.error('[AuthView] Unexpected verify-reset exception:', err);
      const detail = err instanceof Error && err.message ? ` (${err.message})` : '';
      setErrorMsg(`حدث خطأ أثناء التحقق من الرمز وتحديث كلمة المرور${detail}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isRtl = lang === 'ar';

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className={`${
        isModal
          ? 'fixed inset-0 z-50 bg-black/80 backdrop-blur-sm overflow-y-auto overflow-x-hidden p-3 sm:p-6 flex justify-center items-start'
          : 'min-h-screen w-full max-w-full overflow-x-hidden bg-[#0A0A0B] text-[#E4E4E7] flex justify-center items-start p-3 sm:p-6 lg:p-10'
      } font-['Cairo'] antialiased`}
    >
      <div className="w-full max-w-2xl flex flex-col gap-5 relative my-auto">
        {/* Close button ONLY when opened as an optional switch-account modal while already authenticated */}
        {isModal && onCloseModal && (
          <button
            type="button"
            onClick={onCloseModal}
            className={`absolute top-3 ${isRtl ? 'left-3' : 'right-3'} z-20 p-2 rounded-xl bg-[#18181B] border border-[#27272A] text-[#A1A1AA] hover:text-white hover:border-[#3F3F46] transition-colors flex items-center justify-center`}
            aria-label="إغلاق"
          >
            <X className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        )}

        {/* Primary Authentication Card */}
        <section className="w-full bg-[#121214] border border-[#27272A] rounded-2xl p-5 sm:p-8 flex flex-col justify-center min-w-0">
          {/* Mobile Brand Header */}
          <div className="flex lg:hidden items-center gap-3 mb-6 pb-5 border-b border-[#27272A]">
            <div className="w-11 h-11 rounded-xl bg-[#064e3b] border border-emerald-700/50 text-white flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5 text-emerald-200 shrink-0" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="text-base sm:text-lg font-extrabold text-white leading-snug">
                نظام إدارة الأسطول والمركبات
              </h1>
              <p className="text-xs text-[#A1A1AA] mt-0.5">بوابة الدخول والتسجيل المعتمدة</p>
            </div>
          </div>

          {/* Top Navigation Tabs (Login / Register) */}
          {mode !== 'forgot' && (
            <div
              role="tablist"
              aria-label="بوابة الدخول والتسجيل"
              className="grid grid-cols-2 gap-2 p-1.5 bg-[#18181B] border border-[#27272A] rounded-xl mb-6"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                onClick={() => switchMode('login')}
                className={`min-h-[44px] py-2.5 px-3 sm:px-4 rounded-lg text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                  mode === 'login'
                    ? 'bg-[#064e3b] text-white shadow-xs'
                    : 'text-[#A1A1AA] hover:text-white'
                }`}
              >
                <LogIn className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">تسجيل الدخول</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                onClick={() => switchMode('register')}
                className={`min-h-[44px] py-2.5 px-3 sm:px-4 rounded-lg text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                  mode === 'register'
                    ? 'bg-[#064e3b] text-white shadow-xs'
                    : 'text-[#A1A1AA] hover:text-white'
                }`}
              >
                <UserPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">إنشاء حساب</span>
              </button>
            </div>
          )}

          {/* Feedback Alerts */}
          {errorMsg && (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-xl bg-rose-950/50 border border-rose-700/50 text-rose-200 text-xs flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span className="min-w-0 flex-1 leading-relaxed font-medium">{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="mb-5 p-3.5 rounded-xl bg-emerald-950/50 border border-emerald-700/50 text-emerald-200 text-xs flex items-start gap-2.5"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span className="min-w-0 flex-1 leading-relaxed font-medium">{successMsg}</span>
            </div>
          )}

          {/* TAB 1: LOGIN FORM */}
          {mode === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-5" noValidate>
              <div className="space-y-1">
                <h2 className="text-lg sm:text-xl font-extrabold text-white leading-snug">
                  تسجيل الدخول إلى حسابك لإدارة الأسطول والمركبات
                </h2>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  أدخل البريد الإلكتروني أو الرقم العسكري وكلمة المرور للوصول إلى لوحة التحكم.
                </p>
              </div>

              {/* Email or Military ID */}
              <div className="space-y-2">
                <label
                  htmlFor="login-identifier"
                  className="block text-xs font-semibold text-[#E4E4E7]"
                >
                  البريد الإلكتروني أو الرقم العسكري / المهني
                </label>
                <div className="flex items-center gap-2.5 bg-[#18181B] border border-[#27272A] rounded-xl px-3.5 focus-within:ring-2 focus-within:ring-emerald-500/60 focus-within:border-emerald-500 transition-all">
                  <Mail className="w-4 h-4 text-[#71717A] shrink-0" aria-hidden="true" />
                  <input
                    id="login-identifier"
                    type="text"
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    placeholder="example@mdn.dz أو DZ-109942"
                    dir="auto"
                    autoComplete="username"
                    required
                    className="min-w-0 flex-1 bg-transparent py-3 text-sm text-white placeholder-[#71717A] focus:outline-none"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-2">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold text-[#E4E4E7]"
                >
                  كلمة المرور
                </label>
                <div className="flex items-center gap-2.5 bg-[#18181B] border border-[#27272A] rounded-xl px-3.5 focus-within:ring-2 focus-within:ring-emerald-500/60 focus-within:border-emerald-500 transition-all">
                  <Lock className="w-4 h-4 text-[#71717A] shrink-0" aria-hidden="true" />
                  <input
                    id="login-password"
                    type={showLoginPassword ? 'text' : 'password'}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="أدخل كلمة المرور"
                    autoComplete="current-password"
                    required
                    className="min-w-0 flex-1 bg-transparent py-3 text-sm text-white placeholder-[#71717A] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword((prev) => !prev)}
                    className="shrink-0 p-1.5 rounded-lg text-[#A1A1AA] hover:text-white hover:bg-[#27272A] transition-colors flex items-center justify-center"
                    aria-label={showLoginPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                  >
                    {showLoginPassword ? (
                      <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <EyeOff className="w-4 h-4 shrink-0" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {/* Remember me & Forgot Password */}
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs pt-0.5">
                <label className="flex items-center gap-2 cursor-pointer text-[#A1A1AA] hover:text-white select-none min-w-0">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-[#3F3F46] bg-[#18181B] accent-emerald-600 focus:ring-emerald-500 shrink-0"
                  />
                  <span className="min-w-0">تذكر الجلسة على هذا الجهاز</span>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setForgotIdentifier(loginIdentifier);
                    switchMode('forgot');
                  }}
                  className="text-emerald-400 hover:text-emerald-300 font-semibold hover:underline transition-colors shrink-0"
                >
                  نسيت كلمة المرور؟
                </button>
              </div>

              {/* Primary Submit */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full min-h-[46px] py-3 px-6 rounded-xl bg-[#064e3b] hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold text-sm transition-all flex items-center justify-center gap-2.5 border border-emerald-600/40 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <LogIn className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{isSubmitting ? 'جاري تسجيل الدخول...' : 'تسجيل الدخول'}</span>
              </button>

              <p className="text-xs text-center text-[#A1A1AA] pt-1">
                ليس لديك حساب في المنظومة؟{' '}
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className="text-emerald-400 hover:text-emerald-300 font-bold hover:underline"
                >
                  إنشاء حساب جديد
                </button>
              </p>
            </form>
          )}

          {/* SUB-VIEW: TWO-STEP EMAIL OTP PASSWORD RECOVERY */}
          {mode === 'forgot' && (
            <div className="space-y-5">
              <div className="space-y-1">
                <h2 className="text-lg sm:text-xl font-extrabold text-white">
                  استعادة وإعادة تعيين كلمة المرور
                </h2>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  {forgotStep === 'request'
                    ? 'أدخل بريدك الإلكتروني أو الرقم العسكري المسجل لإرسال رمز التحقق إلى بريدك الإلكتروني.'
                    : `أدخل رمز التحقق المكون من 6 أرقام المرسل إلى (${forgotMaskedEmail}) ثم اختر كلمة مرور جديدة.`}
                </p>
              </div>

              {/* Step Indicator */}
              <div className="flex flex-wrap items-center gap-2.5 text-xs border-b border-[#27272A] pb-3">
                <span
                  className={`font-bold ${
                    forgotStep === 'request' ? 'text-emerald-400' : 'text-[#A1A1AA]'
                  }`}
                >
                  01. طلب رمز التحقق
                </span>
                <span className="text-[#52525B]" aria-hidden="true">
                  /
                </span>
                <span
                  className={`font-bold ${
                    forgotStep === 'verify' ? 'text-emerald-400' : 'text-[#71717A]'
                  }`}
                >
                  02. تأكيد الرمز وتحديث كلمة المرور
                </span>
              </div>

              {forgotStep === 'request' ? (
                <form onSubmit={handleRequestOtp} className="space-y-5" noValidate>
                  <div className="space-y-2">
                    <label
                      htmlFor="forgot-identifier"
                      className="block text-xs font-semibold text-[#E4E4E7]"
                    >
                      البريد الإلكتروني أو الرقم العسكري *
                    </label>
                    <div className="flex items-center gap-2.5 bg-[#18181B] border border-[#27272A] rounded-xl px-3.5 focus-within:ring-2 focus-within:ring-emerald-500/60 focus-within:border-emerald-500 transition-all">
                      <Mail className="w-4 h-4 text-[#71717A] shrink-0" aria-hidden="true" />
                      <input
                        id="forgot-identifier"
                        type="text"
                        value={forgotIdentifier}
                        onChange={(e) => setForgotIdentifier(e.target.value)}
                        placeholder="example@mdn.dz أو DZ-109942"
                        dir="auto"
                        autoComplete="email"
                        required
                        className="min-w-0 flex-1 bg-transparent py-3 text-sm text-white placeholder-[#71717A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full min-h-[46px] py-3 px-6 rounded-xl bg-[#064e3b] hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold text-sm transition-all flex items-center justify-center gap-2.5 border border-emerald-600/40"
                  >
                    <MailCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{isSubmitting ? 'جاري إرسال رمز التحقق...' : 'إرسال رمز التحقق'}</span>
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyAndResetSubmit} className="space-y-4" noValidate>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#A1A1AA] bg-[#18181B] border border-[#27272A] rounded-xl px-3.5 py-2.5">
                    <span className="truncate min-w-0">
                      الحساب:{' '}
                      <strong className="text-white font-mono" dir="ltr">
                        {forgotMaskedEmail}
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setForgotStep('request');
                        setErrorMsg(null);
                        setSuccessMsg(null);
                      }}
                      className="text-emerald-400 hover:underline font-semibold shrink-0"
                    >
                      تغيير البريد
                    </button>
                  </div>

                  {/* 6-Digit OTP Input */}
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="forgot-otp"
                        className="block text-xs font-semibold text-[#E4E4E7]"
                      >
                        رمز التحقق (6 أرقام) *
                      </label>
                      <button
                        type="button"
                        disabled={resendCooldown > 0 || isSubmitting}
                        onClick={() => handleRequestOtp()}
                        className={`text-xs font-semibold transition-colors ${
                          resendCooldown > 0 || isSubmitting
                            ? 'text-[#71717A] cursor-not-allowed'
                            : 'text-emerald-400 hover:text-emerald-300 hover:underline'
                        }`}
                      >
                        {resendCooldown > 0
                          ? `إعادة إرسال الرمز (${resendCooldown} ث)`
                          : 'إعادة إرسال الرمز'}
                      </button>
                    </div>
                    <input
                      id="forgot-otp"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      value={forgotOtp}
                      onChange={(e) => setForgotOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="000000"
                      dir="ltr"
                      required
                      className="w-full bg-[#18181B] border border-[#27272A] rounded-xl py-3 px-4 text-center text-lg font-mono tabular-nums tracking-[0.5em] text-white placeholder-[#52525B] focus:outline-none focus:ring-2 focus:ring-emerald-500/60 focus:border-emerald-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-2">
                      <label
                        htmlFor="forgot-new-password"
                        className="block text-xs font-semibold text-[#E4E4E7]"
                      >
                        كلمة المرور الجديدة *
                      </label>
                      <div className="flex items-center gap-2 bg-[#18181B] border border-[#27272A] rounded-xl px-3.5 focus-within:ring-2 focus-within:ring-emerald-500/60 focus-within:border-emerald-500 transition-all">
                        <input
                          id="forgot-new-password"
                          type={showForgotPassword ? 'text' : 'password'}
                          value={forgotNewPassword}
                          onChange={(e) => setForgotNewPassword(e.target.value)}
                          placeholder="6 أحرف على الأقل"
                          autoComplete="new-password"
                          required
                          className="min-w-0 flex-1 bg-transparent py-3 text-sm text-white placeholder-[#71717A] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowForgotPassword((prev) => !prev)}
                          className="shrink-0 p-1.5 rounded-lg text-[#A1A1AA] hover:text-white hover:bg-[#27272A] transition-colors flex items-center justify-center"
                          aria-label={showForgotPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                        >
                          {showForgotPassword ? (
                            <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
                          ) : (
                            <EyeOff className="w-4 h-4 shrink-0" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label
                        htmlFor="forgot-confirm-password"
                        className="block text-xs font-semibold text-[#E4E4E7]"
                      >
                        تأكيد كلمة المرور الجديدة *
                      </label>
                      <input
                        id="forgot-confirm-password"
                        type={showForgotPassword ? 'text' : 'password'}
                        value={forgotConfirmPassword}
                        onChange={(e) => setForgotConfirmPassword(e.target.value)}
                        placeholder="أعد كتابة كلمة المرور"
                        autoComplete="new-password"
                        required
                        className={`w-full bg-[#18181B] border rounded-xl py-3 px-4 text-sm text-white placeholder-[#71717A] focus:outline-none focus:ring-2 ${
                          forgotConfirmPassword && forgotConfirmPassword !== forgotNewPassword
                            ? 'border-rose-600 focus:ring-rose-500/50'
                            : 'border-[#27272A] focus:ring-emerald-500/60'
                        }`}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full min-h-[46px] py-3 px-6 rounded-xl bg-[#064e3b] hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold text-sm transition-all flex items-center justify-center gap-2.5 border border-emerald-600/40"
                  >
                    <KeyRound className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{isSubmitting ? 'جاري التحقق والتحديث...' : 'تحديث كلمة المرور'}</span>
                  </button>
                </form>
              )}

              <p className="text-xs text-center text-[#A1A1AA]">
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="text-emerald-400 hover:text-emerald-300 font-bold hover:underline inline-flex items-center gap-1.5"
                >
                  {isRtl ? (
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span>العودة إلى تسجيل الدخول</span>
                </button>
              </p>
            </div>
          )}

          {/* TAB 2: REGISTER FORM */}
          {mode === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-4" noValidate>
              <div className="space-y-1">
                <h2 className="text-lg sm:text-xl font-extrabold text-white leading-snug">
                  إنشاء حساب جديد للانضمام إلى المنظومة
                </h2>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  أكمل البيانات الشخصية والمهنية لتفعيل حسابك وصلاحياتك مباشرة.
                </p>
              </div>

              {/* 1. Official Military Rank Select */}
              <div className="space-y-2">
                <label
                  htmlFor="register-rank"
                  className="block text-xs font-semibold text-[#E4E4E7]"
                >
                  الرتبة العسكرية الرسمية *
                </label>
                <select
                  id="register-rank"
                  value={militaryRank}
                  onChange={(e) => setMilitaryRank(e.target.value as MilitaryRank)}
                  className="w-full bg-[#18181B] border border-[#27272A] rounded-xl py-2.5 px-3.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/60 focus:border-emerald-500"
                >
                  {ALGERIAN_RANK_CATEGORIES.map((cat) => (
                    <optgroup key={cat.id} label={cat.titleArabic}>
                      {cat.ranks.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>

              {/* 2. Functional Role & Access Permission Select */}
              <div className="space-y-2">
                <label
                  htmlFor="register-role"
                  className="block text-xs font-semibold text-[#E4E4E7]"
                >
                  الصفة الوظيفية وصلاحية الوصول *
                </label>
                <select
                  id="register-role"
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value as UserRole)}
                  className="w-full bg-[#18181B] border border-[#27272A] rounded-xl py-2.5 px-3.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/60 focus:border-emerald-500"
                >
                  <option value="fleet_commander">قائد الأسطول (صلاحيات إدارة كاملة)</option>
                  <option value="operations_officer">مسؤول العمليات والتحركات</option>
                  <option value="maintenance_tech">فني صيانة وفحص دوري</option>
                  <option value="military_driver">سائق مركبة / حامل عهدة</option>
                </select>
              </div>

              {/* Row 1: First Name & Last Name side by side */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5 min-w-0">
                  <label
                    htmlFor="register-firstname"
                    className="block text-xs font-semibold text-[#E4E4E7]"
                  >
                    الاسم الأول *
                  </label>
                  <input
                    id="register-firstname"
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="مثال: أمين"
                    autoComplete="given-name"
                    required
                    className="w-full bg-[#18181B] border border-[#27272A] rounded-xl py-2.5 px-3.5 text-sm text-white placeholder-[#71717A] focus:outline-none focus:ring-2 focus:ring-emerald-500/60 focus:border-emerald-500"
                  />
                </div>

                <div className="space-y-1.5 min-w-0">
                  <label
                    htmlFor="register-lastname"
                    className="block text-xs font-semibold text-[#E4E4E7]"
                  >
                    اللقب *
                  </label>
                  <input
                    id="register-lastname"
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="مثال: بن علي"
                    autoComplete="family-name"
                    required
                    className="w-full bg-[#18181B] border border-[#27272A] rounded-xl py-2.5 px-3.5 text-sm text-white placeholder-[#71717A] focus:outline-none focus:ring-2 focus:ring-emerald-500/60 focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Row 2: Email & Algerian Phone (+213) side by side */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5 min-w-0">
                  <label
                    htmlFor="register-email"
                    className="block text-xs font-semibold text-[#E4E4E7]"
                  >
                    البريد الإلكتروني *
                  </label>
                  <div className="flex items-center gap-2 bg-[#18181B] border border-[#27272A] rounded-xl px-3.5 focus-within:ring-2 focus-within:ring-emerald-500/60 focus-within:border-emerald-500 transition-all">
                    <Mail className="w-4 h-4 text-[#71717A] shrink-0" aria-hidden="true" />
                    <input
                      id="register-email"
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="name@fleet.dz"
                      dir="ltr"
                      autoComplete="email"
                      required
                      className="min-w-0 flex-1 bg-transparent py-2.5 text-sm text-white placeholder-[#71717A] text-left focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5 min-w-0">
                  <label
                    htmlFor="register-phone"
                    className="block text-xs font-semibold text-[#E4E4E7]"
                  >
                    رقم الهاتف الجزائري *
                  </label>
                  <div
                    dir="ltr"
                    className="flex items-center bg-[#18181B] border border-[#27272A] rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-emerald-500/60 focus-within:border-emerald-500 transition-all"
                  >
                    <div className="flex items-center gap-1.5 px-3 py-2.5 bg-[#141417] border-r border-[#27272A] shrink-0 select-none">
                      <AlgerianFlagSvg />
                      <span className="text-xs font-mono font-bold text-[#E4E4E7] tabular-nums">
                        +213
                      </span>
                    </div>
                    <input
                      id="register-phone"
                      type="tel"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="550 12 34 56"
                      autoComplete="tel-national"
                      required
                      className="min-w-0 flex-1 bg-transparent py-2.5 px-3 text-sm font-mono tabular-nums text-white placeholder-[#71717A] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Row 3: Password & Confirm Password */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5 min-w-0">
                  <label
                    htmlFor="register-password"
                    className="block text-xs font-semibold text-[#E4E4E7]"
                  >
                    كلمة المرور *
                  </label>
                  <div className="flex items-center gap-2 bg-[#18181B] border border-[#27272A] rounded-xl px-3.5 focus-within:ring-2 focus-within:ring-emerald-500/60 focus-within:border-emerald-500 transition-all">
                    <Lock className="w-4 h-4 text-[#71717A] shrink-0" aria-hidden="true" />
                    <input
                      id="register-password"
                      type={showRegPassword ? 'text' : 'password'}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="6 أحرف على الأقل"
                      autoComplete="new-password"
                      required
                      className="min-w-0 flex-1 bg-transparent py-2.5 text-sm text-white placeholder-[#71717A] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPassword((prev) => !prev)}
                      className="shrink-0 p-1.5 rounded-lg text-[#A1A1AA] hover:text-white hover:bg-[#27272A] transition-colors flex items-center justify-center"
                      aria-label={showRegPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                    >
                      {showRegPassword ? (
                        <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
                      ) : (
                        <EyeOff className="w-4 h-4 shrink-0" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 min-w-0">
                  <label
                    htmlFor="register-confirm-password"
                    className="block text-xs font-semibold text-[#E4E4E7]"
                  >
                    تأكيد كلمة المرور *
                  </label>
                  <div
                    className={`flex items-center gap-2 bg-[#18181B] border rounded-xl px-3.5 focus-within:ring-2 transition-all ${
                      regConfirmPassword && regConfirmPassword !== regPassword
                        ? 'border-rose-600 focus-within:ring-rose-500/50'
                        : 'border-[#27272A] focus-within:ring-emerald-500/60 focus-within:border-emerald-500'
                    }`}
                  >
                    <Lock className="w-4 h-4 text-[#71717A] shrink-0" aria-hidden="true" />
                    <input
                      id="register-confirm-password"
                      type={showRegConfirmPassword ? 'text' : 'password'}
                      value={regConfirmPassword}
                      onChange={(e) => setRegConfirmPassword(e.target.value)}
                      placeholder="أعد كتابة كلمة المرور"
                      autoComplete="new-password"
                      required
                      className="min-w-0 flex-1 bg-transparent py-2.5 text-sm text-white placeholder-[#71717A] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegConfirmPassword((prev) => !prev)}
                      className="shrink-0 p-1.5 rounded-lg text-[#A1A1AA] hover:text-white hover:bg-[#27272A] transition-colors flex items-center justify-center"
                      aria-label={
                        showRegConfirmPassword
                          ? 'إخفاء تأكيد كلمة المرور'
                          : 'إظهار تأكيد كلمة المرور'
                      }
                    >
                      {showRegConfirmPassword ? (
                        <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
                      ) : (
                        <EyeOff className="w-4 h-4 shrink-0" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full min-h-[46px] mt-1 py-3 px-6 rounded-xl bg-[#064e3b] hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold text-sm transition-all flex items-center justify-center gap-2.5 border border-emerald-600/40 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <UserPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{isSubmitting ? 'جاري إنشاء الحساب...' : 'إنشاء حساب'}</span>
              </button>

              {/* Bottom Switch Link */}
              <p className="text-xs text-center text-[#A1A1AA] pt-1">
                لديك حساب بالفعل؟{' '}
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="text-emerald-400 hover:text-emerald-300 font-bold hover:underline"
                >
                  تسجيل الدخول
                </button>
              </p>
            </form>
          )}

          {/* Developer Credit */}
          <p
            dir="ltr"
            className="mt-5 pt-3.5 border-t border-[#27272A]/70 text-center text-[11px] font-medium tracking-wide text-[#71717A] font-sans"
          >
            Created by Moncef Boucheloukh
          </p>
        </section>

        {/* System Identity & Capabilities Panel (Below Authentication Card & Developer Credit) */}
        <aside className="w-full flex flex-col justify-between bg-[#121214] border border-[#27272A] rounded-2xl p-5 sm:p-8 min-w-0">
          <div>
            <div className="flex items-center gap-3.5 mb-6">
              <div className="w-12 h-12 rounded-xl bg-[#064e3b] border border-emerald-700/50 text-white flex items-center justify-center shrink-0">
                <Truck className="w-6 h-6 text-emerald-200 shrink-0" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-tight leading-snug">
                  نظام إدارة الأسطول والمركبات
                </h2>
                <p className="text-xs text-[#A1A1AA] mt-0.5">
                  المنصة الموحدة للمتابعة الفنية والصيانة
                </p>
              </div>
            </div>

            <div className="space-y-0 divide-y divide-[#27272A] border-t border-b border-[#27272A]">
              <div className="py-4">
                <p className="text-xs font-bold text-emerald-400 mb-1">01. إدارة الجاهزية الفنية</p>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  متابعة شاملة لحالة المركبات التكتيكية، قراءة العدادات، وجدولة المراجعات الدورية.
                </p>
              </div>
              <div className="py-4">
                <p className="text-xs font-bold text-emerald-400 mb-1">02. تتبع الأعطال وورش الصيانة</p>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  تسجيل البلاغات الميدانية وتوجيه فرق الصيانة مع ضبط التكاليف بالدينار الجزائري.
                </p>
              </div>
              <div className="py-4">
                <p className="text-xs font-bold text-emerald-400 mb-1">03. صلاحيات الرتب والتدقيق</p>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  تحكم دقيق في الصلاحيات حسب الرتبة والصفة المهنية مع حفظ سجلات التدقيق لكل إجراء.
                </p>
              </div>
              <div className="py-4">
                <p className="text-xs font-bold text-emerald-400 mb-1">04. العمل الميداني المستمر</p>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  حفظ فوري للبيانات أثناء انقطاع الاتصال ومزامنتها تلقائياً عند توفر الشبكة.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-5 text-xs text-[#71717A] flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" aria-hidden="true" />
            <span className="min-w-0 leading-relaxed">
              الوصول مقتصر على الحسابات المسجلة والمصرح لها في المنظومة.
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
};
