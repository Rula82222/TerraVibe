import BottomNav from "@/components/BottomNav";
import { PlantProvider } from "@/context/PlantContext";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PlantProvider>
      <div className="flex flex-col h-full">
        <main className="flex-1 overflow-y-auto pb-20">{children}</main>
        <BottomNav />
      </div>
    </PlantProvider>
  );
}
