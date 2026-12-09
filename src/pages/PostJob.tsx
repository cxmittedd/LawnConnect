import { useState, useEffect } from 'react';
import { Navigation } from '@/components/Navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { Upload, X, ArrowRight, Wand2, CalendarIcon } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { safeToast } from '@/lib/errorHandler';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { JobPaymentForm } from '@/components/JobPaymentForm';
import { sendInvoice } from '@/lib/invoiceService';
import { useCustomerPreferences } from '@/hooks/useCustomerPreferences';
import { format, isBefore, startOfDay, addDays } from 'date-fns';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { getCommunityParish } from '@/lib/communityParish';


const JAMAICA_PARISHES = [
  'Kingston',
  'St. Andrew',
  'St. Thomas',
  'Portland',
  'St. Mary',
  'St. Ann',
  'Trelawny',
  'St. James',
  'Hanover',
  'Westmoreland',
  'St. Elizabeth',
  'Manchester',
  'Clarendon',
  'St. Catherine',
] as const;

const JOB_TYPES = [
  { value: 'Regular Lawn Cut + Cleanup', label: 'Lawn Cut + Cleanup', extraCost: 0 },
  { value: 'Lawn Cut (Overgrown Grass)', label: 'Lawn Cut (Overgrown Grass) (+$1,500)', extraCost: 1500 },
] as const;

const getJobTypeExtraCost = (jobType: string): number => {
  const type = JOB_TYPES.find(t => t.value === jobType);
  return type?.extraCost || 0;
};

const LAWN_SIZES = [
  { value: 'small', label: 'Small (Up to 1/8 acre)', description: 'Typical scheme house yard', minOffer: 6500 },
  { value: 'medium', label: 'Medium (1/8 - 1/4 acre)', description: 'Larger residential yard', minOffer: 13000 },
  { value: 'large', label: 'Large (1/4 - 1/2 acre)', description: 'Spacious property', minOffer: 18500 },
  { value: 'xlarge', label: 'Extra Large (1/2 - 1 acre)', description: 'Estate-sized lawn', minOffer: 35000 },
] as const;

const getMinOffer = (lawnSize: string): number => {
  const size = LAWN_SIZES.find(s => s.value === lawnSize);
  return size?.minOffer || 5000;
};

const createJobSchema = (minOffer: number) => z.object({
  title: z.string().trim().min(1, 'Job type is required').max(200),
  description: z.string().trim().max(1000).optional(),
  location: z.string().trim().max(300).optional(),
  parish: z.string().min(1, 'Parish is required'),
  lawn_size: z.string().trim().min(1, 'Lawn size is required').max(100),
  preferred_date: z.string().min(1, 'Preferred date is required'),
  preferred_time: z.string().trim().max(50).optional(),
  additional_requirements: z.string().trim().max(500).optional(),
});

