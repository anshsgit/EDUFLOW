
export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'instructor';
  points: number;
  photo?: string;
  bio?: string;
  expertise?: string[];
  enrolledCourses?: (string | { _id: string })[]; // Updated to handle both ID strings and full objects
}

export interface Lesson {
  _id: string;
  title: string;
  videoUrl: string;
  description?: string;
  duration?: number;
  isFreePreview: boolean;
}

export interface Section {
  _id: string;
  title: string;
  lessons: Lesson[];
  quiz: any[]; 
}

export interface Course {
  _id: string;
  title: string;
  description: string;
  category: string;
  coverImage: string;
  price: number;
  instructor: User | string;
  sections: Section[];
  totalDuration?: number;
  createdAt: string;
}

export interface InstructorStats {
  totalCourses: number;
  totalStudents: number;
  instructor: Partial<User>;
}
