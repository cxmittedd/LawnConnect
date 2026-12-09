import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Check, X, Mail, ArrowLeft } from 'lucide-react';
import { z } from 'zod';
import { useMemo } from 'react';
import { TERMS_VERSION } from './TermsOfService';
import { PRIVACY_VERSION } from './PrivacyPolicy';
import lawnConnectLogo from '@/assets/lawnconnect-logo.png';
import { signInDestination } from '@/lib/dashboardDestination';
import { withRequestTimeout } from '@/lib/requestTimeout';

const signInSchema = z.object({
  email: z.string().trim().email({ message: 'Invalid email address' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters' }),
});

const signUpSchema = z.object({
  firstName: z.string().trim().min(1, { message: 'First name is required' }).max(50),
  lastName: z.string().trim().min(1, { message: 'Last name is required' }).max(50),
  email: z.string().trim().email({ message: 'Invalid email address' }),
  phoneNumber: z.string()
    .trim()
    .min(7, { message: 'Phone number is required' })
    .max(20, { message: 'Phone number is too long' })
    .regex(/^[\d\s\-+()]+$/, { message: 'Please enter a valid phone number' }),
  password: z.string()
    .min(8, { message: 'Password must be at least 8 characters' })
    .regex(/[A-Z]/, { message: 'Password must contain at least one uppercase letter' })
    .regex(/[a-z]/, { message: 'Password must contain at least one lowercase letter' })
    .regex(/[0-9]/, { message: 'Password must contain at least one number' })
    .regex(/[^A-Za-z0-9]/, { message: 'Password must contain at least one special character' }),
  confirmPassword: z.string(),
  userRole: z.enum(['customer', 'provider'], { 
    errorMap: () => ({ message: 'Please select whether you are a customer or service provider' })
  }),
  acceptedTerms: z.literal(true, { 
    errorMap: () => ({ message: 'You must accept the Terms of Service and Privacy Policy' })
  }),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

// Password strength indicator component
function PasswordStrengthField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const checks = useMemo(() => ({
    minLength: value.length >= 8,
    hasUppercase: /[A-Z]/.test(value),
    hasLowercase: /[a-z]/.test(value),
    hasNumber: /[0-9]/.test(value),
    hasSpecial: /[^A-Za-z0-9]/.test(value),
  }), [value]);

  const strength = useMemo(() => {
    const passedChecks = Object.values(checks).filter(Boolean).length;
    if (passedChecks === 0) return { level: 0, label: '', color: '' };
    if (passedChecks <= 2) return { level: 1, label: 'Weak', color: 'bg-destructive' };
    if (passedChecks <= 3) return { level: 2, label: 'Fair', color: 'bg-orange-500' };
    if (passedChecks <= 4) return { level: 3, label: 'Good', color: 'bg-yellow-500' };
    return { level: 4, label: 'Strong', color: 'bg-green-500' };
  }, [checks]);

  const CheckItem = ({ passed, label }: { passed: boolean; label: string }) => (
    <div className="flex items-center gap-1.5 text-xs">
      {passed ? (
        <Check className="h-3 w-3 text-green-500" />
      ) : (
        <X className="h-3 w-3 text-muted-foreground/50" />
      )}
      <span className={passed ? 'text-green-600' : 'text-muted-foreground'}>{label}</span>
    </div>
  );

  return (
    <div className="space-y-2">
      <Label htmlFor="signup-password">Password</Label>
      <Input
        id="signup-password"
        type="password"
        placeholder="••••••••"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required
      />
      {value && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="flex-1 flex gap-1">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className={`h-1.5 flex-1 rounded-full transition-colors ${
                    i <= strength.level ? strength.color : 'bg-muted'
                  }`}
                />
              ))}
            </div>
            <span className={`text-xs font-medium ${
              strength.level <= 1 ? 'text-destructive' : 
              strength.level === 2 ? 'text-orange-500' : 
              strength.level === 3 ? 'text-yellow-600' : 'text-green-500'
            }`}>
              {strength.label}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-1">
            <CheckItem passed={checks.minLength} label="8+ characters" />
            <CheckItem passed={checks.hasUppercase} label="Uppercase" />
            <CheckItem passed={checks.hasLowercase} label="Lowercase" />
            <CheckItem passed={checks.hasNumber} label="Number" />
            <CheckItem passed={checks.hasSpecial} label="Special char" />
          </div>
        </div>
      )}
    </div>
  );
}

