"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import type { CardFormData } from "@/lib/validation";
import { PhotoUpload } from "@/components/photo-upload";
import { CardForm } from "@/components/card-form";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface EditCardFormProps {
  card: {
    id: string;
    name: string;
    title: string | null;
    company: string | null;
    phone: string | null;
    email: string | null;
    address: string | null;
    website: string | null;
    wechat: string | null;
    weibo: string | null;
    linkedin: string | null;
    notes: string | null;
    tags: any;
    card_photos: { id: string; photo_url: string; sort_order: number }[];
  };
}

export function EditCardForm({ card }: EditCardFormProps) {
  const router = useRouter();
  const [newPhotos, setNewPhotos] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const existingPhotos = card.card_photos ?? [];
  const tags = Array.isArray(card.tags) ? card.tags : [];

  const handleSubmit = async (data: CardFormData) => {
    setSubmitting(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        toast.error("请先登录");
        router.push("/auth/login");
        return;
      }

      // 1. Update card data
      const { error: updateError } = await supabase
        .from("cards")
        .update({
          name: data.name,
          title: data.title || null,
          company: data.company || null,
          phone: data.phone || null,
          email: data.email || null,
          address: data.address || null,
          website: data.website || null,
          wechat: data.wechat || null,
          weibo: data.weibo || null,
          linkedin: data.linkedin || null,
          notes: data.notes || null,
          tags: data.tags ?? [],
        })
        .eq("id", card.id);

      if (updateError) {
        toast.error("保存失败：" + updateError.message);
        return;
      }

      // 2. Upload new photos
      for (let i = 0; i < newPhotos.length; i++) {
        const file = newPhotos[i];
        const ext = file.name.split(".").pop() || "jpg";
        const path = `${user.id}/${card.id}/${Date.now()}-new-${i}.${ext}`;

        const { error: uploadError } = await supabase.storage
          .from("card-photos")
          .upload(path, file);

        if (uploadError) {
          toast.error(`照片 ${i + 1} 上传失败：${uploadError.message}`);
          continue;
        }

        const {
          data: { publicUrl },
        } = supabase.storage.from("card-photos").getPublicUrl(path);

        await supabase.from("card_photos").insert({
          card_id: card.id,
          photo_url: publicUrl,
          sort_order: existingPhotos.length + i,
        });
      }

      toast.success("名片更新成功");
      router.push(`/card/${card.id}`);
    } catch {
      toast.error("保存失败，请重试");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>名片信息</CardTitle>
      </CardHeader>
      <CardContent>
        {/* Existing photos (read-only display) */}
        {existingPhotos.length > 0 && (
          <div className="mb-6 space-y-2">
            <p className="text-sm font-medium text-muted-foreground">
              已有照片
            </p>
            <div className="grid grid-cols-3 gap-2">
              {existingPhotos.map((photo) => (
                <div
                  key={photo.id}
                  className="relative aspect-[3/2] overflow-hidden rounded-md border bg-muted"
                >
                  <Image
                    src={photo.photo_url}
                    alt="名片照片"
                    fill
                    unoptimized
                    className="object-cover"
                    sizes="(max-width: 640px) 30vw, 200px"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Add new photos */}
        <div className="mb-6">
          <p className="mb-2 text-sm font-medium text-muted-foreground">
            添加新照片
          </p>
          <PhotoUpload
            photos={newPhotos}
            onChange={setNewPhotos}
            maxPhotos={5 - existingPhotos.length}
          />
        </div>

        <CardForm
          defaultValues={{
            name: card.name,
            title: card.title ?? "",
            company: card.company ?? "",
            phone: card.phone ?? "",
            email: card.email ?? "",
            address: card.address ?? "",
            website: card.website ?? "",
            wechat: card.wechat ?? "",
            weibo: card.weibo ?? "",
            linkedin: card.linkedin ?? "",
            notes: card.notes ?? "",
            tags: tags,
          }}
          onSubmit={handleSubmit}
          submitLabel="保存修改"
          loading={submitting}
        />
      </CardContent>
    </Card>
  );
}
