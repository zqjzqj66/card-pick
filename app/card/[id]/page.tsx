import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  Phone,
  Mail,
  MessageCircle,
  MapPin,
  Globe,
  Pencil,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PhotoCarousel } from "@/components/photo-carousel";
import { DeleteCardButton } from "./delete-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export default async function CardDetailPage({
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

  const photos = card.card_photos ?? [];
  const tags = (card.tags as string[]) ?? [];

  return (
    <div className="mx-auto max-w-lg pb-24">
      {/* Header */}
      <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-background/95 px-4 py-3 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex items-center gap-3">
          <Link href="/">
            <Button variant="ghost" size="icon-sm">
              <ArrowLeft className="size-5" />
            </Button>
          </Link>
          <h1 className="text-lg font-semibold">{card.name}</h1>
        </div>
        <div className="flex items-center gap-1">
          <Link href={`/card/${id}/edit`}>
            <Button variant="ghost" size="icon-sm">
              <Pencil className="size-4" />
            </Button>
          </Link>
          <DeleteCardButton cardId={id} photoUrls={photos.map((p: { photo_url: string }) => p.photo_url)} />
        </div>
      </div>

      {/* Photo carousel */}
      {photos.length > 0 && <PhotoCarousel photos={photos} />}

      {/* Name & title */}
      <div className="px-4 pt-4">
        <h2 className="text-2xl font-bold">{card.name}</h2>
        {(card.title || card.company) && (
          <p className="mt-1 text-muted-foreground">
            {[card.title, card.company].filter(Boolean).join(" · ")}
          </p>
        )}
      </div>

      {/* Contact info */}
      <div className="mt-4 space-y-1 px-4">
        {card.phone && (
          <a
            href={`tel:${card.phone}`}
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-accent"
          >
            <Phone className="size-4 text-muted-foreground" />
            <span className="text-sm">{card.phone}</span>
          </a>
        )}
        {card.email && (
          <a
            href={`mailto:${card.email}`}
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-accent"
          >
            <Mail className="size-4 text-muted-foreground" />
            <span className="text-sm">{card.email}</span>
          </a>
        )}
        {card.wechat && (
          <div className="flex items-center gap-3 rounded-lg px-3 py-2.5">
            <MessageCircle className="size-4 text-muted-foreground" />
            <span className="text-sm">{card.wechat}</span>
          </div>
        )}
        {card.address && (
          <div className="flex items-center gap-3 rounded-lg px-3 py-2.5">
            <MapPin className="size-4 text-muted-foreground" />
            <span className="text-sm">{card.address}</span>
          </div>
        )}
        {card.website && (
          <a
            href={card.website}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-accent"
          >
            <Globe className="size-4 text-muted-foreground" />
            <span className="text-sm">{card.website}</span>
          </a>
        )}
      </div>

      {/* Tags */}
      {tags.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5 px-4">
          {tags.map((tag) => (
            <Badge key={tag} variant="secondary">
              {tag}
            </Badge>
          ))}
        </div>
      )}

      {/* Notes */}
      {card.notes && (
        <>
          <Separator className="my-4" />
          <div className="px-4">
            <h3 className="mb-2 text-sm font-semibold text-muted-foreground">
              备注
            </h3>
            <p className="whitespace-pre-wrap text-sm">{card.notes}</p>
          </div>
        </>
      )}
    </div>
  );
}
