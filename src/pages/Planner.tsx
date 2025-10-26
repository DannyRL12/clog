import { Layout } from "@/components/Layout";
import { ModernTimeGrid } from "@/components/planner/ModernTimeGrid";

export default function Planner() {
  return (
    <Layout>
      <div className="h-[calc(100vh-4rem)] overflow-hidden">
        <ModernTimeGrid />
      </div>
    </Layout>
  );
}