export default function PostJob() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { preferences, savePreferences, loading: prefsLoading } = useCustomerPreferences();
  const [loading, setLoading] = useState(false);
  const [photos, setPhotos] = useState<File[]>([]);
  const [lawnSizeSelection, setLawnSizeSelection] = useState('');
  const [customLawnSize, setCustomLawnSize] = useState('');
  const [step, setStep] = useState<'details' | 'payment' | 'failed'>('details');
  const [showAutofillPreview, setShowAutofillPreview] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [pendingJobId, setPendingJobId] = useState<string | null>(null);
  const [failedJobId, setFailedJobId] = useState<string | null>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [community, setCommunity] = useState('');
  const [showAutopayOffer, setShowAutopayOffer] = useState(false);
  const [autopayOptIn, setAutopayOptIn] = useState(false);
  const [autopaySaving, setAutopaySaving] = useState(false);
  const [autopayLocation, setAutopayLocation] = useState('');
  const [lotNumber, setLotNumber] = useState('');
  const [phase, setPhase] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    parish: '',
    lawn_size: '',
    preferred_date: '',
    preferred_time: '',
    additional_requirements: '',
  });

  const parseYmdToLocalDate = (ymd: string) => {
    const [year, month, day] = ymd.split('-').map((v) => Number(v));
    return new Date(year, month - 1, day);
  };

  // Check for cancelled payment on mount
  // Check for payment return on mount
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const paymentComplete = urlParams.get('payment_complete');
    const paymentCancelled = urlParams.get('payment_cancelled');
    const orderId = urlParams.get('order_id');
    
    if (paymentCancelled === 'true' && orderId) {
      handlePaymentCancelled(orderId);
      window.history.replaceState({}, '', '/post-job');
    } else if (paymentComplete === 'true' && orderId) {
      setPendingJobId(orderId);
      setStep('payment'); // This will trigger JobPaymentForm to check status
      window.history.replaceState({}, '', '/post-job');
    }
  }, []);

  const refreshReferralCredits = async () => {
    if (!user) return;
    const { count } = await supabase
      .from('referral_credits')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('used', false);
    setAvailableReferralCredits(count || 0);
  };

  const handlePaymentCancelled = async (jobId: string) => {
    toast.error('Payment was cancelled');
    setStep('failed');
    setFailedJobId(jobId);
    
    // Refund any referral credits that were applied to this job
    try {
      await supabase.rpc('refund_referral_credits', { _job_id: jobId });
      await refreshReferralCredits();
      setReferralCreditsApplied(0);
    } catch (error) {
      console.error('Error refunding referral credits:', error);
    }

    // Delete the cancelled job from the database
    try {
      await supabase
        .from('job_requests')
        .delete()
        .eq('id', jobId)
        .eq('payment_status', 'pending');
    } catch (error) {
      console.error('Error cleaning up cancelled job:', error);
    }
  };

  // Function to apply autofill from saved preferences
  const applyAutofill = () => {
    if (!preferences) return;

    // Restore lawn size selection (the dropdown is keyed by value, formData stores label)
    const lawnSizeValue = LAWN_SIZES.find(s => s.label === preferences.lawn_size)?.value || '';
    setLawnSizeSelection(lawnSizeValue);

    // Detect community-formatted location: "<Community Label>, <Phase>, Lot <number>"
    const communityLabelToValue: Record<string, string> = {
      'Coral Springs Village': 'coral_spring',
      'Coral Spring Estates': 'coral_spring_estates',
      'Florence Hall': 'florence_hall',
      'Stonebrook Vista': 'stonebrook_vista',
      'Stonebrook Manor': 'stonebrook_manor',
      'Castlewood': 'castlewood',
      'Holland Estate': 'holland_estate',
      'Rhyne Park': 'rhyne_park',
    };

    let resolvedLocation = preferences.location || '';
    let resolvedParish = preferences.parish || '';
    let matchedCommunity = '';
    let matchedPhase = '';
    let matchedLot = '';

    const communityMatch = (preferences.location || '').match(
      /^(.+?),\s*(Phase\s*[123]),\s*Lot\s*(\d+)\s*$/i
    );
    if (communityMatch) {
      const [, label, phaseStr, lot] = communityMatch;
      const commValue = communityLabelToValue[label.trim()];
      if (commValue) {
        matchedCommunity = commValue;
        // Normalize phase casing to match SelectItem values ("Phase 1/2/3")
        const phaseNum = phaseStr.replace(/\s+/g, ' ').trim().slice(-1);
        matchedPhase = `Phase ${phaseNum}`;
        matchedLot = lot;
        resolvedLocation = '';
        resolvedParish = getCommunityParish(commValue);
      }
    }

    setCommunity(matchedCommunity);
    setPhase(matchedPhase);
    setLotNumber(matchedLot);

    setFormData(prev => ({
      ...prev,
      location: resolvedLocation || prev.location,
      parish: resolvedParish || prev.parish,
      lawn_size: preferences.lawn_size || prev.lawn_size,
      title: preferences.job_type || prev.title,
      additional_requirements: preferences.additional_requirements || prev.additional_requirements,
    }));
    setShowAutofillPreview(false);
    toast.success('Previous job details loaded');
  };

  const hasPreferences = preferences && (preferences.location || preferences.parish || preferences.lawn_size || preferences.job_type);

  // Function to clear all form fields
  const clearForm = () => {
    setLawnSizeSelection('');
    setCustomLawnSize('');
    setCommunity('');
    setLotNumber('');
    setPhase('');
    setFormData({
      title: '',
      description: '',
      location: '',
      parish: '',
      lawn_size: '',
      preferred_date: '',
      preferred_time: '',
      additional_requirements: '',
    });
    setPhotos([]);
    toast.success('Form cleared');
  };

  // Get preview data for autofill dialog
  const getPreviewItems = () => {
    if (!preferences) return [];
    const items: { label: string; value: string }[] = [];
    if (preferences.job_type) items.push({ label: 'Job Type', value: preferences.job_type });
    if (preferences.parish) items.push({ label: 'Parish', value: preferences.parish });
    if (preferences.location) items.push({ label: 'Location', value: preferences.location });
    if (preferences.lawn_size) items.push({ label: 'Lawn Size', value: preferences.lawn_size });
    if (preferences.additional_requirements) items.push({ label: 'Additional Requirements', value: preferences.additional_requirements });
    return items;
  };

  const currentMinOffer = getMinOffer(lawnSizeSelection);

