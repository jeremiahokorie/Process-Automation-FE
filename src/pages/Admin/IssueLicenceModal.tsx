import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/forms';
import { Loader2 } from 'lucide-react';

const PermitSchema = z.object({
  permitUrl: z.string().url('Invalid URL').min(1, 'Permit URL is required'),
});

type PermitInputs = z.infer<typeof PermitSchema>;

interface IssueLicenceModalProps {
  isOpen: boolean;
  onClose: () => void;
  applicationId: string | null;
  applicationName: string;
  onSuccess: () => void;
  mutate: (data: { id: string; data: PermitInputs }) => Promise<any>;
  isLoading: boolean;
}

const IssueLicenceModal = ({
  isOpen,
  onClose,
  applicationId,
  applicationName,
  onSuccess,
  mutate,
  isLoading
}: IssueLicenceModalProps) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PermitInputs>({
    resolver: zodResolver(PermitSchema),
  });

  React.useEffect(() => {
    if (!isOpen) reset();
  }, [isOpen, reset]);

  const onSubmit = async (data: PermitInputs) => {
    if (!applicationId) return;
    try {
      await mutate({ id: applicationId, data });
      toast.success('Licence issued successfully!');
      onSuccess();
      onClose();
    } catch (error) {
      toast.error('Failed to issue licence.');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Issue Licence</CardTitle>
          <p className="text-sm text-slate-500">Final Approval for: {applicationName}</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <TextField
              label="Permit URL (PDF Link)"
              type="url"
              {...register('permitUrl')}
              error={errors.permitUrl?.message}
            />
            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={onClose}>Cancel</Button>
              <Button type="submit" disabled={isLoading} className="gap-2">
                {isLoading && <Loader2 className="animate-spin" size={16} />}
                Issue Licence
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default IssueLicenceModal;
