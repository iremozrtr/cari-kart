import { useFormikContext } from "formik";
import { useState } from "react";
import {
  CariTipiOptions,
  DurumOptions,
  type CariForm,
  type CariGrup,
} from "../../../types/cari.types";
import { formatVergiNo, normalizeVergiNo } from "../../../utils/_project/cari";
import CariGrupModal from "../modal/CariGrupModal";

export default function GenelBilgiler() {
  const { values, errors, touched, handleChange, handleBlur, setFieldValue, setValues } =
    useFormikContext<CariForm>();
  const [grupModalOpen, setGrupModalOpen] = useState(false);

  const err = (name: keyof CariForm) => (touched[name] && errors[name] ? String(errors[name]) : null);

  const handleGrupSelect = (grup: CariGrup) => {
    setValues({ ...values, grupId: grup.id, grupAdi: grup.adi });
  };

  return (
    <section className="form-section">
      <h2>Genel bilgiler</h2>
      <div className="form-grid">
        <div className="field field--wide">
          <label htmlFor="unvan">Ünvan</label>
          <input id="unvan" name="unvan" value={values.unvan} onChange={handleChange} onBlur={handleBlur} />
          {err("unvan") && <span className="field__error">{err("unvan")}</span>}
        </div>

        <div className="field">
          <label htmlFor="vergiNo">Vergi No / T.C. Kimlik No</label>
          <input
            id="vergiNo"
            name="vergiNo"
            inputMode="numeric"
            value={formatVergiNo(values.vergiNo)}
            onChange={(e) => setFieldValue("vergiNo", normalizeVergiNo(e.target.value))}
            onBlur={handleBlur}
          />
          {err("vergiNo") && <span className="field__error">{err("vergiNo")}</span>}
        </div>

        <div className="field">
          <label htmlFor="sehir">Şehir</label>
          <input id="sehir" name="sehir" value={values.sehir} onChange={handleChange} onBlur={handleBlur} />
        </div>

        <div className="field">
          <label htmlFor="cariTipi">Cari tipi</label>
          <select id="cariTipi" name="cariTipi" value={values.cariTipi} onChange={handleChange}>
            {CariTipiOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="durum">Durum</label>
          <select id="durum" name="durum" value={values.durum} onChange={handleChange}>
            {DurumOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        <div className="field field--wide">
          <label htmlFor="grup">Cari grubu</label>
          <div className="picker">
            <input id="grup" readOnly value={values.grupAdi} placeholder="Grup seçilmedi" />
            <button type="button" className="btn" onClick={() => setGrupModalOpen(true)}>
              {values.grupId ? "Değiştir" : "Seç"}
            </button>
          </div>
        </div>
      </div>

      <CariGrupModal
        open={grupModalOpen}
        selectedId={values.grupId}
        onClose={() => setGrupModalOpen(false)}
        onSelect={handleGrupSelect}
      />
    </section>
  );
}
