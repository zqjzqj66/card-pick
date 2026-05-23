import Link from "next/link";
import Image from "next/image";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface CardCardProps {
  card: {
    id: string;
    name: string;
    title: string | null;
    company: string | null;
    tags: string[] | null;
    card_photos: { photo_url: string }[];
  };
}

export function CardCard({ card }: CardCardProps) {
  const firstPhoto = card.card_photos?.[0]?.photo_url;
  const initial = card.name.charAt(0);
  const displayTags = card.tags?.slice(0, 3) ?? [];

  return (
    <Link href={`/card/${card.id}`}>
      <Card className="transition-shadow hover:shadow-md">
        <CardHeader className="flex-row items-center gap-3 pb-2">
          {/* Avatar */}
          {firstPhoto ? (
            <div className="relative size-12 shrink-0 overflow-hidden rounded-full">
              <Image
                src={firstPhoto}
                alt={card.name}
                fill
                className="object-cover"
                sizes="48px"
              />
            </div>
          ) : (
            <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-medium text-primary-foreground">
              {initial}
            </div>
          )}

          {/* Name, Title, Company */}
          <div className="min-w-0 flex-1">
            <CardTitle className="truncate text-base">{card.name}</CardTitle>
            {(card.title || card.company) && (
              <p className="truncate text-sm text-muted-foreground">
                {[card.title, card.company].filter(Boolean).join(" · ")}
              </p>
            )}
          </div>
        </CardHeader>

        {/* Tags */}
        {displayTags.length > 0 && (
          <CardContent className="flex flex-wrap gap-1 pt-0">
            {displayTags.map((tag) => (
              <Badge key={tag} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
          </CardContent>
        )}
      </Card>
    </Link>
  );
}
