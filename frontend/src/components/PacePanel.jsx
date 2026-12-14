import React from "react";
import { rm, pct } from "../format.js";

const STATUS_LABELS = {
  on_track: "On Track",
  at_risk: "At Risk",
  not_started: "Not Started",
  no_target: "Target Not Set",
};

function formatVariance(value) {
  if (value == null) return "—";

  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  return `${sign}${rm(Math.abs(value))}`;
}

export default function PacePanel({
  pace,
  loading,
  error,
  monthSelected,
}) {
  const status = pace?.status || "not_started";

  return (
    <section className="panel pace-panel">
      <div className="pace-header">
        <div>
          <h2>Pace to Target</h2>
          <p className="muted">
            Forecast based on completed sales and daily revenue pace.
          </p>
        </div>

        {pace && (
          <span className={`pace-status ${status}`}>
            {STATUS_LABELS[status] || "Unavailable"}
          </span>
        )}
      </div>

      {!monthSelected ? (
        <p className="muted">
          Select a month to view its sales pace.
        </p>
      ) : loading ? (
        <p className="muted">Calculating sales pace...</p>
      ) : error ? (
        <p className="muted pace-error">
          Unable to load pace data: {error}
        </p>
      ) : !pace ? (
        <p className="muted">
          No pace data available.
        </p>
      ) : (
        <>
          <div className="pace-grid">
            <div className="pace-metric">
              <span className="pace-label">
                Month-to-date Revenue
              </span>
              <strong>{rm(pace.mtd_revenue)}</strong>
            </div>

            <div className="pace-metric">
              <span className="pace-label">
                Days Elapsed
              </span>
              <strong>
                {pace.days_elapsed} / {pace.days_in_month}
              </strong>
              <small>Days</small>
            </div>

            <div className="pace-metric">
              <span className="pace-label">
                Projected Month-end Revenue
              </span>
              <strong>{rm(pace.projected_revenue)}</strong>
            </div>

            <div className="pace-metric">
              <span className="pace-label">
                Monthly Target
              </span>
              <strong>{rm(pace.target)}</strong>
            </div>

            <div className="pace-metric">
              <span className="pace-label">
                Pace vs Target
              </span>
              <strong>{formatVariance(pace.variance_amount)}</strong>
              <small>
                {pct(pace.pace_pct)} of target
              </small>
            </div>
          </div>

          <p className="pace-note">
            Forecast uses completed sales for the selected month.
            Category and channel filters do not affect this panel.
          </p>
        </>
      )}
    </section>
  );
}
