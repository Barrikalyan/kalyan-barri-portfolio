import type { Certificate, Project, Skill } from "./types";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/$/, "");

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, options);
  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      typeof body === "object" &&
      body !== null &&
      "error" in body &&
      typeof body.error === "string"
        ? body.error
        : `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return body as T;
}

const jsonOptions = (method: "POST" | "PATCH", data: unknown): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(data),
});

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
