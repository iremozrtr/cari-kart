import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";

type NotificationType = "success" | "error" | "info";

export interface NotificationLink {
  label: string;
  to?: string;
  onClick?: () => void;
}

interface NotificationItem {
  id: number;
  type: NotificationType;
  message: string;
  link?: NotificationLink;
}

type Notify = (n: Omit<NotificationItem, "id">) => void;

const NotificationContext = createContext<Notify>(() => undefined);
export const useNotification = () => useContext(NotificationContext);

let seq = 0;

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<NotificationItem[]>([]);

  const dismiss = useCallback((id: number) => setItems((l) => l.filter((i) => i.id !== id)), []);

  const notify = useCallback<Notify>(
    (n) => {
      const id = ++seq;
      setItems((l) => [...l, { ...n, id }]);
      setTimeout(() => dismiss(id), 6000);
    },
    [dismiss]
  );

  return (
    <NotificationContext.Provider value={notify}>
      {children}
      <div className="notifications" role="status" aria-live="polite">
        {items.map((i) => (
          <div key={i.id} className={`notification notification--${i.type}`}>
            <span className="notification__text">{i.message}</span>
            {i.link &&
              (i.link.to ? (
                <Link className="notification__link" to={i.link.to} onClick={() => dismiss(i.id)}>
                  {i.link.label}
                </Link>
              ) : (
                <button
                  type="button"
                  className="notification__link"
                  onClick={() => {
                    i.link?.onClick?.();
                    dismiss(i.id);
                  }}
                >
                  {i.link.label}
                </button>
              ))}
            <button type="button" className="notification__close" aria-label="Kapat" onClick={() => dismiss(i.id)}>
              ×
            </button>
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  );
}
