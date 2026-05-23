import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { EditCardForm } from "./edit-form";
import { Button } from "@/components/ui/button";

export default async function EditCardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const supabase = await createClient();

  const { data: card } = await supabase
    .from("cards")
    .select("*, card_photos(*)")
    .eq("id", id)
    .single();

  if (!card) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-lg space-y-6 p-4 pb-24">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href={`/card/${id}`}>
          <Button variant="ghost" size="icon-sm">
            <ArrowLeft className="size-5" />
          </Button>
        </Link>
        <h1 className="text-lg font-semibold">编辑名片</h1>
      </div>

      <EditCardForm card={card} />
    </div>
  );
}
