import Portal from "./Portal";
import "./portal.css";
export const metadata = {
  title: { absolute: "Sara · Receptionist workspace" },
  robots: { index: false, follow: false },
  referrer: "no-referrer" as const,
};
export default function Page() {
  return (
    <main id="main-content" className="sara-office">
      <Portal />
    </main>
  );
}
