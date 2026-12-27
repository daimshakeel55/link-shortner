import { PointerGlow } from "@/components/shared/pointer-glow";
import styles from "@/components/dashboard/dashboard-motion.module.css";

export default function DashboardTemplate({ children }: { children: React.ReactNode }) {
  return <div className={styles.page}><PointerGlow cardsOnly />{children}</div>;
}
