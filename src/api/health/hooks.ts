import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import AuthHTTP from '@/lib/http-client';
import { HealthFacilityInputs, ResearchInputs } from '@/validations/government-services';

export const useRegisterFacility = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: HealthFacilityInputs) => {
      const response = await AuthHTTP.post('/api/health/register-facility', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['health-facilities'] });
    },
  });
};

export const useRegisterResearch = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: ResearchInputs) => {
      const response = await AuthHTTP.post('/api/health/register-research', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['health-facilities'] });
    },
  });
};

export const useUpdateHealthStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: { status: string; officerName: string; comment: string } }) => {
      const response = await AuthHTTP.put(`/api/health/review/${id}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['health-facilities'] });
    },
  });
};

export const useIssueHealthLicence = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: { permitUrl: string } }) => {
      const response = await AuthHTTP.put(`/api/health/approve/${id}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['health-facilities'] });
    },
  });
};

export const useGetHealthFacilities = (page = 0, size = 10) => {
  return useQuery({
    queryKey: ['health-facilities', page, size],
    queryFn: async () => {
      const response = await AuthHTTP.get(`/api/health/facilities?page=${page}&size=${size}`);
      return response.data;
    },
  });
};

export const useGetHealthSummary = () => {
  return useQuery({
    queryKey: ['health-summary'],
    queryFn: async () => {
      const response = await AuthHTTP.get('/api/health/summary');
      return response.data;
    },
  });
};
