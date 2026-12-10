import DashboardCards from "../components/DashboardCards";
import { useContext, useMemo } from "react";
import { PawnContext } from "../context/PawnContextObject";
import { getDailyReport, getMonthlyReport } from "../utils/reportUtils";

function Dashboard() {
  const { customers } = useContext(PawnContext);

  const stats = useMemo(() => {
    const activeCustomers = customers.filter((c) => c.status === "Active");
    const goldLoans = activeCustomers.filter(
      (c) => c.loanType === "Gold"
    ).length;

    const silverLoans = activeCustomers.filter(
      (c) => c.loanType === "Silver"
    ).length;

    const releasedGold = customers.filter(
      (c) => c.status === "Closed"
    ).length;

    const activeLoans = activeCustomers.length;

    const totalLoanAmount = customers.reduce(
      (sum, c) => sum + Number(c.loanAmount || 0),
      0
    );

    const totalInterestCollected = customers.reduce((sum, c) => {
      const interestFromLedger = (c.ledger || [])
        .filter((entry) => String(entry.type || "").toUpperCase().startsWith("PAYMENT"))
        .reduce((s, entry) => s + Number(entry.interestPaid || 0), 0);
      return sum + interestFromLedger;
    }, 0);

    const pendingAmount = activeCustomers.reduce(
      (sum, c) =>
        sum + Number(c.principalBalance || 0) + Number(c.pendingInterest || 0),
      0
    );

    // Reuses the same monthly aggregation the Reports page uses, instead
    // of duplicating the ledger-walking logic here.
    const now = new Date();
    const monthlyCollection = getMonthlyReport(customers, now).totalCollection;
    const todayCollection = getDailyReport(customers, now).totalCollection;

    const todayKey = new Date().toISOString().slice(0, 10);
    const overdueLoans = customers.filter(
      (c) => c.status === "Active" && c.maturityDate && c.maturityDate < todayKey
    );
    const collateralValue = activeCustomers.reduce(
      (sum, c) => sum + Number(c.collateralValue || Number(c.weight || 0) * Number(c.goldRate || 0)), 0
    );

    return {
      goldLoans,
      silverLoans,
      releasedGold,
      activeLoans,
      totalLoanAmount,
      totalInterestCollected,
      pendingAmount,
      monthlyCollection,
      todayCollection,
      overdueLoans: overdueLoans.length,
      overdueExposure: overdueLoans.reduce((sum, c) => sum + Number(c.principalBalance || 0) + Number(c.pendingInterest || 0), 0),
      collateralValue,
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
        monthlyCollection={stats.monthlyCollection}
        todayCollection={stats.todayCollection}
        overdueLoans={stats.overdueLoans}
        overdueExposure={stats.overdueExposure}
        collateralValue={stats.collateralValue}
      />
    </div>
  );
}

export default Dashboard;
