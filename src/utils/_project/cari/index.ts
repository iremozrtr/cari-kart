export const normalizeVergiNo = (value: string): string => {
  const rakamlar = value.replace(/\D/g, "");
  return rakamlar.slice(0, 11);
};

export const formatVergiNo = (value: string): string => {
  const d = normalizeVergiNo(value);
  let sonuc = "";

  for (let i = 0; i < d.length; i++) {
    if (i === 3 || i === 6 || (i === 9 && d.length === 11)) {
      sonuc = sonuc + " ";
    }
    sonuc = sonuc + d[i];
  }

  return sonuc;
};

const isValidVkn = (d: string): boolean => {
  let toplam = 0;

  for (let i = 0; i < 9; i++) {
    const t = (Number(d[i]) + 9 - i) % 10;
    let v = (t * 2 ** (9 - i)) % 9;

    if (t !== 0 && v === 0) {
      v = 9;
    }

    toplam = toplam + v;
  }

  const kontrolHanesi = (10 - (toplam % 10)) % 10;
  return kontrolHanesi === Number(d[9]);
};

const isValidTckn = (d: string): boolean => {
  if (d[0] === "0") {
    return false;
  }

  let tekToplam = 0;
  let ciftToplam = 0;

  for (let i = 0; i < 9; i++) {
    if (i % 2 === 0) {
      tekToplam = tekToplam + Number(d[i]);
    } else {
      ciftToplam = ciftToplam + Number(d[i]);
    }
  }

  let hane10 = (tekToplam * 7 - ciftToplam) % 10;

  if (hane10 < 0) {
    hane10 = hane10 + 10;
  }

  const hane11 = (tekToplam + ciftToplam + hane10) % 10;

  return Number(d[9]) === hane10 && Number(d[10]) === hane11;
};

export const isValidVergiNo = (value: string): boolean => {
  const d = value.replace(/\D/g, "");

  if (d.length === 10) {
    return isValidVkn(d);
  }

  if (d.length === 11) {
    return isValidTckn(d);
  }

  return false;
};