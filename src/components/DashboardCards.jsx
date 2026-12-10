import { motion } from "framer-motion";
import {
  Users,
  Coins,
  CircleDollarSign,
  Wallet,
  Percent,
  AlertCircle,
  Gem,
  TrendingUp,
  CalendarCheck,
  CircleCheck,
} from "lucide-react";
import Card from "./ui/Card";
import AnimatedCounter from "./ui/AnimatedCounter";

const ICONS = {
  users: Users,
  coins: Coins,
  circleDollar: CircleDollarSign,
  wallet: Wallet,
  percent: Percent,
  alert: AlertCircle,
  gem: Gem,
  trendingUp: TrendingUp,
  calendarCheck: CalendarCheck,
  circleCheck: CircleCheck,
};

const ICON_BG = {
  gold: "bg-gradient-to-br from-gold to-gold-dark",
  navy: "bg-gradient-to-br from-navy to-navy-light",
  royal: "bg-gradient-to-br from-royal to-blue-600",
  emerald: "bg-gradient-to-br from-emerald to-success",
  amber: "bg-gradient-to-br from-amber-400 to-amber-600",
  danger: "bg-gradient-to-br from-danger to-red-600",
};

function StatCard({ icon, iconColor, label, value, prefix, index }) {
  const Icon = ICONS[icon];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.35, ease: "easeOut" }}
    >
      <Card hover className="flex items-center gap-4">
        <div
          className={`w-12 h-12 shrink-0 rounded-btn flex items-center justify-center text-white shadow-soft ${ICON_BG[iconColor]}`}
        >
          <Icon size={22} />
        </div>

        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500 truncate">
            {label}
          </p>
          <p className="text-2xl font-bold text-navy">
            <AnimatedCounter value={value} prefix={prefix} />
          </p>
        </div>
      </Card>
    </motion.div>
  );
}

function DashboardCards({
  totalCustomers,
  goldLoans,
  silverLoans,
  totalLoanAmount,
  totalInterestCollected,
  pendingAmount,
  releasedGold,
  activeLoans,
  monthlyCollection,
  todayCollection,
  overdueLoans,
  overdueExposure,
  collateralValue,
}) {
  const stats = [
    { icon: "users", iconColor: "navy", label: "Total Customers", value: totalCustomers },
    { icon: "circleCheck", iconColor: "emerald", label: "Active Loans", value: activeLoans },
    { icon: "coins", iconColor: "gold", label: "Gold Loans", value: goldLoans },
    { icon: "circleDollar", iconColor: "royal", label: "Silver Loans", value: silverLoans },
    { icon: "wallet", iconColor: "navy", label: "Total Loans Disbursed", value: totalLoanAmount, prefix: "₹" },
    { icon: "percent", iconColor: "emerald", label: "Total Interest Collected", value: totalInterestCollected, prefix: "₹" },
    { icon: "alert", iconColor: "amber", label: "Pending Amount", value: pendingAmount, prefix: "₹" },
    { icon: "gem", iconColor: "royal", label: "Released Gold", value: releasedGold },
    { icon: "trendingUp", iconColor: "emerald", label: "Monthly Collection", value: monthlyCollection, prefix: "₹" },
    { icon: "calendarCheck", iconColor: "gold", label: "Today's Collection", value: todayCollection, prefix: "₹" },
    { icon: "alert", iconColor: "danger", label: "Overdue Loans", value: overdueLoans },
    { icon: "alert", iconColor: "amber", label: "Overdue Exposure", value: overdueExposure, prefix: "₹" },
    { icon: "gem", iconColor: "gold", label: "Collateral Value", value: collateralValue, prefix: "₹" },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-6">
      {stats.map((stat, index) => (
        <StatCard key={stat.label} {...stat} index={index} />
      ))}
    </div>
  );
}

export default DashboardCards;
