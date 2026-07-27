"use client";
import { useMemo } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { Card } from "@/components/ui/Card";
import type { Report } from "@/types";
import { FileText, Calendar, TrendingUp } from "lucide-react";

interface Props {
  reports: Report[];
}

export function AnalyticsOverview({ reports }: Props) {
  const chartData = useMemo(() => {
    const buckets: Record<string, number> = {};
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = d.toLocaleDateString("en-US", { month: "short" });
      buckets[key] = 0;
    }

    reports.forEach((r) => {
      const d = new Date(r.upload_date);
      const key = d.toLocaleDateString("en-US", { month: "short" });
      if (key in buckets) buckets[key] += 1;
    });

    return Object.entries(buckets).map(([month, count]) => ({ month, count }));
  }, [reports]);

  const thisMonthCount = useMemo(() => {
    const now = new Date();
    return reports.filter((r) => {
      const d = new Date(r.upload_date);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).length;
  }, [reports]);

  return (
    <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
      <Card className="flex items-center gap-3">
        <div className="rounded-md bg-clay/10 p-2.5 text-clay">
          <FileText size={18} />
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-ink/40">Total reports</p>
          <p className="font-serif text-2xl font-semibold text-ink">{reports.length}</p>
        </div>
      </Card>

      <Card className="flex items-center gap-3">
        <div className="rounded-md bg-sage/10 p-2.5 text-sage">
          <Calendar size={18} />
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-ink/40">Uploaded this month</p>
          <p className="font-serif text-2xl font-semibold text-ink">{thisMonthCount}</p>
        </div>
      </Card>

      <Card className="!p-0 overflow-hidden sm:col-span-1">
        <div className="px-4 pt-4">
          <div className="mb-1 flex items-center gap-1.5 text-xs uppercase tracking-wide text-ink/40">
            <TrendingUp size={13} />
            Upload activity (6 months)
          </div>
        </div>
        <ResponsiveContainer width="100%" height={70}>
          <AreaChart data={chartData} margin={{ top: 5, right: 12, left: 12, bottom: 0 }}>
            <defs>
              <linearGradient id="uploadGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#C76F4D" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#C76F4D" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#0F2A2E99" }} axisLine={false} tickLine={false} />
            <YAxis hide />
            <Tooltip
              contentStyle={{ fontSize: 12, borderRadius: 6, borderColor: "#E4DDD0" }}
              labelStyle={{ color: "#0F2A2E" }}
            />
            <Area
              type="monotone"
              dataKey="count"
              stroke="#C76F4D"
              strokeWidth={2}
              fill="url(#uploadGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
}
