import { HashRouter as Router, Routes, Route } from "react-router-dom";
import HomePage from "@/pages/HomePage";
import ShowDetailPage from "@/pages/ShowDetailPage";
import SelectSessionPage from "@/pages/SelectSessionPage";
import ConfirmOrderPage from "@/pages/ConfirmOrderPage";
import OrdersPage from "@/pages/OrdersPage";
import OrderDetailPage from "@/pages/OrderDetailPage";
import StatsPage from "@/pages/StatsPage";
import SearchPage from "@/pages/SearchPage";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/show/:id" element={<ShowDetailPage />} />
        <Route path="/show/:id/select" element={<SelectSessionPage />} />
        <Route path="/show/:id/confirm" element={<ConfirmOrderPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/orders/:id" element={<OrderDetailPage />} />
        <Route path="/stats" element={<StatsPage />} />
      </Routes>
    </Router>
  );
}
