import { Navbar } from "@/components/navigation/Navbar";
import { HomeClient } from "@/components/HomeClient";

export default function Home() {
  return (
    <main className="relative w-full h-screen overflow-hidden galaxy-bg">
      <Navbar />
      <HomeClient />
    </main>
  );
}

