"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useContract } from "@/hooks/contract";
import { useWallet } from "@/hooks/wallet";
import { Loader2, UserPlus } from "lucide-react";
import { toast } from "sonner";

export function RegisterArtistForm() {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const { registerArtist } = useContract();
  const { isConnected } = useWallet();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    try {
      const txHash = await registerArtist(name.trim());
      toast.success("Artist registered! Transaction submitted", {
        description: `Tx: ${txHash.slice(0, 16)}...`,
      });
      setName("");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      toast.error("Failed to register artist", { description: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserPlus className="h-5 w-5" />
          Register as Artist
        </CardTitle>
        <CardDescription>
          Create your artist profile on SoundShare
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex gap-3">
          <Input
            placeholder="Artist name (e.g. Drake)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={loading || !isConnected}
            required
          />
          <Button type="submit" disabled={loading || !isConnected || !name.trim()}>
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Register"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
