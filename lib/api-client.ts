import type { Certificate, Project, Skill } from "./types";

const API_BASE_URL = "/api";

class ApiRequestError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: "same-origin",
    ...options,
  });
  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      typeof body === "object" &&
      body !== null &&
      "error" in body &&
      typeof body.error === "string"
        ? body.error
        : `Request failed with status ${response.status}`;
    throw new ApiRequestError(message, response.status);
  }

  return body as T;
}

const jsonOptions = (method: "POST" | "PATCH", data: unknown): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(data),
});

export const authAPI = {
  getSession() {
    return request<{ authenticated: boolean }>("/auth/session");
  },

  async login(email: string, password: string) {
    try {
      await request<{ authenticated: boolean }>(
        "/auth/login",
        jsonOptions("POST", { email, password }),
      );
      return true;
    } catch (error) {
      if (error instanceof ApiRequestError && error.status === 401) return false;
      throw error;
    }
  },

  logout() {
    return request<{ authenticated: boolean }>("/auth/logout", {
      method: "POST",
    });
  },
};

// ==================== PROJECTS ====================

export const projectsAPI = {
  getAll() {
    return request<Project[]>("/projects");
  },

  create(data: Omit<Project, "_id">) {
    return request<Project>("/projects", jsonOptions("POST", data));
  },

  update(id: string, data: Partial<Omit<Project, "_id">>) {
    return request<Project>(
      `/projects/${encodeURIComponent(id)}`,
      jsonOptions("PATCH", data),
    );
  },

  delete(id: string) {
    return request<{ message: string }>(`/projects/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  },
};

// ==================== SKILLS ====================

export const skillsAPI = {
  getAll() {
    return request<Skill[]>("/skills");
  },

  create(data: Omit<Skill, "_id">) {
    return request<Skill>("/skills", jsonOptions("POST", data));
  },

  update(id: string, data: Partial<Omit<Skill, "_id">>) {
    return request<Skill>(
      `/skills/${encodeURIComponent(id)}`,
      jsonOptions("PATCH", data),
    );
  },

  delete(id: string) {
    return request<{ message: string }>(`/skills/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  },
};

// ==================== CERTIFICATES ====================

export const certificatesAPI = {
  getAll() {
    return request<Certificate[]>("/certificates");
  },

  create(data: Omit<Certificate, "_id">) {
    return request<Certificate>("/certificates", jsonOptions("POST", data));
  },

  update(id: string, data: Partial<Omit<Certificate, "_id">>) {
    return request<Certificate>(
      `/certificates/${encodeURIComponent(id)}`,
      jsonOptions("PATCH", data),
    );
  },

  delete(id: string) {
    return request<{ message: string }>(`/certificates/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  },
};
