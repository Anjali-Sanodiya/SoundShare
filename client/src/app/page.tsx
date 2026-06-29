import { Music, TrendingUp, DollarSign, Radio } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: Music,
    title: "Artist Registration",
    description: "Artists register tracks with customizable revenue splits and share offerings.",
  },
  {
    icon: TrendingUp,
    title: "Fan Investment",
    description: "Fans buy shares in tracks and earn a percentage of streaming revenue.",
  },
  {
    icon: DollarSign,
    title: "Revenue Distribution",
    description: "Streaming revenue is automatically split between artists and investors.",
  },
  {
    icon: Radio,
    title: "Real-Time Tracking",
    description: "Track payouts, monitor share values, and view live activity feed.",
  },
];

export default function Home() {
  return (
    <div className="flex flex-col items-center">
      {/* Hero */}
      <section className="text-center max-w-3xl mx-auto py-16 md:py-24">
        <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-4">
          SoundShare
        </h1>
        <p className="text-xl text-zinc-600 dark:text-zinc-400 mb-8">
          A decentralized music royalty platform where artists raise capital from
          fans and share streaming revenue transparently on Stellar Soroban.
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/app">
            <Button size="lg" className="text-base">
              Launch App
            </Button>
          </Link>
          <Link href="/dashboard">
            <Button variant="outline" size="lg" className="text-base">
              Dashboard
            </Button>
          </Link>
        </div>
      </section>

      {/* How It Works */}
      <section className="w-full max-w-5xl py-16">
        <h2 className="text-2xl font-bold text-center mb-12">How It Works</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-xl font-bold text-blue-600">1</span>
            </div>
            <h3 className="font-semibold mb-2">Artist Registers Track</h3>
            <p className="text-sm text-zinc-500">
              Artists set total shares, price per share, and revenue split percentage.
            </p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-xl font-bold text-purple-600">2</span>
            </div>
            <h3 className="font-semibold mb-2">Fans Invest</h3>
            <p className="text-sm text-zinc-500">
              Fans purchase shares in tracks they believe in, becoming stakeholders.
            </p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-xl font-bold text-green-600">3</span>
            </div>
            <h3 className="font-semibold mb-2">Revenue Splits</h3>
            <p className="text-sm text-zinc-500">
              Streaming revenue is distributed proportionally to all shareholders.
            </p>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="w-full max-w-5xl py-16 border-t border-zinc-200 dark:border-zinc-800">
        <h2 className="text-2xl font-bold text-center mb-12">Features</h2>
        <div className="grid md:grid-cols-2 gap-6">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="flex gap-4 p-6 rounded-xl border border-zinc-200 dark:border-zinc-800"
            >
              <feature.icon className="h-8 w-8 text-blue-600 shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold mb-1">{feature.title}</h3>
                <p className="text-sm text-zinc-500">{feature.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
