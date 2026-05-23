"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

interface DeleteCardButtonProps {
  cardId: string;
  photoUrls: string[];
}

export function DeleteCardButton({ cardId, photoUrls }: DeleteCardButtonProps) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    const confirmed = window.confirm("确定要删除这张名片吗？此操作不可恢复。");
    if (!confirmed) return;

    setDeleting(true);
    try {
      const supabase = createClient();

      // Delete storage files
      for (const url of photoUrls) {
        try {
          const urlObj = new URL(url);
          const path = urlObj.pathname.split("/card-photos/")[1];
          if (path) {
            await supabase.storage.from("card-photos").remove([path]);
          }
        } catch {
          // Skip individual file deletion errors
        }
      }

      // Delete card (CASCADE deletes card_photos)
      const { error } = await supabase.from("cards").delete().eq("id", cardId);

      if (error) {
        toast.error("删除失败：" + error.message);
        return;
      }

      toast.success("名片已删除");
      router.push("/");
    } catch {
      toast.error("删除失败，请重试");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      onClick={handleDelete}
      disabled={deleting}
    >
      <Trash2 className="size-4" />
    </Button>
  );
}
