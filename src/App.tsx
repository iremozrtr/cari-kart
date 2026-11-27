import { Link, Navigate, Route, Routes, useParams } from "react-router-dom";
import CariCard from "./features/cari/card/CariCard";
import CariList from "./features/cari/list/CariList";

function CariCardRoute() {
  const { id } = useParams();
  return <CariCard key={id ?? "yeni"} cariId={id ? Number(id) : undefined} />;
}

export default function App() {
  return (
    <>
      <header className="app-header">
        <Link to="/cariler" className="app-header__brand">
          DataSoft Cari Kart Yönetimi
        </Link>
      </header>
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Navigate to="/cariler" replace />} />
          <Route path="/cariler" element={<CariList />} />
          <Route path="/cariler/yeni" element={<CariCardRoute />} />
          <Route path="/cariler/:id" element={<CariCardRoute />} />
          <Route path="*" element={<p className="state-text">Sayfa bulunamadı.</p>} />
        </Routes>
      </main>
    </>
  );
}
