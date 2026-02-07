
import { atom } from 'recoil';
import { User, Course } from '../types';

export const userState = atom<User | null>({
  key: 'userState',
  default: null,
});

export const authLoadingState = atom<boolean>({
  key: 'authLoadingState',
  default: true,
});

export const coursesListState = atom<Course[]>({
  key: 'coursesListState',
  default: [],
});
