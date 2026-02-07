
import axios, { AxiosError } from 'axios';

const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
const API_BASE_URL = isLocalhost
  ? 'http://localhost:5000'
  : window.location.origin;

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 15000,
});

// Response interceptor to log path issues
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 404) {
      console.error(`API 404: ${error.config?.method?.toUpperCase()} ${error.config?.url}`);
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  signup: (data: any) => api.post('/auth/signup', data),
  login: (data: any) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/getMe').catch(err => {
    if (err.response?.status === 404) return api.get('/auth/me');
    throw err;
  }),
  logout: () => api.delete('/auth/logout'),
};

export const instructorApi = {
  getStats: () => api.get('/instructor/stats').catch(err => {
    if (err.response?.status === 404) return api.get('/course/instructor-stats');
    throw err;
  }),
  getCourses: () => api.get('/instructor/courses').catch(err => {
    if (err.response?.status === 404) return api.get('/course/my-courses');
    throw err;
  }),
  createCourse: (formData: FormData) => api.post('/instructor/create', formData).catch(err => {
    if (err.response?.status === 404) {
      return api.post('/course/create', formData);
    }
    throw err;
  }),
  createSection: (courseId: string, data: { title: string }) =>
    api.post(`/instructor/sections/${courseId}`, data).catch(err => {
      if (err.response?.status === 404) return api.post(`/course/add-section/${courseId}`, data);
      throw err;
    }),
  createLesson: (sectionId: string, formData: FormData) =>
    api.post(`/instructor/lessons/${sectionId}`, formData).catch(err => {
      if (err.response?.status === 404) {
        return api.post(`/course/add-lesson/${sectionId}`, formData);
      }
      throw err;
    }),
};

export const userApi = {
  getAllCourses: () => api.get('/account/get').catch(err => {
    if (err.response?.status === 404) return api.get('/courses');
    if (err.response?.status === 404) return api.get('/course/all');
    throw err;
  }),
  getCourse: (id: string) => api.get(`/account/get/${id}`).catch(err => {
    if (err.response?.status === 404) return api.get(`/courses/${id}`);
    if (err.response?.status === 404) return api.get(`/course/${id}`);
    if (err.response?.status === 404) return api.get(`/instructor/course/${id}`);
    throw err;
  }),
  purchaseCourse: (id: string) => api.put(`/account/purchase/${id}`).catch(err => {
    if (err.response?.status === 404) return api.put(`/courses/enroll/${id}`);
    if (err.response?.status === 404) return api.put(`/course/purchase/${id}`);
    throw err;
  }),
  getEnrolledCourses: () => api.get('/account/getEnrolledCourses').catch(err => {
    if (err.response?.status === 404) return api.get('/account/enrolled');
    if (err.response?.status === 404) return api.get('/courses/enrolled');
    throw err;
  }),
  updateProfile: (data: any) => api.put('/account/update', data),
};

export default api;
