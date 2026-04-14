const BASE = "/api";

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${url}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export const api = {
  pets: {
    list: () => request<any[]>("/pets"),
    create: (data: any) => request<any>("/pets", { method: "POST", body: JSON.stringify(data) }),
    update: (data: any) => request<any>("/pets", { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: string) => request<any>(`/pets?id=${id}`, { method: "DELETE" }),
  },
  feeding: {
    list: (petId?: string) => request<any[]>(petId ? `/feeding?petId=${petId}` : "/feeding"),
    create: (data: any) => request<any>("/feeding", { method: "POST", body: JSON.stringify(data) }),
    delete: (id: string) => request<any>(`/feeding?id=${id}`, { method: "DELETE" }),
  },
  medications: {
    list: (petId?: string) => request<any[]>(petId ? `/medications?petId=${petId}` : "/medications"),
    create: (data: any) => request<any>("/medications", { method: "POST", body: JSON.stringify(data) }),    toggleActive: (id: string, active: boolean) =>
      request<any>("/medications", { method: "PUT", body: JSON.stringify({ id, active }) }),
    delete: (id: string) => request<any>(`/medications?id=${id}`, { method: "DELETE" }),
  },
  vetVisits: {
    list: (petId?: string) => request<any[]>(petId ? `/vet-visits?petId=${petId}` : "/vet-visits"),
    create: (data: any) => request<any>("/vet-visits", { method: "POST", body: JSON.stringify(data) }),
    delete: (id: string) => request<any>(`/vet-visits?id=${id}`, { method: "DELETE" }),
  },
  weight: {
    list: (petId?: string) => request<any[]>(petId ? `/weight?petId=${petId}` : "/weight"),
    create: (data: any) => request<any>("/weight", { method: "POST", body: JSON.stringify(data) }),
    delete: (id: string) => request<any>(`/weight?id=${id}`, { method: "DELETE" }),
  },
  careRoutines: {
    list: (petId?: string, date?: string) => {
      const params = new URLSearchParams();
      if (petId) params.set("petId", petId);
      if (date) params.set("date", date);
      return request<any[]>(`/care-routines?${params.toString()}`);
    },
    create: (data: any) => request<any>("/care-routines", { method: "POST", body: JSON.stringify(data) }),
    delete: (id: string) => request<any>(`/care-routines?id=${id}`, { method: "DELETE" }),
  },
  household: {
    list: () => request<any[]>("/household"),
    create: (data: any) => request<any>("/household", { method: "POST", body: JSON.stringify(data) }),
    update: (data: any) => request<any>("/household", { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: string) => request<any>(`/household?id=${id}`, { method: "DELETE" }),
  },
  settings: {
    get: () => request<Record<string, string>>("/settings"),
    set: (key: string, value: string) => request<any>("/settings", { method: "PUT", body: JSON.stringify({ key, value }) }),
  },
  petPhotos: {
    list: (petId: string) => request<any[]>(`/pet-photos?petId=${petId}`),
    create: (data: any) => request<any>("/pet-photos", { method: "POST", body: JSON.stringify(data) }),
    delete: (id: string) => request<any>(`/pet-photos?id=${id}`, { method: "DELETE" }),
  },
};