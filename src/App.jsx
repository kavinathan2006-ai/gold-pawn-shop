import { useContext } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import { PawnContext } from "./context/PawnContextObject";
import CustomerDetails from "./pages/CustomerDetails";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";

import Dashboard from "./pages/Dashboard";
import GoldLoan from "./pages/GoldLoan";
import SilverLoan from "./pages/SilverLoan";
import Customers from "./pages/Customers";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import Login from "./pages/Login";

function App() {
  const { authReady, hasShop, isAuthenticated, startupError, loadWorkspace } = useContext(PawnContext);

  if (!authReady) return <main className="min-h-screen grid place-items-center bg-app-bg p-5">Loading workspace…</main>;
  if (startupError) return <main className="min-h-screen grid place-items-center bg-app-bg p-5"><section className="w-full max-w-md rounded-card bg-white p-7 shadow-soft"><h1 className="text-2xl font-bold text-navy">Backend connection unavailable</h1><p className="mt-3 text-sm text-slate-600">Your shop setup was not changed. Start the backend, then retry to load your existing workspace.</p><p className="mt-2 text-sm text-danger">{startupError}</p><button onClick={loadWorkspace} className="mt-5 w-full rounded-btn bg-gold-dark p-3 font-semibold text-white">Retry connection</button></section></main>;
  if (!hasShop || !isAuthenticated) return <Login mode={hasShop ? "login" : "setup"} />;

  return (
    <BrowserRouter>
      <Toaster position="top-right" richColors closeButton />

      <Navbar />

      <div style={{ display: "flex" }}>
        <Sidebar />

        <div className="flex-1 p-5 bg-app-bg min-h-screen">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/gold" element={<GoldLoan />} />
            <Route path="/silver" element={<SilverLoan />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/settings" element={<Settings />} />
           <Route path="/customer-details/:id" element={<CustomerDetails />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
