export type UserRole = "USER" | "ADMIN";

export type User = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  emailVerified?: boolean;
};

export type CourseListItem = {
  id: string;
  title: string;
  slug: string;
  summary: string;
  category: string;
  level: string;
  isPremium: boolean;
  price: number | null;
  delivery: "VIDEO" | "PRACTICAL" | "HYBRID";
  coverImage?: string | null;
  createdAt: string;
  isEnrolled?: boolean;
};

export type CourseModule = {
  id: string;
  title: string;
  content: string;
  order: number;
  videoId?: string | null;
  locked?: boolean;
};

export type CourseDetail = CourseListItem & {
  description: string;
  youtubeId?: string | null;
  practicalGuide?: string | null;
  modules: CourseModule[];
  locked?: boolean;
};

export type Enrollment = {
  id: string;
  courseId: string;
  userId: string;
  status: string;
  createdAt: string;
};

export type AuthResponse = {
  token: string;
  user: User;
};

export type RegisterResponse = {
  message: string;
  email: string;
};

export type AdminOverview = {
  stats: { users: number; courses: number; enrollments: number };
  latestEnrollments: {
    id: string;
    createdAt: string;
    course: { title: string; slug: string };
    user: { name: string | null; email: string };
  }[];
};