export default function Auth() {
  const { user, signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const refFromUrl = searchParams.get('ref') || '';
  const [loading, setLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [signInData, setSignInData] = useState({ email: '', password: '' });
  const [signUpData, setSignUpData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    password: '',
    confirmPassword: '',
    userRole: '' as '' | 'customer' | 'provider',
    acceptedTerms: false,
    referralCode: refFromUrl,
  });

  useEffect(() => {
    if (refFromUrl) {
      setSignUpData(prev => ({ ...prev, referralCode: refFromUrl }));
      // Persist so it survives email verification round-trip
      try { sessionStorage.setItem('pending_referral_code', refFromUrl); } catch {}
    } else {
      try {
        const stored = sessionStorage.getItem('pending_referral_code');
        if (stored) setSignUpData(prev => ({ ...prev, referralCode: stored }));
      } catch {}
    }
  }, [refFromUrl]);

  // Optional in-app destination (e.g. a quote link the customer opened first)
  const nextParam = searchParams.get('next') || '';
  const nextPath = /^\/[A-Za-z0-9\-\/]{0,80}$/.test(nextParam) ? nextParam : '/dashboard';

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const openAccount = async () => {
      try {
        const { data, error } = await withRequestTimeout(
          supabase.from('user_roles').select('role')
            .eq('user_id', user.id).eq('role', 'admin').maybeSingle(),
          20000,
        );
        if (error) throw error;
        if (!cancelled) navigate(signInDestination(Boolean(data), nextPath), { replace: true });
      } catch {
        // The dashboard can retry role lookup and shows an error instead of an empty screen.
        if (!cancelled) navigate(nextPath, { replace: true });
      }
    };
    void openAccount();
    return () => { cancelled = true; };
  }, [user, navigate, nextPath]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const result = signInSchema.safeParse(signInData);
    if (!result.success) {
      toast.error(result.error.errors[0].message);
      return;
    }

    setLoading(true);
    const { error } = await signIn(signInData.email, signInData.password);
    setLoading(false);

    if (error) {
      // Give generic error to avoid revealing account status
      toast.error('Invalid email or password');
    } else {
      toast.success('Signed in successfully!');
      // The session effect is the sole redirect owner; don't race it to /dashboard.
    }
  };

  const [showVerificationMessage, setShowVerificationMessage] = useState(false);
  const [verificationEmail, setVerificationEmail] = useState('');

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const result = signUpSchema.safeParse(signUpData);
    if (!result.success) {
      toast.error(result.error.errors[0].message);
      return;
    }

    setLoading(true);
    const fullName = `${signUpData.firstName} ${signUpData.lastName}`.trim();
    const { error, data } = await signUp(
      signUpData.email, 
      signUpData.password, 
      fullName, 
      signUpData.userRole,
      signUpData.phoneNumber,
      signUpData.firstName,
      signUpData.lastName,
      signUpData.referralCode || undefined
    );
    
    if (error) {
      setLoading(false);
      // Give generic error messages to avoid revealing account status
      if ((error as any).status === 429 || (error as any).code === 'over_email_send_rate_limit') {
        toast.error('We are getting a lot of sign-ups right now. Please wait a few minutes and try again.');
      } else if ((error as any).code === 'weak_password' || /weak|easy to guess|pwned/i.test(error.message)) {
        toast.error('That password is too common and has appeared in known data leaks. Please choose a different, more unique password.', { duration: 10000 });
      } else if (error.message.includes('already registered') || error.message.includes('email not confirmed')) {
        toast.error('Unable to create account. Please try again or use a different email.');
      } else {
        toast.error('Unable to create account. Please try again.');
      }
      return;
    }

    // Record consent for GDPR/JDPA compliance (signup_analytics is handled by database trigger)
    // Note: Welcome email is sent via database trigger AFTER email confirmation, not here
    if (data?.user) {
      try {
        // Record consent - this works because the profile was just created by the trigger
        await supabase.from('user_consents').insert([
          {
            user_id: data.user.id,
            consent_type: 'terms_of_service',
            consent_version: TERMS_VERSION,
            user_agent: navigator.userAgent,
          },
          {
            user_id: data.user.id,
            consent_type: 'privacy_policy',
            consent_version: PRIVACY_VERSION,
            user_agent: navigator.userAgent,
          }
        ]);
      } catch (analyticsError) {
        console.error('Failed to record consent:', analyticsError);
        // Don't block signup if recording fails
      }
    }

    setLoading(false);
    // Clear stored referral code now that it's been consumed
    try { sessionStorage.removeItem('pending_referral_code'); } catch {}
    // Show verification message instead of navigating
    setVerificationEmail(signUpData.email);
    setShowVerificationMessage(true);
  };

  // Show email verification message after successful signup
  if (showVerificationMessage) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-page-pattern p-4">
        <Card className="w-full max-w-md shadow-xl">
          <CardHeader className="text-center space-y-4">
            <img src={lawnConnectLogo} alt="LawnConnect" className="mx-auto h-40 w-40 object-contain" />
            <div className="flex justify-center">
              <div className="rounded-full bg-primary/10 p-4">
                <Mail className="h-12 w-12 text-primary" />
              </div>
            </div>
            <div>
              <CardTitle className="text-2xl">Check Your Email</CardTitle>
              <CardDescription className="mt-2">
                We've sent a verification link to
              </CardDescription>
              <p className="font-medium text-foreground mt-1">{verificationEmail}</p>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground text-center">
              Please click the link in the email to verify your account. 
              Once verified, you can sign in to access LawnConnect.
            </p>
            <div className="text-center text-sm text-muted-foreground">
              <p>Didn't receive the email?</p>
              <p className="mt-1">Check your spam folder or contact support.</p>
            </div>
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => {
                setShowVerificationMessage(false);
                try { sessionStorage.removeItem('pending_referral_code'); } catch {}
                setSignUpData({
                  firstName: '',
                  lastName: '',
                  email: '',
                  phoneNumber: '',
                  password: '',
                  confirmPassword: '',
                  userRole: '' as '' | 'customer' | 'provider',
                  acceptedTerms: false,
                  referralCode: '',
                });
              }}
            >
              Back to Sign In
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <>
    <div className="min-h-screen flex items-center justify-center bg-page-pattern p-4">
      <div className="w-full max-w-md">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/')}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Home
        </Button>
        <Card className="w-full shadow-xl">
          <CardHeader className="text-center space-y-4">
            <img src={lawnConnectLogo} alt="LawnConnect" className="mx-auto h-40 w-40 object-contain" />
            <div>
              <CardTitle className="text-2xl">Welcome to LawnConnect</CardTitle>
              <CardDescription>Connect customers with lawn care professionals</CardDescription>
            </div>
          </CardHeader>
        <CardContent>
          <Tabs defaultValue="signin" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="signin">Sign In</TabsTrigger>
              <TabsTrigger value="signup">Sign Up</TabsTrigger>
            </TabsList>
            
            <TabsContent value="signin">
              <div className="mt-5 rounded-xl bg-muted/50 p-4 text-center">
                <h2 className="text-lg font-semibold text-foreground">Already have an account?</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Welcome back! Sign in to manage your bookings and account.
                </p>
              </div>
              <form onSubmit={handleSignIn} className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="signin-email">Email</Label>
                  <Input
                    id="signin-email"
                    type="email"
                    placeholder="your@email.com"
                    value={signInData.email}
                    onChange={(e) => setSignInData({ ...signInData, email: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signin-password">Password</Label>
                  <Input
                    id="signin-password"
                    type="password"
                    placeholder="••••••••"
                    value={signInData.password}
                    onChange={(e) => setSignInData({ ...signInData, password: e.target.value })}
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? 'Signing in...' : 'Sign In'}
                </Button>
                <button
                  type="button"
                  onClick={() => setShowForgotPassword(true)}
                  className="w-full text-sm text-primary hover:underline"
                >
                  Forgot password?
                </button>
              </form>
            </TabsContent>
            
            <TabsContent value="signup">
              <div className="mt-5 rounded-xl bg-primary/5 p-4 text-center">
                <h2 className="text-lg font-semibold text-foreground">New to LawnConnect?</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Create an account to book lawn care or offer your services as a provider.
                </p>
              </div>
              <form onSubmit={handleSignUp} className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="signup-first-name">First Name</Label>
                    <Input
                      id="signup-first-name"
                      type="text"
                      placeholder="John"
                      value={signUpData.firstName}
                      onChange={(e) => setSignUpData({ ...signUpData, firstName: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-last-name">Last Name</Label>
                    <Input
                      id="signup-last-name"
                      type="text"
                      placeholder="Doe"
                      value={signUpData.lastName}
                      onChange={(e) => setSignUpData({ ...signUpData, lastName: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-email">Email</Label>
                  <Input
                    id="signup-email"
                    type="email"
                    placeholder="your@email.com"
                    value={signUpData.email}
                    onChange={(e) => setSignUpData({ ...signUpData, email: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-phone">Phone Number</Label>
                  <Input
                    id="signup-phone"
                    type="tel"
                    placeholder="+1 (876) 555-1234"
                    value={signUpData.phoneNumber}
                    onChange={(e) => setSignUpData({ ...signUpData, phoneNumber: e.target.value })}
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    Required for communication. Your number will be kept private through our secure masking system.
                  </p>
                </div>
                <PasswordStrengthField 
                  value={signUpData.password}
                  onChange={(value) => setSignUpData({ ...signUpData, password: value })}
                />
                <div className="space-y-2">
                  <Label htmlFor="signup-confirm">Confirm Password</Label>
                  <Input
                    id="signup-confirm"
                    type="password"
                    placeholder="••••••••"
                    value={signUpData.confirmPassword}
                    onChange={(e) =>
                      setSignUpData({ ...signUpData, confirmPassword: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>I am a... <span className="text-destructive">*</span></Label>
                  <RadioGroup
                    value={signUpData.userRole}
                    onValueChange={(value: 'customer' | 'provider') =>
                      setSignUpData({ ...signUpData, userRole: value })
                    }
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="customer" id="customer" />
                      <Label htmlFor="customer" className="font-normal cursor-pointer">
                        Customer (I need lawn cutting services)
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="provider" id="provider" />
                      <Label htmlFor="provider" className="font-normal cursor-pointer">
                        Service Provider (I provide lawn cutting services)
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                {/* Referral code (optional) */}
                <div className="space-y-2">
                  <Label htmlFor="signup-referral">
                    Referral code <span className="text-muted-foreground font-normal">(optional)</span>
                  </Label>
                  <Input
                    id="signup-referral"
                    type="text"
                    placeholder="Enter friend's code"
                    value={signUpData.referralCode}
                    onChange={(e) =>
                      setSignUpData({ ...signUpData, referralCode: e.target.value.toUpperCase() })
                    }
                    className="font-mono uppercase"
                    maxLength={12}
                  />
                  {refFromUrl && (
                    <p className="text-xs text-emerald-600 dark:text-emerald-400">
                      🎁 You'll get J$1,000 credit after your first completed job!
                    </p>
                  )}
                </div>

                {/* GDPR/JDPA Compliant Consent Checkbox - NOT pre-checked */}
                <div className="flex items-start space-x-2 pt-2">
                  <Checkbox
                    id="terms"
                    checked={signUpData.acceptedTerms}
                    onCheckedChange={(checked) =>
                      setSignUpData({ ...signUpData, acceptedTerms: checked === true })
                    }
                    className="mt-1"
                  />
                  <Label htmlFor="terms" className="font-normal text-sm leading-relaxed cursor-pointer">
                    I have read and agree to the{' '}
                    <Link 
                      to="/terms" 
                      className="text-primary underline hover:text-primary/80"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Terms of Service
                    </Link>{' '}
                    and{' '}
                    <Link 
                      to="/privacy" 
                      className="text-primary underline hover:text-primary/80"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Privacy Policy
                    </Link>
                    . I understand how my personal data will be processed in accordance with the 
                    Jamaica Data Protection Act and GDPR.
                  </Label>
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? 'Creating account...' : 'Create Account'}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
      </div>
    </div>

    {/* Forgot Password Dialog */}
    <ForgotPasswordDialog 
      open={showForgotPassword} 
      onOpenChange={setShowForgotPassword}
      initialEmail={signInData.email}
    />
    </>
  );
}

function ForgotPasswordDialog({ 
  open, 
  onOpenChange,
  initialEmail 
}: { 
  open: boolean; 
  onOpenChange: (open: boolean) => void;
  initialEmail?: string;
}) {
  const [email, setEmail] = useState(initialEmail || '');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (open && initialEmail) {
      setEmail(initialEmail);
    }
    if (!open) {
      setSent(false);
    }
  }, [open, initialEmail]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email.trim()) {
      toast.error('Please enter your email address');
      return;
    }

    setLoading(true);
    
    // Use our custom edge function which generates the link AND sends branded email
    // This bypasses Supabase's default email completely
    try {
      const { error: emailError } = await supabase.functions.invoke('send-password-reset', {
        body: { 
          email, 
          redirectTo: `${window.location.origin}/reset-password` 
        }
      });

      if (emailError) {
        console.error('Password reset email failed:', emailError);
        toast.error('Failed to send reset email. Please try again.');
        setLoading(false);
        return;
      }
    } catch (emailErr) {
      console.error('Password reset error:', emailErr);
      toast.error('Failed to send reset email. Please try again.');
      setLoading(false);
      return;
    }

    setLoading(false);
    setSent(true);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{sent ? 'Check your email' : 'Reset password'}</DialogTitle>
          <DialogDescription>
            {sent 
              ? "We've sent you a password reset link. Please check your inbox and spam folder."
              : "Enter your email address and we'll send you a link to reset your password."
            }
          </DialogDescription>
        </DialogHeader>
        {!sent ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="reset-email">Email</Label>
              <Input
                id="reset-email"
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="outline" className="flex-1" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" className="flex-1" disabled={loading}>
                {loading ? 'Sending...' : 'Send reset link'}
              </Button>
            </div>
          </form>
        ) : (
          <Button onClick={() => onOpenChange(false)} className="w-full">
            Back to sign in
          </Button>
        )}
      </DialogContent>
    </Dialog>
  );
}
