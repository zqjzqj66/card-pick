import Link from "next/link";
import { Suspense } from "react";
import { PlusCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CardCard } from "@/components/card-card";
import { BottomNav } from "@/components/bottom-nav";
import { SearchBar } from "@/components/search-bar";

interface HomePageProps {
  searchParams: Promise<{ q?: string; tag?: string }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const { q, tag } = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("cards")
    .select("*, card_photos(*)")
    .order("created_at", { ascending: false });

  if (q) {
    query = query.or(
      `name.ilike.%${q}%,company.ilike.%${q}%,phone.ilike.%${q}%`
    );
  }

  const { data: cards } = await query;

  // Extract unique tags from all cards (before tag filtering, so filter buttons show all available tags)
  const allTags = Array.from(
    new Set(
      (cards ?? []).flatMap((card) =>
        Array.isArray(card.tags) ? (card.tags as string[]) : []
      )
    )
  ).sort();

  // Apply tag filter client-side
  const filteredCards = tag
    ? (cards ?? []).filter((card) =>
        Array.isArray(card.tags)
          ? (card.tags as string[]).includes(tag)
          : false
      )
    : cards;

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
          {/* Search */}
          <Suspense>
            <SearchBar />
          </Suspense>

          {/* Tag filters */}
          {allTags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {allTags.map((t) => (
                <Link key={t} href={tag === t ? "/" : `?${q ? `q=${encodeURIComponent(q)}&` : ""}tag=${encodeURIComponent(t)}`}>
                  <Badge
                    variant={tag === t ? "default" : "secondary"}
                    className="cursor-pointer"
                  >
                    {t}
                  </Badge>
                </Link>
              ))}
            </div>
          )}

          {/* Cards */}
          <div className="mt-4">
            {filteredCards && filteredCards.length > 0 ? (
              <div className="flex flex-col gap-3">
                {filteredCards.map((card) => (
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
                  <p className="text-lg font-medium">
                    {q ? "没有找到匹配的名片" : "还没有名片"}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {q
                      ? "尝试其他关键词搜索"
                      : "点击下方按钮添加您的第一张名片"}
                  </p>
                </div>
                {!q && (
                  <Button asChild>
                    <Link href="/card/new">添加名片</Link>
                  </Button>
                )}
              </div>
            )}
          </div>
        </main>
      </div>

      <BottomNav />
    </>
  );
}
