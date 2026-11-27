import { useCallback, useEffect, useState } from "react";
import { grupApi } from "../../../api/cari.api";
import Modal from "../../../components/Modal";
import { useNotification } from "../../../components/Notification";
import type { CariGrup } from "../../../types/cari.types";

interface Props {
  open: boolean;
  selectedId?: number | null;
  onClose: () => void;
  onSelect: (grup: CariGrup) => void;
}

export default function CariGrupModal({ open, selectedId, onClose, onSelect }: Props) {
  const notify = useNotification();
  const [gruplar, setGruplar] = useState<CariGrup[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [yeniAd, setYeniAd] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await grupApi.list();
      setGruplar(data);
      if (data.length === 0) {
        notify({
          type: "info",
          message: "Henüz cari grubu tanımlı değil.",
          link: { label: "Grup eklemek için tıklayınız", onClick: () => setShowAdd(true) },
        });
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    if (open) {
      setShowAdd(false);
      setYeniAd("");
      load();
    }
  }, [open, load]);

  const addGrup = async () => {
    const adi = yeniAd.trim();
    if (!adi) return;
    try {
      const created = await grupApi.create(adi);
      setGruplar((l) => [...l, created]);
      setYeniAd("");
      setShowAdd(false);
      notify({ type: "success", message: `“${created.adi}” grubu eklendi.` });
    } catch (e) {
      notify({ type: "error", message: (e as Error).message });
    }
  };

  return (
    <Modal open={open} title="Cari grubu seç" onClose={onClose}>
      {loading && <p className="state-text">Gruplar yükleniyor…</p>}

      {error && (
        <div className="state-box state-box--error">
          <p>{error}</p>
          <button type="button" className="btn" onClick={load}>
            Tekrar dene
          </button>
        </div>
      )}

      {!loading && !error && gruplar.length === 0 && !showAdd && (
        <div className="state-box">
          <p>Seçilecek grup yok.</p>
          <button type="button" className="btn" onClick={() => setShowAdd(true)}>
            Grup ekle
          </button>
        </div>
      )}

      {!loading && gruplar.length > 0 && (
        <ul className="pick-list">
          {gruplar.map((g) => (
            <li key={g.id}>
              <button
                type="button"
                className={`pick-list__item${g.id === selectedId ? " is-selected" : ""}`}
                onClick={() => {
                  onSelect(g);
                  onClose();
                }}
              >
                {g.adi}
              </button>
            </li>
          ))}
        </ul>
      )}

      {!loading && !error && (
        <div className="modal__footer">
          {showAdd ? (
            <div className="inline-add">
              <input
                autoFocus
                value={yeniAd}
                placeholder="Yeni grup adı"
                onChange={(e) => setYeniAd(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addGrup()}
              />
              <button type="button" className="btn btn--primary" onClick={addGrup}>
                Ekle
              </button>
            </div>
          ) : (
            gruplar.length > 0 && (
              <button type="button" className="btn btn--ghost" onClick={() => setShowAdd(true)}>
                Yeni grup ekle
              </button>
            )
          )}
        </div>
      )}
    </Modal>
  );
}
