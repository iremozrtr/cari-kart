import { Form, Formik } from "formik";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as Yup from "yup";
import { cariApi } from "../../../api/cari.api";
import { useNotification } from "../../../components/Notification";
import { CariTipi, Durum, emptyCari, type Cari, type CariForm } from "../../../types/cari.types";
import { isValidVergiNo } from "../../../utils/_project/cari";
import GenelBilgiler from "./GenelBilgiler";
import "./CariCard.scss";

const validationSchema = Yup.object({
  unvan: Yup.string().trim().min(2, "Ünvan en az 2 karakter olmalı.").required("Ünvan zorunlu."),
  vergiNo: Yup.string()
    .required("Vergi No / T.C. Kimlik No zorunlu.")
    .test("vergi-no", "Geçerli bir 10 haneli vergi no veya 11 haneli T.C. kimlik no gir.", (v) =>
      isValidVergiNo(v ?? "")
    ),
  cariTipi: Yup.mixed<CariTipi>().oneOf(Object.values(CariTipi)).required(),
  durum: Yup.mixed<Durum>().oneOf(Object.values(Durum)).required(),
  sehir: Yup.string(),
});

interface Props {
  cariId?: number;
  isInModal?: boolean;
  onSaved?: (cari: Cari) => void;
  onCancel?: () => void;
}

export default function CariCard({ cariId, isInModal = false, onSaved, onCancel }: Props) {
  const navigate = useNavigate();
  const notify = useNotification();
  const isEdit = cariId !== undefined;

  const [initial, setInitial] = useState<CariForm>(emptyCard());
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (cariId === undefined) return;
    if (Number.isNaN(cariId)) {
      setLoadError("Kayıt bulunamadı.");
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setLoadError(null);
    cariApi
      .get(cariId)
      .then(({ id: _id, ...rest }) => !cancelled && setInitial(rest))
      .catch((e: Error) => !cancelled && setLoadError(e.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [cariId, reloadKey]);

  const goBack = () => (isInModal ? onCancel?.() : navigate("/cariler"));

  const handleSubmit = async (values: CariForm) => {
    try {
      const saved = isEdit ? await cariApi.update(cariId, values) : await cariApi.create(values);
      notify({ type: "success", message: isEdit ? "Cari güncellendi." : "Cari eklendi." });
      if (isInModal) onSaved?.(saved);
      else navigate("/cariler");
    } catch (e) {
      notify({ type: "error", message: `Kayıt kaydedilemedi. ${(e as Error).message}` });
    }
  };

  const handleDelete = async () => {
    if (!isEdit || !window.confirm("Bu cari silinsin mi?")) return;
    try {
      await cariApi.remove(cariId);
      notify({ type: "success", message: "Kayıt silindi" });
      navigate("/cariler");
    } catch (e) {
      notify({ type: "error", message: `Kayıt silinemedi. ${(e as Error).message}` });
    }
  };

  if (loading) return <p className="state-text">Cari yükleniyor…</p>;

  if (loadError)
    return (
      <div className="state-box state-box--error">
        <p>{loadError}</p>
        <div className="row">
          <button type="button" className="btn" onClick={() => setReloadKey((k) => k + 1)}>
            Tekrar dene
          </button>
          <button type="button" className="btn btn--ghost" onClick={goBack}>
            Listeye dön
          </button>
        </div>
      </div>
    );

  return (
    <div className={`cari-card${isInModal ? " cari-card--modal" : ""}`}>
      {!isInModal && <h1>{isEdit ? "Cari kartı" : "Yeni cari"}</h1>}
      <Formik<CariForm>
        enableReinitialize
        initialValues={initial}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting }) => (
          <Form noValidate>
            <GenelBilgiler />
            <div className="actions">
              {isEdit && !isInModal && (
                <button type="button" className="btn btn--danger" onClick={handleDelete}>
                  Sil
                </button>
              )}
              <span className="actions__spacer" />
              <button type="button" className="btn btn--ghost" onClick={goBack}>
                Vazgeç
              </button>
              <button type="submit" className="btn btn--primary" disabled={isSubmitting}>
                {isSubmitting ? "Kaydediliyor…" : "Kaydet"}
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
}

function emptyCard(): CariForm {
  return { ...emptyCari };
}
