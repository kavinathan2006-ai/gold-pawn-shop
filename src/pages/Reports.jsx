import { useContext, useMemo, useState } from "react";
import { PawnContext } from "../context/PawnContextObject";
import {
  formatDateKey,
  getDailyReport,
  getMonthlyReport,
} from "../utils/reportUtils";

const cardStyle = {
  background: "white",
  color: "#0f172a",
  padding: "20px",
  borderRadius: "10px",
  boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
  minWidth: "180px",
  textAlign: "center",
};

const tableWrapperStyle = {
  background: "#fff",
  color: "#0f172a",
  padding: "20px",
  borderRadius: "10px",
  marginTop: "20px",
  overflowX: "auto",
};

function SummaryCards({ report }) {
  return (
    <div
      style={{
        display: "flex",
        gap: "20px",
        flexWrap: "wrap",
        marginTop: "20px",
      }}
    >
      <div style={cardStyle}>
        <h3>Total Collection</h3>
        <h2>₹{report.totalCollection}</h2>
      </div>

      <div style={cardStyle}>
        <h3>Interest Collected</h3>
        <h2>₹{report.interestCollected}</h2>
      </div>

      <div style={cardStyle}>
        <h3>Principal Collected</h3>
        <h2>₹{report.principalCollected}</h2>
      </div>

      <div style={cardStyle}>
        <h3>Transactions</h3>
        <h2>{report.count}</h2>
      </div>
    </div>
  );
}

function TransactionsTable({ entries }) {
  if (entries.length === 0) {
    return <p style={{ color: "#666" }}>No payments in this period.</p>;
  }

  return (
    <table
      border="1"
      cellPadding="10"
      style={{ width: "100%", borderCollapse: "collapse" }}
    >
      <thead>
        <tr>
          <th>Date</th>
          <th>Customer</th>
          <th>Type</th>
          <th>Amount</th>
          <th>Interest Paid</th>
          <th>Principal Paid</th>
        </tr>
      </thead>

      <tbody>
        {entries.map((entry, i) => (
          <tr key={`${entry.customerId}-${entry.date}-${i}`}>
            <td>{formatDateKey(entry.parsedDate)}</td>
            <td>{entry.customerName}</td>
            <td>{entry.type}</td>
            <td>₹{entry.payment}</td>
            <td>₹{entry.interestPaid || 0}</td>
            <td>₹{entry.principalPaid || 0}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Reports() {
  const { customers } = useContext(PawnContext);

  const [viewMode, setViewMode] = useState("daily"); // "daily" | "monthly"

  const today = useMemo(() => new Date(), []);
  const [selectedDate, setSelectedDate] = useState(formatDateKey(today));
  const [selectedMonth, setSelectedMonth] = useState(
    `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`
  );

  const dailyReport = useMemo(() => {
    // selectedDate is "YYYY-MM-DD" from the date input; parse as local date.
    const [y, m, d] = selectedDate.split("-").map(Number);
    return getDailyReport(customers, new Date(y, m - 1, d));
  }, [customers, selectedDate]);

  const monthlyReport = useMemo(() => {
    // selectedMonth is "YYYY-MM" from the month input.
    const [y, m] = selectedMonth.split("-").map(Number);
    return getMonthlyReport(customers, new Date(y, m - 1, 1));
  }, [customers, selectedMonth]);

  const toggleButtonStyle = (active) => ({
    padding: "10px 20px",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "bold",
    background: active ? "#007bff" : "#e0e0e0",
    color: active ? "white" : "#333",
  });

  return (
    <div>
      <h1>Reports</h1>

      <div style={{ display: "flex", gap: "10px", marginTop: "15px" }}>
        <button
          style={toggleButtonStyle(viewMode === "daily")}
          onClick={() => setViewMode("daily")}
        >
          Daily Report
        </button>

        <button
          style={toggleButtonStyle(viewMode === "monthly")}
          onClick={() => setViewMode("monthly")}
        >
          Monthly Report
        </button>
      </div>

      {viewMode === "daily" ? (
        <>
          <div style={{ marginTop: "20px" }}>
            <label><b>Select Date</b></label>
            <br />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              style={{ padding: "8px", marginTop: "5px" }}
            />
          </div>

          <SummaryCards report={dailyReport} />

          <div style={tableWrapperStyle}>
            <h2>Transactions on {selectedDate}</h2>
            <TransactionsTable entries={dailyReport.entries} />
          </div>
        </>
      ) : (
        <>
          <div style={{ marginTop: "20px" }}>
            <label><b>Select Month</b></label>
            <br />
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              style={{ padding: "8px", marginTop: "5px" }}
            />
          </div>

          <SummaryCards report={monthlyReport} />

          <div style={tableWrapperStyle}>
            <h2>Daily Breakdown</h2>

            {monthlyReport.dailyBreakdown.length === 0 ? (
              <p style={{ color: "#666" }}>No payments in this month.</p>
            ) : (
              <table
                border="1"
                cellPadding="10"
                style={{ width: "100%", borderCollapse: "collapse" }}
              >
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Total Collection</th>
                    <th>Interest Collected</th>
                    <th>Principal Collected</th>
                    <th>Transactions</th>
                  </tr>
                </thead>

                <tbody>
                  {monthlyReport.dailyBreakdown.map((day) => (
                    <tr key={day.date}>
                      <td>{day.date}</td>
                      <td>₹{day.totalCollection}</td>
                      <td>₹{day.interestCollected}</td>
                      <td>₹{day.principalCollected}</td>
                      <td>{day.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div style={tableWrapperStyle}>
            <h2>All Transactions This Month</h2>
            <TransactionsTable entries={monthlyReport.entries} />
          </div>
        </>
      )}
    </div>
  );
}

export default Reports;