const handleLawnSizeChange = (value: string) => {
    setLawnSizeSelection(value);
    const selected = LAWN_SIZES.find(s => s.value === value);
    setFormData({ ...formData, lawn_size: selected?.label || '' });
  };

  const handleCustomLawnSizeChange = (value: string) => {
    setCustomLawnSize(value);
    setFormData({ ...formData, lawn_size: value });
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newPhotos = Array.from(e.target.files);
      if (photos.length + newPhotos.length > 5) {
        toast.error('Maximum 5 photos allowed');
        return;
      }
      setPhotos([...photos, ...newPhotos]);
    }
  };

  const removePhoto = (index: number) => {
    setPhotos(photos.filter((_, i) => i !== index));
  };

  const [appliedCoupon, setAppliedCoupon] = useState<{ id: string; discount_percentage: number; label: string; code: string } | null>(null);

  // Referral credits
  const [availableReferralCredits, setAvailableReferralCredits] = useState(0);
  const [referralCreditsApplied, setReferralCreditsApplied] = useState(0);
  const referralDiscountAmount = referralCreditsApplied * 1000;

  useEffect(() => {
    if (!user) return;
    supabase
      .from('referral_credits')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('used', false)
      .then(({ count }) => setAvailableReferralCredits(count || 0));
  }, [user]);

  const isSmallLot = lawnSizeSelection === 'small';
  const discountAmount = (appliedCoupon && isSmallLot) ? Math.round(currentMinOffer * (appliedCoupon.discount_percentage / 100)) : 0;

  const getPaymentAmount = () => {
    const jobTypeExtra = getJobTypeExtraCost(formData.title);
    const subtotal = currentMinOffer - discountAmount + jobTypeExtra;
    return Math.max(0, subtotal - referralDiscountAmount);
  };

