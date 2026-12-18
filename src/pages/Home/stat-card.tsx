import { LucideIcon } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

interface StatCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  color: string;
  subtitle?: string;
  isLoading?: boolean;
  to?: string;
}

export default function StatCard({
  title,
  value,
  icon: Icon,
  color,
  subtitle,
  isLoading,
  to,
}: StatCardProps) {
  const card = (
    <motion.div
      whileHover={{ y: -5 }}
      className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 relative overflow-hidden h-full"
    >
      <div
        className={`absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 rounded-full opacity-10 ${color}`}
      />
      <div
        className={`inline-flex p-2.5 rounded-xl ${color} text-white shadow-lg mb-4`}
      >
        <Icon className="w-6 h-6" />
      </div>
      {isLoading ? (
        <div className="h-9 w-24 mb-1 rounded-lg bg-slate-100 animate-pulse" />
      ) : (
        <h3 className="text-3xl font-bold text-gray-900 mb-1 break-words">
          {value}
        </h3>
      )}
      <p className="text-gray-500 text-sm font-medium">{title}</p>
      {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
    </motion.div>
  );
  return to ? (
    <Link to={to} aria-label={title} className="block">
      {card}
    </Link>
  ) : (
    card
  );
}
