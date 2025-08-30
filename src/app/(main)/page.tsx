import Capture from "@/components/Capture";
import { Logo } from "@/components/icons";

export default function HomePage() {
  return (
    <div className="container mx-auto max-w-2xl px-4 py-8">
      <header className="flex items-center gap-2 mb-8">
        <Logo className="w-8 h-8 text-primary" />
        <h1 className="text-3xl font-bold font-headline text-primary">
          TerraVibe
        </h1>
      </header>
      <p className="text-muted-foreground mb-6 text-center">
        Discover the hidden music of nature. Upload a photo of any natural object—plants, animals, and more—to generate a unique sound.
      </p>
      <Capture />
    </div>
  );
}