const handleProceedToPayment = async (e: React.FormEvent) => {
    e.preventDefault();

    const jobSchema = createJobSchema(currentMinOffer);
    const result = jobSchema.safeParse(formData);

    if (!result.success) {
      toast.error(result.error.errors[0].message);
      return;
    }

    if (!formData.title) {
      toast.error('Please select a job type');
      return;
    }

    if (!formData.parish) {
      toast.error('Please select a parish');
      return;
    }

    if (community !== 'none' && community !== '') {
      if (!lotNumber.trim()) {
        toast.error('Please enter a lot number');
        return;
      }
      if (!phase) {
        toast.error('Please select a phase');
        return;
      }
    } else if (!formData.location) {
      toast.error('Please enter a location');
      return;
    }

    if (!lawnSizeSelection) {
      toast.error('Please select a lawn size');
      return;
    }

    if (!formData.preferred_date) {
      toast.error('Please select a preferred date');
      return;
    }

    // Build location string for community
    const communityLabels: Record<string, string> = {
      coral_spring: 'Coral Springs Village',
      coral_spring_estates: 'Coral Spring Estates',
      florence_hall: 'Florence Hall',
      stonebrook_vista: 'Stonebrook Vista',
      stonebrook_manor: 'Stonebrook Manor',
      castlewood: 'Castlewood',
      holland_estate: 'Holland Estate',
      rhyne_park: 'Rhyne Park',
    };
    const isCommunityJob = community && community !== 'none' && community !== '';
    const jobLocation = isCommunityJob
      ? `${communityLabels[community] || community}, ${phase}, Lot ${lotNumber.trim()}`
      : formData.location;

    // Create a pending job first so we have a job ID for payment
    setLoading(true);
    try {
      // Provider payout is always based on the full (undiscounted) price at 70%.
      // Store base_price as the full undiscounted total (including job-type extras)
      // so fallbacks and the admin can derive the discount as base_price - final_price.
      const jobTypeExtra = getJobTypeExtraCost(formData.title);
      const fullPrice = currentMinOffer + jobTypeExtra;
      const basePrice = fullPrice;
      const providerPayout = Math.max(fullPrice - 2000, 0);
      const platformFee = Math.min(2000, fullPrice);
      // Referral credits are deducted server-side when they are redeemed,
      // so the job is created with the coupon price only.
      const priceBeforeCredits = Math.max(0, currentMinOffer - discountAmount + jobTypeExtra);

      const { data: job, error: jobError } = await supabase
        .from('job_requests')
        .insert({
          customer_id: user!.id,
          title: formData.title,
          description: formData.description || null,
          location: jobLocation,
          parish: formData.parish,
          community: community && community !== 'none' ? community : null,
          lawn_size: formData.lawn_size || null,
          preferred_date: formData.preferred_date || null,
          preferred_time: formData.preferred_time || null,
          additional_requirements: formData.additional_requirements || null,
          base_price: basePrice,
          final_price: priceBeforeCredits,
          platform_fee: platformFee,
          provider_payout: providerPayout,
          payment_status: 'pending',
          status: 'open',
        })
        .select()
        .single();

      if (jobError) throw jobError;

      // Apply referral credits to this job (atomic, server-side)
      if (referralCreditsApplied > 0) {
        const { data: applied, error: applyErr } = await supabase.rpc('apply_referral_credits', {
          _job_id: job.id,
          _credit_count: referralCreditsApplied,
        });
        if (applyErr) {
          console.error('Failed to apply referral credits:', applyErr);
          toast.error('Could not apply referral credits — proceeding without them');
          setReferralCreditsApplied(0);
        } else {
          await refreshReferralCredits();
          // If fewer credits were available than expected, recompute
          const appliedCount = Math.round((Number(applied) || 0) / 1000);
          if (appliedCount !== referralCreditsApplied) {
            setReferralCreditsApplied(appliedCount);
          }
        }
      }

      setPendingJobId(job.id);
      setStep('payment');
    } catch (error) {
      safeToast.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSuccess = async (paymentReference: string, cardInfo: { lastFour: string; name: string }) => {
    if (!pendingJobId) {
      safeToast.error('No pending job found');
      return;
    }

    setLoading(true);

    try {
      const paymentAmount = getPaymentAmount();
      const platformFee = 0;
      
      // Update the pending job with payment info
      const { data: job, error: jobError } = await supabase
        .from('job_requests')
        .update({
          payment_status: 'paid',
          payment_reference: paymentReference,
          payment_confirmed_at: new Date().toISOString(),
          payment_confirmed_by: user!.id,
          status: 'open',
        })
        .eq('id', pendingJobId)
        .select()
        .single();

      if (jobError) throw jobError;

      // Upload photos if any
      if (photos.length > 0 && job) {
        for (const photo of photos) {
          const fileExt = photo.name.split('.').pop();
          const fileName = `${user!.id}/${job.id}/${Date.now()}.${fileExt}`;

          const { error: uploadError } = await supabase.storage
            .from('job-photos')
            .upload(fileName, photo);

          if (uploadError) throw uploadError;

          await supabase.from('job_photos').insert({
            job_id: job.id,
            photo_url: fileName,
          });
        }
      }

      // Save preferences for next time
      const communityLabelsForSave: Record<string, string> = {
        coral_spring: 'Coral Springs Village',
        coral_spring_estates: 'Coral Spring Estates',
        florence_hall: 'Florence Hall',
        stonebrook_vista: 'Stonebrook Vista',
        stonebrook_manor: 'Stonebrook Manor',
        castlewood: 'Castlewood',
        holland_estate: 'Holland Estate',
        rhyne_park: 'Rhyne Park',
      };
      const isCommunityForSave = community && community !== 'none' && community !== '';
      const savedLocation = isCommunityForSave
        ? `${communityLabelsForSave[community] || community}, ${phase}, Lot ${lotNumber.trim()}`
        : formData.location;
      savePreferences({
        location: savedLocation,
        parish: formData.parish,
        lawn_size: formData.lawn_size,
        job_type: formData.title,
        additional_requirements: formData.additional_requirements,
      });

      // Send invoice to customer
      if (job && user?.email) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('first_name, last_name')
          .eq('id', user.id)
          .single();
        
        const customerName = profile 
          ? `${profile.first_name || ''} ${profile.last_name || ''}`.trim() || 'Customer'
          : 'Customer';

        sendInvoice({
          jobId: job.id,
          customerId: user.id,
          customerEmail: user.email,
          customerName,
          jobTitle: formData.title,
          jobLocation: savedLocation,
          parish: formData.parish,
          lawnSize: formData.lawn_size || null,
          amount: paymentAmount,
          platformFee,
          paymentReference,
        });
      }

      // Notify admin about new job posting
      try {
        const { sendNotification } = await import('@/lib/notifications');
        const { data: notifProfile } = await supabase
          .from('profiles')
          .select('first_name, last_name')
          .eq('id', user!.id)
          .single();
        await sendNotification({
          type: 'job_posted',
          jobTitle: formData.title,
          jobId: job.id,
          additionalData: {
            customerName: notifProfile ? `${notifProfile.first_name || ''} ${notifProfile.last_name || ''}`.trim() : undefined,
            amount: paymentAmount,
            preferredDate: formData.preferred_date || undefined,
          },
        });
      } catch (notifError) {
        console.error('Failed to send job posted notification:', notifError);
      }

      toast.success('Job posted successfully! Payment received.');
      setAutopayLocation(savedLocation);
      if (autopayOptIn) {
        await setUpAutopayFromBooking(savedLocation);
      } else {
        setShowAutopayOffer(true);
      }
    } catch (error) {
      safeToast.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentFailed = async (jobId: string) => {
    setFailedJobId(jobId);
    setStep('failed');
    
    // Delete the failed job from the database
    try {
      await supabase
        .from('job_requests')
        .delete()
        .eq('id', jobId)
        .eq('payment_status', 'failed');
    } catch (error) {
      console.error('Error cleaning up failed job:', error);
    }
  };

  const setUpAutopayFromBooking = async (locationOverride?: string) => {
    setAutopaySaving(true);
    try {
      const day = formData.preferred_date
        ? Math.min(Number(formData.preferred_date.split('-')[2]), 28)
        : 1;
      const now = new Date();
      const next = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), day));
      if (next <= now) next.setUTCMonth(next.getUTCMonth() + 1);

      const location = locationOverride || autopayLocation;

      // Block duplicate autopay for the same address
      const normalize = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');
      const { data: existing } = await supabase
        .from('autopay_schedules')
        .select('id, location')
        .eq('customer_id', user!.id)
        .eq('active', true)
        .or('ezeepay_status.is.null,ezeepay_status.eq.active');
      if ((existing || []).some((s) => normalize(s.location) === normalize(location))) {
        toast.error('You already have autopay set up for this address');
        setShowAutopayOffer(false);
        return;
      }

      const { error } = await supabase.from('autopay_schedules').insert({
        customer_id: user!.id,
        title: formData.title,
        description: formData.description || null,
        parish: formData.parish,
        community: community && community !== 'none' ? community : null,
        location: locationOverride || autopayLocation,
        lawn_size: formData.lawn_size || null,
        preferred_time: formData.preferred_time || null,
        day_of_month: day,
        frequency: 'monthly',
        next_run_date: next.toISOString().slice(0, 10),
      });
      if (error) throw error;
      toast.success('Autopay is on — we\'ll repeat this booking every month');
      setShowAutopayOffer(false);
      navigate('/autopay');
    } catch (error) {
      safeToast.error(error);
    } finally {
      setAutopaySaving(false);
    }
  };

  const handleRetryPayment = () => {
    setFailedJobId(null);
    setPendingJobId(null);
    setStep('details');
  };

  return (
    <>
      <Navigation />
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">Post a Job Request</h1>
            <p className="text-muted-foreground">Tell us about your lawn cutting needs</p>
          </div>

          {step === 'failed' ? (
            <Card className="border-destructive">
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
                  <X className="h-8 w-8 text-destructive" />
                </div>
                <CardTitle className="text-destructive">Payment Failed</CardTitle>
                <CardDescription>
                  Your payment could not be processed. No charges have been made to your account.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-lg bg-muted/50 p-4 text-sm text-muted-foreground">
                  <p className="font-medium text-foreground mb-2">What happened?</p>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Your card may have been declined</li>
                    <li>There may have been insufficient funds</li>
                    <li>The transaction was cancelled</li>
                  </ul>
                </div>
                <div className="flex flex-col gap-3">
                  <Button onClick={handleRetryPayment} className="w-full">
                    Try Again
                  </Button>
                  <Button variant="outline" onClick={() => navigate('/my-jobs')} className="w-full">
                    Go to My Jobs
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : step === 'payment' && pendingJobId ? (
            <JobPaymentForm
              amount={getPaymentAmount()}
              jobTitle={formData.title}
              lawnSize={formData.lawn_size}
              lawnSizeCost={currentMinOffer}
              jobTypeCost={getJobTypeExtraCost(formData.title)}
              discountAmount={discountAmount}
              discountLabel={appliedCoupon ? `${appliedCoupon.label} (${appliedCoupon.discount_percentage}%)` : undefined}
              jobId={pendingJobId}
              customerEmail={user?.email || ''}
              customerName={user?.user_metadata?.first_name || ''}
              onPaymentSuccess={(paymentReference, cardInfo) => handlePaymentSuccess(paymentReference, cardInfo)}
              onPaymentFailed={handlePaymentFailed}
              onCancel={async () => {
                if (pendingJobId && referralCreditsApplied > 0) {
                  await supabase.rpc('refund_referral_credits', { _job_id: pendingJobId });
                  await refreshReferralCredits();
                  setReferralCreditsApplied(0);
                }
                setStep('details');
              }}
              loading={loading}
              appliedCoupon={appliedCoupon}
              onApplyCoupon={setAppliedCoupon}
              onRemoveCoupon={() => setAppliedCoupon(null)}
              smallLotOnly={true}
              isSmallLot={isSmallLot}
              availableReferralCredits={availableReferralCredits}
              referralCreditsApplied={referralCreditsApplied}
              referralDiscountAmount={referralDiscountAmount}
              onChangeReferralCredits={async (n) => {
                // First refund any previously applied credits for this pending job
                if (pendingJobId) {
                  await supabase.rpc('refund_referral_credits', { _job_id: pendingJobId });
                }
                if (n > 0 && pendingJobId) {
                  const { data: applied } = await supabase.rpc('apply_referral_credits', {
                    _job_id: pendingJobId,
                    _credit_count: n,
                  });
                  const appliedAmount = Number(applied || 0);
                  const appliedCount = Math.floor(appliedAmount / 1000);
                  setReferralCreditsApplied(appliedCount);
                } else {
                  setReferralCreditsApplied(0);
                }
                await refreshReferralCredits();
              }}
              autopayOptIn={autopayOptIn}
              onChangeAutopayOptIn={setAutopayOptIn}
            />
          ) : step === 'payment' ? (
            <div className="flex items-center justify-center p-8">
              <p className="text-muted-foreground">Loading payment...</p>
            </div>
          ) : (
          <form onSubmit={handleProceedToPayment}>
            <Card className="rounded-2xl shadow-lg shadow-primary/5 border-border/60 overflow-hidden">
              <CardHeader className="px-6 sm:px-8 pt-6 sm:pt-8">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-xl font-bold tracking-tight">Job Details</CardTitle>
                    <CardDescription>Pay upfront to post your job.</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={clearForm}
                      className="gap-2 text-muted-foreground"
                    >
                      <X className="h-4 w-4" />
                      Clear
                    </Button>
                    {hasPreferences && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setShowAutofillPreview(true)}
                        className="gap-2"
                      >
                        <Wand2 className="h-4 w-4" />
                        Autofill
                      </Button>
                    )}
                  </div>
                  
                  {/* Autofill Preview Dialog */}
                  <Dialog open={showAutofillPreview} onOpenChange={setShowAutofillPreview}>
                    <DialogContent className="sm:max-w-md">
                      <DialogHeader>
                        <DialogTitle>Autofill from Previous Job</DialogTitle>
                        <DialogDescription>
                          The following details will be filled in from your last job:
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-3 py-4">
                        {getPreviewItems().map((item, index) => (
                          <div key={index} className="flex flex-col gap-1 rounded-lg border p-3">
                            <span className="text-xs font-medium text-muted-foreground">{item.label}</span>
                            <span className="text-sm">{item.value}</span>
                          </div>
                        ))}
                        {getPreviewItems().length === 0 && (
                          <p className="text-sm text-muted-foreground">No saved preferences found.</p>
                        )}
                      </div>
                      <DialogFooter className="gap-2 sm:gap-0">
                        <Button variant="outline" onClick={() => setShowAutofillPreview(false)}>
                          Cancel
                        </Button>
                        <Button onClick={applyAutofill} disabled={getPreviewItems().length === 0}>
                          Apply
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent className="space-y-5 px-6 sm:px-8 pb-8">
                <div className="space-y-1.5">
                  <Label htmlFor="title" className="text-sm font-semibold">Job Type *</Label>
                  <Select
                    value={formData.title}
                    onValueChange={(value) => setFormData({ ...formData, title: value })}
                    required
                  >
                    <SelectTrigger className="h-12 rounded-xl bg-background border-input hover:border-primary/60 focus:ring-2 focus:ring-primary/20 transition-colors">
                      <SelectValue placeholder="Select job type" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      {JOB_TYPES.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-sm font-semibold">Community</Label>
                  <Select
                    value={community}
                    onValueChange={(value) => {
                      setCommunity(value);
                      if (value !== 'none' && value !== '') {
                        setFormData(prev => ({ ...prev, parish: getCommunityParish(value) }));
                      } else {
                        setLotNumber('');
                        setPhase('');
                      }
                    }}
                  >
                    <SelectTrigger className="h-12 rounded-xl bg-background border-input hover:border-primary/60 focus:ring-2 focus:ring-primary/20 transition-colors">
                      <SelectValue placeholder="Select community (optional)" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      <SelectItem value="none">None</SelectItem>
                      <SelectItem value="coral_spring">Coral Springs Village</SelectItem>
                      <SelectItem value="coral_spring_estates">Coral Spring Estates</SelectItem>
                      <SelectItem value="florence_hall">Florence Hall</SelectItem>
                      <SelectItem value="stonebrook_vista">Stonebrook Vista</SelectItem>
                      <SelectItem value="stonebrook_manor">Stonebrook Manor</SelectItem>
                      
                      <SelectItem value="castlewood">Castlewood</SelectItem>
                      <SelectItem value="holland_estate">Holland Estate</SelectItem>
                      <SelectItem value="rhyne_park">Rhyne Park</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="parish" className="text-sm font-semibold">Parish *</Label>
                    <Select
                      value={formData.parish}
                      onValueChange={(value) => setFormData({ ...formData, parish: value })}
                      required
                      disabled={community !== 'none' && community !== ''}
                    >
                      <SelectTrigger className="h-12 rounded-xl bg-background border-input hover:border-primary/60 focus:ring-2 focus:ring-primary/20 transition-colors">
                        <SelectValue placeholder="Select parish" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                        {JAMAICA_PARISHES.map((parish) => (
                          <SelectItem key={parish} value={parish}>
                            {parish}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {(community !== 'none' && community !== '') ? (
                    <>
                      <div className="space-y-1.5">
                        <Label htmlFor="lot_number" className="text-sm font-semibold">Lot Number *</Label>
                        <Input
                          id="lot_number"
                          type="number"
                          placeholder="Enter lot number"
                          value={lotNumber}
                          onChange={(e) => setLotNumber(e.target.value)}
                          required
                          className="h-12 rounded-xl bg-background border-input focus-visible:ring-2 focus-visible:ring-primary/20"
                        />
                      </div>
                    </>
                  ) : (
                    <div className="space-y-1.5">
                      <Label htmlFor="location" className="text-sm font-semibold">Location *</Label>
                      <Input
                        id="location"
                        placeholder="Street address or neighborhood"
                        value={formData.location}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                        required
                        className="h-12 rounded-xl bg-background border-input focus-visible:ring-2 focus-visible:ring-primary/20"
                      />
                    </div>
                  )}
                </div>

                {(community !== 'none' && community !== '') && (
                  <div className="space-y-1.5">
                    <Label className="text-sm font-semibold">Phase *</Label>
                    <Select
                      value={phase}
                      onValueChange={setPhase}
                      required
                    >
                      <SelectTrigger className="h-12 rounded-xl bg-background border-input hover:border-primary/60 focus:ring-2 focus:ring-primary/20 transition-colors">
                        <SelectValue placeholder="Select phase" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                        <SelectItem value="Phase 1">Phase 1</SelectItem>
                        <SelectItem value="Phase 2">Phase 2</SelectItem>
                        <SelectItem value="Phase 3">Phase 3</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div className="space-y-1.5">
                  <Label className="text-sm font-semibold">Lawn Size *</Label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {LAWN_SIZES.map((size) => {
                      const selected = lawnSizeSelection === size.value;
                      return (
                        <button
                          key={size.value}
                          type="button"
                          onClick={() => handleLawnSizeChange(size.value)}
                          className={cn(
                            "rounded-xl border px-3 py-3 text-left transition-all active:scale-[0.98]",
                            selected
                              ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/20"
                              : "border-input bg-background hover:border-primary/60"
                          )}
                        >
                          <span className={cn("block text-sm font-semibold leading-tight", selected ? "text-primary-foreground" : "text-foreground")}>
                            {size.label.split(' (')[0]}
                          </span>
                          <span className={cn("block text-xs mt-1 leading-snug", selected ? "text-primary-foreground/80" : "text-muted-foreground")}>
                            {size.label.includes('(') ? `(${size.label.split(' (')[1]}` : size.description}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="preferred_date" className="text-sm font-semibold">Preferred Date *</Label>
                    <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full h-12 rounded-xl bg-background border-input justify-start text-left font-normal hover:border-primary/60 transition-colors",
                            !formData.preferred_date && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {formData.preferred_date ? format(parseYmdToLocalDate(formData.preferred_date), "PPP") : <span>Pick a date</span>}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={formData.preferred_date ? parseYmdToLocalDate(formData.preferred_date) : undefined}
                          onSelect={(date) => {
                            setFormData({ ...formData, preferred_date: date ? format(date, 'yyyy-MM-dd') : '' });
                            setCalendarOpen(false);
                          }}
                          disabled={(date) => isBefore(date, addDays(startOfDay(new Date()), 1))}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <p className="text-xs text-muted-foreground">
                      Note: This is your preferred date, not a guarantee. Providers will complete the job on this day or within 3 days.
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="preferred_time" className="text-sm font-semibold">Preferred Time</Label>
                    <Input
                      id="preferred_time"
                      placeholder="e.g., Morning, Afternoon"
                      value={formData.preferred_time}
                      onChange={(e) => setFormData({ ...formData, preferred_time: e.target.value })}
                      className="h-12 rounded-xl bg-background border-input focus-visible:ring-2 focus-visible:ring-primary/20"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="description" className="text-sm font-semibold">
                    Description <span className="text-muted-foreground font-normal">(optional)</span>
                  </Label>
                  <Textarea
                    id="description"
                    placeholder="Additional details about the job..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    className="rounded-xl bg-background border-input focus-visible:ring-2 focus-visible:ring-primary/20 resize-none"
                  />
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Photos (Optional, Max 5)</Label>
                    <div className="flex flex-wrap gap-4">
                      {photos.map((photo, index) => (
                        <div key={index} className="relative">
                          <img
                            src={URL.createObjectURL(photo)}
                            alt={`Preview ${index + 1}`}
                            className="w-24 h-24 object-cover rounded-lg"
                          />
                          <button
                            type="button"
                            onClick={() => removePhoto(index)}
                            className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                      {photos.length < 5 && (
                        <label className="w-24 h-24 border-2 border-dashed border-border rounded-lg flex items-center justify-center cursor-pointer hover:border-primary transition-colors">
                          <Upload className="h-6 w-6 text-muted-foreground" />
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            className="hidden"
                            onChange={handlePhotoChange}
                          />
                        </label>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Upload photos of your lawn to help providers understand the job
                    </p>
                  </div>
                </div>

                {/* Referral credits selector */}
                {availableReferralCredits > 0 && (() => {
                  const subtotal = (currentMinOffer - discountAmount) + getJobTypeExtraCost(formData.title);
                  const maxByOrder = Math.floor(subtotal / 1000);
                  const maxApplicable = Math.min(3, availableReferralCredits, maxByOrder);
                  return (
                    <div className="rounded-lg border border-dashed border-emerald-300 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/20 p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-sm font-medium text-foreground">
                          🎁 Referral credits ({availableReferralCredits} available)
                        </span>
                        <span className="text-xs text-muted-foreground ml-auto">
                          Up to 3 per job
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mb-3">
                        Apply your earned credits to reduce this job's price.
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {Array.from({ length: maxApplicable + 1 }, (_, i) => i).map(n => (
                          <Button
                            key={n}
                            type="button"
                            size="sm"
                            variant={referralCreditsApplied === n ? 'default' : 'outline'}
                            onClick={() => setReferralCreditsApplied(n)}
                          >
                            {n === 0 ? 'None' : `${n}× J$1,000`}
                          </Button>
                        ))}
                      </div>
                      {referralCreditsApplied > 0 && (
                        <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-2 font-medium">
                          You'll save J${referralDiscountAmount.toLocaleString()}
                        </p>
                      )}
                    </div>
                  );
                })()}

                <div className="flex items-start space-x-3 p-4 rounded-xl border border-border/60 bg-muted/50">
                  <Checkbox
                    id="terms-agreement"
                    checked={agreedToTerms}
                    onCheckedChange={(checked) => setAgreedToTerms(checked === true)}
                  />
                  <label htmlFor="terms-agreement" className="text-sm leading-relaxed cursor-pointer">
                    I agree to the{' '}
                    <Link to="/terms" className="text-primary hover:underline font-medium">
                      Terms of Service
                    </Link>{' '}
                    and{' '}
                    <Link to="/refund-policy" className="text-primary hover:underline font-medium">
                      Refund Policy
                    </Link>
                  </label>
                </div>

                <Button type="submit" className="w-full h-12 rounded-xl font-bold shadow-lg shadow-primary/20 transition-all active:scale-[0.98]" disabled={loading || !agreedToTerms}>
                  <span>Continue to Payment</span>
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          </form>
          )}
        </div>
      </main>

      <Dialog open={showAutopayOffer} onOpenChange={(open) => { if (!open) { setShowAutopayOffer(false); navigate(pendingJobId ? `/payment/${pendingJobId}` : '/my-jobs'); } }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Repeat this every month?</DialogTitle>
            <DialogDescription>
              Turn on autopay and we'll book this same job for you every month — no forms to fill out again.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            {[
              { label: 'Job Type', value: formData.title },
              { label: 'Parish', value: formData.parish },
              { label: 'Location', value: autopayLocation },
              { label: 'Lawn Size', value: formData.lawn_size },
              ...(formData.preferred_time ? [{ label: 'Preferred Time', value: formData.preferred_time }] : []),
            ].filter(i => i.value).map((item, index) => (
              <div key={index} className="flex flex-col gap-1 rounded-lg border p-3">
                <span className="text-xs font-medium text-muted-foreground">{item.label}</span>
                <span className="text-sm">{item.value}</span>
              </div>
            ))}
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => { setShowAutopayOffer(false); navigate(pendingJobId ? `/payment/${pendingJobId}` : '/my-jobs'); }}>
              No thanks
            </Button>
            <Button onClick={() => setUpAutopayFromBooking()} disabled={autopaySaving}>
              {autopaySaving ? 'Setting up...' : 'Turn on autopay'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>


    </>
  );
}
