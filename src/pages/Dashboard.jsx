import DashboardCards from "../components/DashboardCards";
import { useContext, useMemo } from "react";
import { PawnContext } from "../context/PawnContextObject";
import { getMonthlyReport } from "../utils/reportUtils";

function Dashboard() {
  const { customers } = useContext(PawnContext);

  const stats = useMemo(() => {
    const goldLoans = customers.filter(
      (c) => c.loanType === "Gold"
    ).length;

    const silverLoans = customers.filter(
      (c) => c.loanType === "Silver"
    ).length;

    const releasedGold = customers.filter(
      (c) => c.status === "Closed"
    ).length;

    const activeLoans = customers.filter(
      (c) => c.status !== "Closed"
    ).length;

    const totalLoanAmount = customers.reduce(
      (sum, c) => sum + Number(c.loanAmount || 0),
      0
    );

    const totalInterestCollected = customers.reduce((sum, c) => {
      const interestFromLedger = (c.ledger || [])
        .filter((entry) => entry.type?.startsWith("Payment"))
        .reduce((s, entry) => s + Number(entry.interestPaid || 0), 0);
      return sum + interestFromLedger;
    }, 0);

    const pendingAmount = customers.reduce(
      (sum, c) =>
        sum + Number(c.principalBalance || 0) + Number(c.pendingInterest || 0),
      0
    );

    // Reuses the same monthly aggregation the Reports page uses, instead
    // of duplicating the ledger-walking logic here.
    const monthlyIncome = getMonthlyReport(customers, new Date())
      .interestCollected;

    // Payment ledger entries use the ISO YYYY-MM-DD format. Compare with
    // the same format so today's payments are included in the collection.
    const today = new Date().toISOString().split("T")[0];

    const todayCollection = customers.reduce((total, customer) => {
      const paymentsToday = (customer.ledger || [])
        .filter(
          (entry) =>
            entry.type?.startsWith("Payment") && entry.date === today
        )
        .reduce((sum, entry) => sum + Number(entry.payment || 0), 0);

      return total + paymentsToday;
    }, 0);

    return {
      goldLoans,
      silverLoans,
      releasedGold,
      activeLoans,
      totalLoanAmount,
      totalInterestCollected,
      pendingAmount,
      monthlyIncome,
      todayCollection,
    };
  }, [customers]);

  return (
    <div>
      <h1 className="text-2xl font-bold text-navy">Dashboard</h1>

      <DashboardCards
        totalCustomers={customers.length}
        goldLoans={stats.goldLoans}
        silverLoans={stats.silverLoans}
        totalLoanAmount={stats.totalLoanAmount}
        totalInterestCollected={stats.totalInterestCollected}
        pendingAmount={stats.pendingAmount}
        releasedGold={stats.releasedGold}
        activeLoans={stats.activeLoans}
        monthlyIncome={stats.monthlyIncome}
        todayCollection={stats.todayCollection}
      />
    </div>
  );
}

export default Dashboard;
