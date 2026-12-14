import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import AuthHTTP from '@/lib/http-client';
import { SchoolInputs, LessonCentreInputs } from '@/validations/government-services';

export const useRegisterSchool = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: SchoolInputs) => {
      const response = await AuthHTTP.post('/api/education/register-school', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['education-schools'] });
    },
  });
};

export const useRegisterLessonCentre = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: LessonCentreInputs) => {
      const response = await AuthHTTP.post('/api/education/register-lesson-centre', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['education-schools'] });
    },
  });
};

export const useGetEducationSchools = (page = 0, size = 10, status = 'PENDING') => {
  return useQuery({
    queryKey: ['education-schools', page, size, status],
    queryFn: async () => {
      const response = await AuthHTTP.get(`/api/education/schools?page=${page}&size=${size}&status=${status}`);
      return response.data;
    },
  });
};

export const useGetEducationSummary = () => {
  return useQuery({
    queryKey: ['education-summary'],
    queryFn: async () => {
      const response = await AuthHTTP.get('/api/education/summary');
      return response.data;
    },
  });
};
