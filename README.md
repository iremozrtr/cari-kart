# Cari Kart Yönetim Modülü

Datasoft Frontend Staj Programı – Liste → Kart → Modal mimarisi.
Stack: Vite + React + TypeScript, Formik + Yup, SCSS (raw flex), React Router, json-server (mock API).

## Çalıştırma
```bash
npm install
npm run dev        # API (3001) + web (5173) birlikte
npm run typecheck  # tsc uyarısız olmalı
```
Hata senaryolarını denemek için `npm run web` ile sadece ön yüzü açıp API'yi kapalı bırakabilirsin.

## Yapı
- `types/cari.types.ts` – interface, enum, enum↔label eşlemeleri, dropdown option'ları (tek kaynak)
- `utils/_project/cari/index.ts` – vergiNo normalize / format / validate (VKN + TCKN algoritması)
- `features/cari/list|card|modal` – Liste, Kart (create + edit), Grup seçim modalı
- `components/Notification.tsx` – bildirim sistemi (linkli bildirim dahil)

## Konvansiyonlar
- Çoklu alan güncellemesi tek `setValues({...values, ...})` ile (`GenelBilgiler.tsx → handleGrupSelect`)
- `CariCard` `isInModal` prop'u ile hem sayfada hem modalda aynı formu kullanır (Liste → “Hızlı ekle”)
- Silme → “Kayıt silindi” bildirimi + Liste

## Ele alınan hata senaryoları
1. Boş liste / filtre sonucu boş (aksiyonlu boş durum)
2. API erişilemiyor: liste, kart ve grup modalında “Tekrar dene”; kaydet/sil hatasında hata bildirimi
3. Yup validasyon hataları (ünvan, geçersiz vergi no)
4. Linkli bildirim: grup listesi boşken “Grup eklemek için tıklayınız”
5. Olmayan kayıt (`/cariler/999`) → “Kayıt bulunamadı”
