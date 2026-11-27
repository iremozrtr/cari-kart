import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { cariApi } from "../../../api/cari.api";
import Modal from "../../../components/Modal";
import { useNotification } from "../../../components/Notification";
import {
  CariTipiLabel,
  CariTipiOptions,
  DurumLabel,
  DurumOptions,
  type Cari,
  type CariTipi,
  type Durum,
} from "../../../types/cari.types";
import { formatVergiNo } from "../../../utils/_project/cari";
import CariCard from "../card/CariCard";
import "./CariList.scss";

export default function CariList() {
  const navigate = useNavigate();
  const notify = useNotification();

  const [cariler, setCariler] = useState<Cari[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [tipi, setTipi] = useState<CariTipi | "">("");
  const [durum, setDurum] = useState<Durum | "">("");
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setCariler(await cariApi.list());
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLocaleLowerCase("tr");
    return cariler.filter(
      (c) =>
        (!q || c.unvan.toLocaleLowerCase("tr").includes(q)) &&
        (!tipi || c.cariTipi === tipi) &&
        (!durum || c.durum === durum)
    );
  }, [cariler, search, tipi, durum]);

  const handleDelete = async (c: Cari) => {
    if (!window.confirm(`“${c.unvan}” silinsin mi?`)) return;
    try {
      await cariApi.remove(c.id);
      setCariler((l) => l.filter((x) => x.id !== c.id));
      notify({ type: "success", message: "Kayıt silindi" });
    } catch (e) {
      notify({ type: "error", message: `Kayıt silinemedi. ${(e as Error).message}` });
    }
  };

  const hasFilter = Boolean(search || tipi || durum);
  const clearFilters = () => {
    setSearch("");
    setTipi("");
    setDurum("");
  };

  return (
    <div className="cari-list">
      <div className="list-head">
        <h1>Cariler</h1>
        <div className="row">
          <button type="button" className="btn" onClick={() => setQuickAddOpen(true)}>
            Hızlı ekle
          </button>
          <button type="button" className="btn btn--primary" onClick={() => navigate("/cariler/yeni")}>
            Yeni cari
          </button>
        </div>
      </div>

      <div className="filters">
        <input
          className="filters__search"
          type="search"
          placeholder="Ünvana göre ara"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={tipi} onChange={(e) => setTipi(e.target.value as CariTipi | "")} aria-label="Cari tipi">
          <option value="">Tüm tipler</option>
          {CariTipiOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <select value={durum} onChange={(e) => setDurum(e.target.value as Durum | "")} aria-label="Durum">
          <option value="">Tüm durumlar</option>
          {DurumOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      {loading && <p className="state-text">Cariler yükleniyor…</p>}

      {error && (
        <div className="state-box state-box--error">
          <p>{error}</p>
          <button type="button" className="btn" onClick={load}>
            Tekrar dene
          </button>
        </div>
      )}

      {!loading && !error && cariler.length === 0 && (
        <div className="state-box">
          <p>Henüz cari kaydı yok.</p>
          <button type="button" className="btn btn--primary" onClick={() => navigate("/cariler/yeni")}>
            İlk carini ekle
          </button>
        </div>
      )}

      {!loading && !error && cariler.length > 0 && filtered.length === 0 && (
        <div className="state-box">
          <p>Aramanla eşleşen cari bulunamadı.</p>
          {hasFilter && (
            <button type="button" className="btn" onClick={clearFilters}>
              Filtreleri temizle
            </button>
          )}
        </div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Ünvan</th>
                <th>Vergi No / T.C. Kimlik No</th>
                <th>Tip</th>
                <th>Grup</th>
                <th>Şehir</th>
                <th>Durum</th>
                <th aria-label="İşlemler" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id}>
                  <td>
                    <Link to={`/cariler/${c.id}`}>{c.unvan}</Link>
                  </td>
                  <td className="num">{formatVergiNo(c.vergiNo)}</td>
                  <td>{CariTipiLabel[c.cariTipi]}</td>
                  <td>{c.grupAdi || "–"}</td>
                  <td>{c.sehir || "–"}</td>
                  <td>
                    <span className={`badge badge--${c.durum.toLowerCase()}`}>{DurumLabel[c.durum]}</span>
                  </td>
                  <td className="row-actions">
                    <button type="button" className="btn btn--ghost" onClick={() => navigate(`/cariler/${c.id}`)}>
                      Düzenle
                    </button>
                    <button type="button" className="btn btn--ghost btn--danger-text" onClick={() => handleDelete(c)}>
                      Sil
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={quickAddOpen} title="Hızlı cari ekle" onClose={() => setQuickAddOpen(false)}>
        <CariCard
          isInModal
          onCancel={() => setQuickAddOpen(false)}
          onSaved={() => {
            setQuickAddOpen(false);
            load();
          }}
        />
      </Modal>
    </div>
  );
}
