import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/forms';
import { Loader2 } from 'lucide-react';

const StatusSchema = z.object({
  status: z.enum(['PENDING', 'IN_REVIEW', 'INSPECTION', 'REVIEW', 'APPROVED', 'LICENCE_ISSUED'], {
    required_error: 'Status is required',
  }),
  officerName: z.string().min(1, 'Officer name is required'),
  comment: z.string().min(1, 'Comment is required'),
});

type StatusInputs = z.infer<typeof StatusSchema>;

interface UpdateStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
  applicationId: string | null;
  applicationName: string;
  onSuccess: () => void;
  mutate: (data: { id: string; data: StatusInputs }) => Promise<any>;
  isLoading: boolean;
}

const UpdateStatusModal = ({
  isOpen,
  onClose,
  applicationId,
  applicationName,
  onSuccess,
  mutate,
  isLoading
}: UpdateStatusModalProps) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<StatusInputs>({
    resolver: zodResolver(StatusSchema),
  });

  React.useEffect(() => {
    if (!isOpen) reset();
  }, [isOpen, reset]);

  const onSubmit = async (data: StatusInputs) => {
    if (!applicationId) return;
    try {
      await mutate({ id: applicationId, data });
      toast.success('Application status updated successfully!');
      onSuccess();
      onClose();
    } catch (error) {
      toast.error('Failed to update status.');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Update Application Status</CardTitle>
          <p className="text-sm text-slate-500">Updating: {applicationName}</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Status</label>
              <select
                {...register('status')}
                className="w-full p-2 rounded-md border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="PENDING">Pending</option>
                <option value="IN_REVIEW">Document Review</option>
                <option value="INSPECTION">Inspection</option>
                <option value="REVIEW">Review</option>
                <option value="APPROVED">Approved</option>
                <option value="LICENCE_ISSUED">Licence Issued</option>
              </select>
              {errors.status && <p className="text-xs text-red-500">{errors.status.message}</p>}
            </div>
            <TextField
              label="Officer Name"
              {...register('officerName')}
              error={errors.officerName?.message}
            />
            <TextField
              label="Comment"
              {...register('comment')}
              error={errors.comment?.message}
            />
            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={onClose}>Cancel</Button>
              <Button type="submit" disabled={isLoading} className="gap-2">
                {isLoading && <Loader2 className="animate-spin" size={16} />}
                Update Status
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default UpdateStatusModal;
