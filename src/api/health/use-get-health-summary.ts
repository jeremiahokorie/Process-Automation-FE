import { useQuery } from '@tanstack/react-query';
import AuthHTTP from '@/lib/http-client';

export const useGetHealthSummary = () => {
  return useQuery({
    queryKey: ['health-summary'],
    queryFn: async () => {
      const response = await AuthHTTP.get('/api/health/summary');
      return response.data;
    },
  });
};

export const useGetHealthRecords = (params: any, enabled = true) => {
  return useQuery({
    enabled,
    queryKey: ['health-records', params],
    queryFn: async () => {
      const response = await AuthHTTP.get('/api/health/facilities', { params });
      return response.data;
    },
  });
};
