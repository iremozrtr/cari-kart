export enum CariTipi {
  Musteri = "Musteri",
  Tedarikci = "Tedarikci",
  HerIkisi = "HerIkisi",
}

export enum Durum {
  Aktif = "Aktif",
  Pasif = "Pasif",
}

export interface CariGrup {
  id: number;
  adi: string;
}

export interface Cari {
  id: number;
  unvan: string;
  vergiNo: string;
  cariTipi: CariTipi;
  durum: Durum;
  grupId: number | null;
  grupAdi: string;
  sehir: string;
}

export type CariForm = Omit<Cari, "id">;

export const CariTipiLabel: Record<CariTipi, string> = {
  [CariTipi.Musteri]: "Müşteri",
  [CariTipi.Tedarikci]: "Tedarikçi",
  [CariTipi.HerIkisi]: "Her İkisi",
};

export const DurumLabel: Record<Durum, string> = {
  [Durum.Aktif]: "Aktif",
  [Durum.Pasif]: "Pasif",
};

export interface Option<T extends string> {
  value: T;
  label: string;
}

const toOptions = <T extends string>(labels: Record<T, string>): Option<T>[] =>
  (Object.keys(labels) as T[]).map((value) => ({ value, label: labels[value] }));

export const CariTipiOptions = toOptions(CariTipiLabel);
export const DurumOptions = toOptions(DurumLabel);

export const emptyCari: CariForm = {
  unvan: "",
  vergiNo: "",
  cariTipi: CariTipi.Musteri,
  durum: Durum.Aktif,
  grupId: null,
  grupAdi: "",
  sehir: "",
};
