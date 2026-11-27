import type { Cari, CariForm, CariGrup } from "../types/cari.types";

const BASE = "/api";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(BASE + path, {
      headers: { "Content-Type": "application/json" },
      ...init,
    });
  } catch {
    throw new Error("Sunucuya ulaşılamadı. API'nin (npm run api) çalıştığını kontrol et.");
  }
  if (res.status === 404) throw new Error("Kayıt bulunamadı.");
  if (!res.ok) throw new Error(`İstek başarısız oldu (${res.status}).`);
  return res.status === 204 ? (undefined as T) : res.json();
}

export const cariApi = {
  list: () => request<Cari[]>("/cariler?_sort=id&_order=desc"),
  get: (id: number) => request<Cari>(`/cariler/${id}`),
  create: (data: CariForm) => request<Cari>("/cariler", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: CariForm) =>
    request<Cari>(`/cariler/${id}`, { method: "PUT", body: JSON.stringify({ id, ...data }) }),
  remove: (id: number) => request<void>(`/cariler/${id}`, { method: "DELETE" }),
};

export const grupApi = {
  list: () => request<CariGrup[]>("/gruplar"),
  create: (adi: string) => request<CariGrup>("/gruplar", { method: "POST", body: JSON.stringify({ adi }) }),
};
