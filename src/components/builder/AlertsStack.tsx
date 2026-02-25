import type { RuntimeAlert } from "@/types/builder";

interface AlertsStackProps {
  alerts: RuntimeAlert[];
  onDismiss: (id: string) => void;
}

const severityStyles: Record<RuntimeAlert["severity"], string> = {
  success: "border-emerald-300 bg-emerald-50 text-emerald-900",
  warning: "border-amber-300 bg-amber-50 text-amber-900",
  error: "border-rose-300 bg-rose-50 text-rose-900",
};

export const AlertsStack = ({ alerts, onDismiss }: AlertsStackProps) => {
  if (alerts.length === 0) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed right-4 top-4 z-50 flex w-[26rem] max-w-[calc(100vw-2rem)] flex-col gap-2">
      {alerts.map((alert) => (
        <div
          key={alert.id}
          className={`pointer-events-auto rounded-lg border p-3 shadow-sm ${severityStyles[alert.severity]}`}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h4 className="text-sm font-semibold">
                {alert.icon ? `${alert.icon} ` : ""}
                {alert.title}
              </h4>
              <p className="mt-1 whitespace-pre-wrap text-xs leading-5">{alert.message}</p>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(alert.id)}
              className="rounded p-1 text-xs hover:bg-black/10"
            >
              ✕
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};
