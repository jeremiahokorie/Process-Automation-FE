import { useQuery } from '@tanstack/react-query';
import AuthHTTP from '@/lib/http-client';

export const useGetEducationSummary = () => {
  return useQuery({
    queryKey: ['education-summary'],
    queryFn: async () => {
      const response = await AuthHTTP.get('/api/education/summary');
      return response.data;
    },
  });
};

export const useGetEducationRecords = (params: any, enabled = true) => {
  return useQuery({
    enabled,
    queryKey: ['education-records', params],
    queryFn: async () => {
      const response = await AuthHTTP.get('/api/education/schools', { params });
      return response.data;
    },
  });
};
