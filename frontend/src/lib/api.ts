import type {
  AdminOverview,
  AuthResponse,
  CourseDetail,
  CourseListItem,
  RegisterResponse,
  User,
} from "../types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";

type RequestOptions = RequestInit & { token?: string };

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { token, headers, ...rest } = options;
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(headers || {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...rest,
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : {};

  if (!response.ok) {
    const message = data?.message || `Request failed (${response.status})`;
    throw new Error(message);
  }

  return data as T;
}

export function fetchCourses(params?: { q?: string; type?: string; level?: string; category?: string; token?: string }) {
  const search = new URLSearchParams();
  if (params?.q) search.append("q", params.q);
  if (params?.type) search.append("type", params.type);
  if (params?.level) search.append("level", params.level);
  if (params?.category) search.append("category", params.category);
  const query = search.toString();
  return request<{ courses: CourseListItem[] }>(`/api/courses${query ? `?${query}` : ""}`, {
    token: params?.token,
  });
}

export function fetchCourse(slug: string, token?: string) {
  return request<{ course: CourseDetail }>(`/api/courses/${slug}`, { token });
}

export function enrollCourse(slug: string, token: string) {
  return request<{ enrollment: unknown }>(`/api/courses/${slug}/enroll`, {
    method: "POST",
    token,
  });
}

export function login(payload: { email: string; password: string }) {
  return request<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function register(payload: { name: string; email: string; password: string }) {
  return request<RegisterResponse>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function verifyEmail(token: string) {
  return request<AuthResponse>("/api/auth/verify", {
    method: "POST",
    body: JSON.stringify({ token }),
  });
}

export function fetchMe(token: string) {
  return request<{ user: User }>("/api/auth/me", { token });
}

export function fetchAdminOverview(token: string) {
  return request<AdminOverview>("/api/admin/overview", { token });
}

export function fetchAdminUsers(token: string) {
  return request<{ users: User[] }>("/api/admin/users", { token });
}

export function updateUserRole(id: string, role: "USER" | "ADMIN", token: string) {
  return request<{ user: User }>(`/api/admin/users/${id}`, {
    method: "PUT",
    body: JSON.stringify({ role }),
    token,
  });
}

export function saveCourse(
  payload: {
    id?: string;
    title: string;
    slug: string;
    summary: string;
    description: string;
    category: string;
    level: string;
    isPremium: boolean;
    price?: number | null;
    delivery: "VIDEO" | "PRACTICAL" | "HYBRID";
    youtubeId?: string;
    practicalGuide?: string;
    coverImage?: string;
    modules: { title: string; content: string; order: number; videoId?: string }[];
  },
  token: string,
) {
  const body = JSON.stringify(payload);
  if (payload.id) {
    return request(`/api/admin/courses/${payload.id}`, { method: "PUT", body, token });
  }
  return request(`/api/admin/courses`, { method: "POST", body, token });
}

export function deleteCourse(id: string, token: string) {
  return request(`/api/admin/courses/${id}`, { method: "DELETE", token });
}

export function deleteUser(id: string, token: string) {
  return request(`/api/admin/users/${id}`, { method: "DELETE", token });
}
