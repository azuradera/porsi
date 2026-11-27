"use client";

import { useState } from "react";

type MonthlyIncome = { label: string; value: number };
type PackageIncome = { name: string; amount: number };
type RecentPayment = {
  id: string;
  customerName: string;
  packageName: string;
  amount: number;
  paymentDate: string;
};

export type IncomeOverviewProps = {
  totalIncome: number;
  previousIncome: number;
  newSubscriptions: number;
  monthlyIncome: MonthlyIncome[];
  byPackage: PackageIncome[];
  recentPayments: RecentPayment[];
  note?: string;
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDay(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    timeZone: "Asia/Jakarta",
  }).format(new Date(`${value.slice(0, 10)}T12:00:00+07:00`));
}

export default function IncomeOverview({
  totalIncome,
  previousIncome,
  newSubscriptions,
  monthlyIncome,
  byPackage,
  recentPayments,
  note,
}: IncomeOverviewProps) {
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);

  const change =
    previousIncome > 0
      ? Math.round(((totalIncome - previousIncome) / previousIncome) * 100)
      : null;
  const isDown = change !== null && change < 0;

  const average =
    newSubscriptions > 0 ? Math.round(totalIncome / newSubscriptions) : 0;

  const maxMonthly = Math.max(...monthlyIncome.map((m) => m.value), 1);
  const packages = [...byPackage].sort((a, b) => b.amount - a.amount);

  return (
    <section className="income-overview" aria-label="Ringkasan pemasukan">
      <div className="income-overview-top">
        <article className="card income-card">
          <span className="income-card-label">Total pemasukan</span>
          <strong className="income-total">
            {formatCurrency(totalIncome)}
          </strong>

          {change === null ? (
            <span className="income-trend is-neutral">
              Belum ada data bulan lalu
            </span>
          ) : (
            <span className={`income-trend${isDown ? " is-down" : ""}`}>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                {isDown ? (
                  <>
                    <path d="m3 7 6 6 4-4 8 9" />
                    <path d="M15 18h6v-6" />
                  </>
                ) : (
                  <>
                    <path d="m3 17 6-6 4 4 8-9" />
                    <path d="M15 6h6v6" />
                  </>
                )}
              </svg>
              <strong>
                {change > 0 ? "+" : ""}
                {change}%
              </strong>{" "}
              dari bulan lalu
            </span>
          )}

          <dl className="income-stats">
            <div>
              <dt>Langganan baru</dt>
              <dd>{newSubscriptions}</dd>
            </div>
            <div>
              <dt>Rata-rata per langganan</dt>
              <dd>{formatCurrency(average)}</dd>
            </div>
          </dl>
        </article>

        <article className="card income-card">
          <div className="income-card-head">
            <span className="income-card-label">
              Pemasukan 6 bulan terakhir
            </span>
            <span className="income-unit">dalam ribuan rupiah</span>
          </div>

          <div
            className="income-chart"
            role="group"
            aria-label="Grafik pemasukan 6 bulan terakhir"
          >
            {monthlyIncome.map((item, index) => {
              const current = index === monthlyIncome.length - 1;
              const selected = selectedMonth === index;
              const height = Math.max((item.value / maxMonthly) * 100, 2);

              return (
                <button
                  type="button"
                  className={`income-bar-col${selected ? " is-selected" : ""}`}
                  key={`${item.label}-${index}`}
                  aria-label={`${item.label}, ${formatCurrency(item.value)}`}
                  aria-pressed={selected}
                  onClick={() => setSelectedMonth(selected ? null : index)}
                >
                  <span className="income-bar-track">
                    <span
                      className={`income-bar${current ? " is-current" : ""}`}
                      style={{ height: `${height}%` }}
                    >
                      <span className="income-bar-value">
                        {new Intl.NumberFormat("id-ID").format(
                          Math.round(item.value / 1000),
                        )}
                      </span>
                    </span>
                  </span>

                  <span
                    className={`income-bar-label${current ? " is-current" : ""}`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>

          {selectedMonth !== null && (
            <div className="income-chart-detail" aria-live="polite">
              <div>
                <span className="income-chart-detail-label">
                  Pemasukan {monthlyIncome[selectedMonth].label}
                </span>
                <strong>
                  {formatCurrency(monthlyIncome[selectedMonth].value)}
                </strong>
              </div>

              <button
                type="button"
                className="income-chart-detail-close"
                onClick={() => setSelectedMonth(null)}
                aria-label="Tutup detail pemasukan"
              >
                ×
              </button>
            </div>
          )}
        </article>
      </div>

      <div className="income-overview-bottom">
        <article className="card income-card">
          <span className="income-card-label">Pemasukan per paket</span>

          {packages.length ? (
            <ul className="income-package-list">
              {packages.map((item) => {
                const percent =
                  totalIncome > 0
                    ? Math.min(
                        Math.round((item.amount / totalIncome) * 100),
                        100,
                      )
                    : 0;

                return (
                  <li key={item.name}>
                    <div className="income-package-row">
                      <strong>{item.name}</strong>
                      <span>{formatCurrency(item.amount)}</span>
                    </div>
                    <div className="income-progress" aria-hidden="true">
                      <div
                        className="income-progress-fill"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <small>{percent}% dari total pemasukan</small>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="income-empty">Belum ada pemasukan di bulan ini.</p>
          )}
        </article>

        <article className="card income-card">
          <span className="income-card-label">Pembayaran terbaru</span>

          {recentPayments.length ? (
            <ul className="income-payment-list">
              {recentPayments.slice(0, 5).map((payment) => (
                <li key={payment.id}>
                  <div>
                    <strong>{payment.customerName}</strong>
                    <span>
                      {formatDay(payment.paymentDate)} · {payment.packageName}
                    </span>
                  </div>
                  <strong className="income-payment-amount">
                    +{formatCurrency(payment.amount)}
                  </strong>
                </li>
              ))}
            </ul>
          ) : (
            <p className="income-empty">Belum ada pembayaran di bulan ini.</p>
          )}
        </article>
      </div>

      {note && <p className="income-note">{note}</p>}
    </section>
  );
}
