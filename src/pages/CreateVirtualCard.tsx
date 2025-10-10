import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CreditCard, Loader2, Smartphone, CheckCircle2, Upload, FileCheck, Camera } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Header from '@/components/Header';
import { z } from 'zod';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Camera as CapCamera, CameraResultType, CameraSource } from '@capacitor/camera';

const cardSchema = z.object({
  phoneNumber: z.string().min(10, { message: "Phone number must be at least 10 digits" }),
  provider: z.enum(['MTN', 'Airtel', 'Zamtel'], { message: "Please select a provider" }),
  initialBalance: z.number().min(0, { message: "Balance must be positive" }),
});

const SERVICE_CHARGE = 10.00;

const CreateVirtualCard = () => {
  const [step, setStep] = useState<'verification' | 'form' | 'payment' | 'creating'>('verification');
  const [idDocumentType, setIdDocumentType] = useState<string>('');
  const [idDocument, setIdDocument] = useState<File | null>(null);
  const [isVerified, setIsVerified] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [provider, setProvider] = useState<string>('');
  const [initialBalance, setInitialBalance] = useState('');
  const [loading, setLoading] = useState(false);
  const [transactionId, setTransactionId] = useState<string>('');
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

    // Check if user already has a card
    const checkExistingCard = async () => {
      const { data, error } = await supabase
        .from('virtual_cards')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (data) {
        toast({
          title: "Card Already Exists",
          description: "You already have a virtual card. Redirecting to dashboard...",
        });
        setTimeout(() => navigate('/dashboard'), 2000);
      }
    };

    checkExistingCard();
  }, [user, navigate, toast]);

  useEffect(() => {
    // Load user profile data
    const loadProfile = async () => {
      if (!user) return;
      
      const { data, error } = await supabase
        .from('profiles')
        .select('phone_number, preferred_provider, id_document_type, id_document_url')
        .eq('id', user.id)
        .maybeSingle();

      if (data) {
        if (data.phone_number) setPhoneNumber(data.phone_number);
        if (data.preferred_provider) setProvider(data.preferred_provider);
        
        // Check if user already has ID verification
        if (data.id_document_type && data.id_document_url) {
          setIsVerified(true);
          setStep('form');
        }
      }
    };

    loadProfile();
  }, [user]);

  const generateCardDetails = () => {
    const cardNumber = Array.from({ length: 16 }, () => Math.floor(Math.random() * 10)).join('');
    const cvv = Array.from({ length: 3 }, () => Math.floor(Math.random() * 10)).join('');
    const idNumber = Array.from({ length: 10 }, () => Math.floor(Math.random() * 10)).join('');
    const expiryDate = new Date();
    expiryDate.setMonth(expiryDate.getMonth() + 3);
    
    return {
      cardNumber: cardNumber.match(/.{1,4}/g)?.join(' ') || cardNumber,
      cvv,
      idNumber,
      expiryDate: expiryDate.toISOString().split('T')[0],
    };
  };

  const handleCameraCapture = async () => {
    try {
      const image = await CapCamera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.Uri,
        source: CameraSource.Camera
      });

      // Convert image URI to blob
      const response = await fetch(image.webPath!);
      const blob = await response.blob();
      
      // Create File object from blob
      const file = new File([blob], `id-document-${Date.now()}.jpg`, { type: 'image/jpeg' });
      setIdDocument(file);

      toast({
        title: "Photo Captured",
        description: "Document photo captured successfully",
      });
    } catch (error: any) {
      if (error.message !== 'User cancelled photos app') {
        toast({
          title: "Camera Error",
          description: error.message || "Failed to capture photo",
          variant: "destructive",
        });
      }
    }
  };

  const handleIdVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!idDocumentType || !idDocument) {
      toast({
        title: "Incomplete Information",
        description: "Please select a document type and upload your ID document",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      // Upload document to storage
      const fileExt = idDocument.name.split('.').pop();
      const fileName = `${user?.id}/${Date.now()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('id-documents')
        .upload(fileName, idDocument);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('id-documents')
        .getPublicUrl(fileName);

      // Update profile with verification info
      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          id_document_type: idDocumentType,
          id_document_url: urlData.publicUrl,
          verification_status: 'pending'
        })
        .eq('id', user?.id);

      if (updateError) throw updateError;

      toast({
        title: "Document Uploaded Successfully",
        description: "Your identity document has been submitted for verification. You can now proceed to create your card.",
      });

      setIsVerified(true);
      setStep('form');
    } catch (error: any) {
      toast({
        title: "Upload Failed",
        description: error.message || "Failed to upload document",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const initiatePayment = async () => {
    try {
      cardSchema.parse({
        phoneNumber,
        provider,
        initialBalance: parseFloat(initialBalance) || 0,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast({
          title: "Validation Error",
          description: error.errors[0].message,
          variant: "destructive",
        });
        return;
      }
    }

    setLoading(true);
    setStep('payment');

    try {
      const { data, error } = await supabase.functions.invoke('initiate-payment', {
        body: {
          phoneNumber,
          provider,
          amount: SERVICE_CHARGE
        }
      });

      if (error) throw error;

      if (data.success) {
        setTransactionId(data.transactionId);
        toast({
          title: "Payment Request Sent",
          description: data.message,
        });

        // Start checking payment status
        checkPaymentStatus(data.transactionId);
      } else {
        throw new Error(data.error || 'Payment initiation failed');
      }
    } catch (error: any) {
      toast({
        title: "Payment Error",
        description: error.message || "Failed to initiate payment",
        variant: "destructive",
      });
      setStep('form');
    } finally {
      setLoading(false);
    }
  };

  const checkPaymentStatus = async (txnId: string) => {
    let attempts = 0;
    const maxAttempts = 12; // 1 minute total (5 seconds * 12)

    const checkStatus = async () => {
      attempts++;

      try {
        const { data, error } = await supabase.functions.invoke('verify-payment', {
          body: { transactionId: txnId }
        });

        if (error) throw error;

        if (data.success && data.payment.status === 'completed') {
          toast({
            title: "Payment Successful!",
            description: `K${data.payment.amount} service charge paid.`,
          });
          
          // Proceed to create card
          await createVirtualCard();
        } else if (attempts < maxAttempts) {
          // Check again in 5 seconds
          setTimeout(checkStatus, 5000);
        } else {
          throw new Error('Payment verification timeout');
        }
      } catch (error: any) {
        toast({
          title: "Payment Verification Failed",
          description: error.message || "Could not verify payment. Please try again.",
          variant: "destructive",
        });
        setStep('form');
      }
    };

    checkStatus();
  };

  const createVirtualCard = async () => {
    setStep('creating');
    setLoading(true);

    try {
      // Update profile with phone and provider
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          phone_number: phoneNumber,
          preferred_provider: provider as 'MTN' | 'Airtel' | 'Zamtel',
        })
        .eq('id', user?.id);

      if (profileError) throw profileError;

      // Generate card details
      const cardDetails = generateCardDetails();

      // Create virtual card
      const { error: cardError } = await supabase
        .from('virtual_cards')
        .insert({
          user_id: user?.id,
          card_number: cardDetails.cardNumber.replace(/\s/g, ''),
          cvv: cardDetails.cvv,
          id_number: cardDetails.idNumber,
          expiry_date: cardDetails.expiryDate,
          balance: parseFloat(initialBalance) || 0,
          status: 'active',
        });

      if (cardError) throw cardError;

      toast({
        title: "Success!",
        description: "Your virtual card has been created successfully.",
      });

      navigate('/dashboard');
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create virtual card",
        variant: "destructive",
      });
      setStep('form');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await initiatePayment();
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader className="space-y-4">
              <div className="flex justify-center">
                <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                  {step === 'verification' ? (
                    <FileCheck className="w-8 h-8 text-primary-foreground" />
                  ) : (
                    <CreditCard className="w-8 h-8 text-primary-foreground" />
                  )}
                </div>
              </div>
              <div className="text-center">
                <CardTitle className="text-3xl">
                  {step === 'verification' ? 'Identity Verification' : 'Create Virtual Card'}
                </CardTitle>
                <CardDescription className="text-lg mt-2">
                  {step === 'verification' 
                    ? 'Upload a valid government-issued ID document to continue'
                    : 'Link your mobile money account to create your virtual card'
                  }
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              {step === 'payment' && (
                <Alert className="mb-6 border-primary bg-primary/5">
                  <Smartphone className="h-4 w-4" />
                  <AlertDescription>
                    <div className="space-y-2">
                      <p className="font-semibold">Waiting for payment confirmation...</p>
                      <p className="text-sm">Please check your {provider} mobile money phone for the payment prompt.</p>
                      <p className="text-sm text-muted-foreground">Transaction ID: {transactionId}</p>
                    </div>
                  </AlertDescription>
                </Alert>
              )}

              {step === 'creating' && (
                <Alert className="mb-6 border-accent bg-accent/5">
                  <CheckCircle2 className="h-4 w-4" />
                  <AlertDescription>
                    <p className="font-semibold">Payment confirmed! Creating your virtual card...</p>
                  </AlertDescription>
                </Alert>
              )}

              {step === 'verification' && (
                <form onSubmit={handleIdVerification} className="space-y-6">
                  <Alert className="border-primary bg-primary/5">
                    <FileCheck className="h-4 w-4" />
                    <AlertDescription>
                      <p className="font-semibold mb-2">Required: Government-Issued ID</p>
                      <p className="text-sm">Please upload one of the following:</p>
                      <ul className="text-sm list-disc list-inside mt-2 space-y-1">
                        <li>National Registration Card</li>
                        <li>Passport</li>
                        <li>Driver's License</li>
                      </ul>
                    </AlertDescription>
                  </Alert>

                  <div className="space-y-2">
                    <Label htmlFor="documentType">Document Type</Label>
                    <Select value={idDocumentType} onValueChange={setIdDocumentType} disabled={loading}>
                      <SelectTrigger id="documentType">
                        <SelectValue placeholder="Select document type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="passport">Passport</SelectItem>
                        <SelectItem value="drivers_license">Driver's License</SelectItem>
                        <SelectItem value="national_id">National Registration Card</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="idDocument">Upload Document</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        id="idDocument"
                        type="file"
                        accept="image/*,.pdf"
                        onChange={(e) => setIdDocument(e.target.files?.[0] || null)}
                        disabled={loading}
                        className="cursor-pointer flex-1"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={handleCameraCapture}
                        disabled={loading}
                        title="Take photo"
                      >
                        <Camera className="w-4 h-4" />
                      </Button>
                    </div>
                    {idDocument && (
                      <p className="text-sm text-muted-foreground flex items-center gap-2">
                        <FileCheck className="w-4 h-4 text-accent" />
                        {idDocument.name}
                      </p>
                    )}
                    <p className="text-sm text-muted-foreground">
                      Accepted formats: JPG, PNG, PDF (Max 5MB)
                    </p>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full" 
                    variant="hero"
                    disabled={loading || !idDocumentType || !idDocument}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Uploading Document...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 mr-2" />
                        Upload & Continue
                      </>
                    )}
                  </Button>
                </form>
              )}

              {step === 'form' && (
                <form onSubmit={handleSubmit} className="space-y-6">
                  {isVerified && (
                    <Alert className="border-accent bg-accent/5">
                      <CheckCircle2 className="h-4 w-4" />
                      <AlertDescription>
                        <p className="font-semibold">Identity Verified</p>
                        <p className="text-sm">Your ID document has been submitted successfully.</p>
                      </AlertDescription>
                    </Alert>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="phoneNumber">Mobile Money Number</Label>
                    <Input
                      id="phoneNumber"
                      type="tel"
                      placeholder="Enter your mobile money number"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      required
                      disabled={loading}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="provider">Mobile Money Provider</Label>
                    <Select value={provider} onValueChange={setProvider} disabled={loading}>
                      <SelectTrigger id="provider">
                        <SelectValue placeholder="Select your provider" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="MTN">MTN</SelectItem>
                        <SelectItem value="Airtel">Airtel</SelectItem>
                        <SelectItem value="Zamtel">Zamtel</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="initialBalance">Initial Balance (Optional)</Label>
                    <Input
                      id="initialBalance"
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      value={initialBalance}
                      onChange={(e) => setInitialBalance(e.target.value)}
                      disabled={loading}
                    />
                    <p className="text-sm text-muted-foreground">
                      You can top up your card later from your mobile money account
                    </p>
                  </div>

                  <div className="border-t pt-4">
                    <div className="flex justify-between items-center mb-4">
                      <span className="font-semibold">Service Charge:</span>
                      <span className="text-lg font-bold text-primary">K{SERVICE_CHARGE.toFixed(2)}</span>
                    </div>
                    <p className="text-sm text-muted-foreground mb-4">
                      A one-time service charge will be deducted from your mobile money account to create your virtual card.
                    </p>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full" 
                    variant="hero"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Smartphone className="w-4 h-4 mr-2" />
                        Pay K{SERVICE_CHARGE.toFixed(2)} & Create Card
                      </>
                    )}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default CreateVirtualCard;
