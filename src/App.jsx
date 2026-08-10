import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import CustomerDetails from "./pages/CustomerDetails";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";

import Dashboard from "./pages/Dashboard";
import GoldLoan from "./pages/GoldLoan";
import SilverLoan from "./pages/SilverLoan";
import Customers from "./pages/Customers";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";

function App() {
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
