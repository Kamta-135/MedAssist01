"use client";
import { useMemo } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts";
import { Card } from "@/components/ui/Card";
import { useLanguageStore } from "@/store/languageStore";
import type { ChatMessage, Report } from "@/types";

interface ActivityOverviewProps {
  reports: Report[];
  chatHistory: ChatMessage[];
}

function groupByDay(dates: string[]): { day: string; count: number }[] {
  const counts: Record<string, number> = {};
  dates.forEach((dateStr) => {
    const d = new Date(dateStr);
    const key = d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
    counts[key] = (counts[key] || 0) + 1;
  });
  return Object.entries(counts)
    .map(([day, count]) => ({ day, count }))
    .slice(-7);
}

export function ActivityOverview({ reports, chatHistory }: ActivityOverviewProps) {
  const { t } = useLanguageStore();

  const reportData = useMemo(() => groupByDay(reports.map((r) => r.upload_date)), [reports]);
  const chatData = useMemo(() => groupByDay(chatHistory.map((c) => c.timestamp)), [chatHistory]);

  const hasData = reports.length > 0 || chatHistory.length > 0;
  if (!hasData) return null;

  return (
    <Card className="card-hover">
      <h2 className="mb-4 font-serif text-base font-semibold text-ink">{t("dashboard_insights")}</h2>
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-ink/40">
            {t("dashboard_reports_over_time")}
          </p>
          <div className="h-32">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={reportData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4DDD0" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#0F2A2E99" }} axisLine={false} tickLine={false} />
                <YAxis hide allowDecimals={false} />
                <Tooltip
                  contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #E4DDD0" }}
                  cursor={{ fill: "#0F2A2E0A" }}
                />
                <Bar dataKey="count" fill="#7A9B8E" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div>
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-ink/40">
            {t("dashboard_questions_asked")}
          </p>
          <div className="h-32">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chatData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4DDD0" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#0F2A2E99" }} axisLine={false} tickLine={false} />
                <YAxis hide allowDecimals={false} />
                <Tooltip
                  contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #E4DDD0" }}
                  cursor={{ fill: "#0F2A2E0A" }}
                />
                <Bar dataKey="count" fill="#C76F4D" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </Card>
  );
}
