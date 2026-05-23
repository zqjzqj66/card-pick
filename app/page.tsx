import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { CardCard } from "@/components/card-card";
import { BottomNav } from "@/components/bottom-nav";

export default async function HomePage() {
  const supabase = await createClient();

  const { data: cards } = await supabase
    .from("cards")
    .select("*, card_photos(*)")
    .order("created_at", { ascending: false });

  return (
    <>
      <div className="flex min-h-dvh flex-col">
        {/* Header */}
        <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="mx-auto flex h-14 max-w-lg items-center justify-between px-4">
            <h1 className="text-lg font-semibold">拾片</h1>
            <Button asChild size="sm" className="hidden md:inline-flex">
              <Link href="/card/new">
                <PlusCircle className="size-4" />
                添加名片
              </Link>
            </Button>
          </div>
        </header>

        {/* Content */}
        <main className="mx-auto w-full max-w-lg flex-1 px-4 py-4 pb-20 md:pb-4">
          {cards && cards.length > 0 ? (
            <div className="flex flex-col gap-3">
              {cards.map((card) => (
                <CardCard
                  key={card.id}
                  card={{
                    ...card,
                    tags: Array.isArray(card.tags)
                      ? (card.tags as string[])
                      : null,
                  }}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
              <div className="flex size-16 items-center justify-center rounded-full bg-muted">
                <PlusCircle className="size-8 text-muted-foreground" />
              </div>
              <div>
                <p className="text-lg font-medium">还没有名片</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  点击下方按钮添加您的第一张名片
                </p>
              </div>
              <Button asChild>
                <Link href="/card/new">添加名片</Link>
              </Button>
            </div>
          )}
        </main>
      </div>

      <BottomNav />
    </>
  );
}
