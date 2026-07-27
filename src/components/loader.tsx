import type { LucideIcon } from "lucide-react";

import styles from "./loader.module.css";

export const Loader = ({
  icon: Icon,
  label = "Loading",
}: {
  icon: LucideIcon;
  label?: string;
}) => (
  <>
    <Icon className={styles.stir} />
    <span className="inline-flex items-baseline">
      {label}
      <span aria-hidden className="ml-0.5 inline-flex">
        {[0, 160, 320].map(delay => (
          <span
            key={delay}
            className={styles.dot}
            style={{ animationDelay: `${delay}ms` }}
          >
            .
          </span>
        ))}
      </span>
    </span>
  </>
);
