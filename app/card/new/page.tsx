"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, ScanText, PenLine } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import type { CardFormData } from "@/lib/validation";
import type { ParsedCard } from "@/lib/types";
import { PhotoUpload } from "@/components/photo-upload";
import { CardForm } from "@/components/card-form";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type Step = "photo" | "form";

export default function NewCardPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("photo");
  const [photos, setPhotos] = useState<File[]>([]);
  const [ocrDefaults, setOcrDefaults] = useState<Partial<CardFormData>>({});
  const [recognizing, setRecognizing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // OCR recognition
  const handleRecognize = async () => {
    if (photos.length === 0) {
      toast.error("请先选择或拍摄名片照片");
      return;
    }

    setRecognizing(true);
    try {
      const formData = new FormData();
      formData.append("image", photos[0]);

      const res = await fetch("/api/ocr", {
        method: "POST",
        body: formData,
      });

      const json = await res.json();

      if (!res.ok) {
        toast.error(json.error || "识别失败，请重试");
        setOcrDefaults({});
      } else {
        const data = json.data as ParsedCard | null;
        if (data) {
          setOcrDefaults({
            name: data.name || "",
            title: data.title || "",
            company: data.company || "",
            phone: data.phone || "",
            email: data.email || "",
            address: data.address || "",
            website: data.website || "",
          });
          toast.success("名片识别成功");
        } else {
          setOcrDefaults({});
          toast.error("未能识别名片信息，请手动输入");
        }
      }
    } catch {
      toast.error("网络错误，请重试");
      setOcrDefaults({});
    } finally {
      setRecognizing(false);
      setStep("form");
    }
  };

  // Skip OCR, go directly to form
  const handleManualInput = () => {
    setOcrDefaults({});
    setStep("form");
  };

  // Submit card data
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

      // 1. Insert card record
      const { data: cardData, error: cardError } = await supabase
        .from("cards")
        .insert({
          user_id: user.id,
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
        .select("id")
        .single();

      if (cardError) {
        toast.error("保存失败：" + cardError.message);
        return;
      }

      const cardId = cardData.id;

      // 2. Upload photos and insert records
      for (let i = 0; i < photos.length; i++) {
        const file = photos[i];
        const ext = file.name.split(".").pop() || "jpg";
        const path = `${user.id}/${cardId}/${Date.now()}-${i}.${ext}`;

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
          card_id: cardId,
          photo_url: publicUrl,
          sort_order: i,
        });
      }

      toast.success("名片创建成功");
      router.push("/");
    } catch {
      toast.error("保存失败，请重试");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg space-y-6 p-4 pb-24">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/">
          <Button variant="ghost" size="icon-sm">
            <ArrowLeft className="size-5" />
          </Button>
        </Link>
        <h1 className="text-lg font-semibold">
          {step === "photo" ? "添加名片" : "编辑名片信息"}
        </h1>
      </div>

      {step === "photo" ? (
        <Card>
          <CardHeader>
            <CardTitle>上传名片照片</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <PhotoUpload
              photos={photos}
              onChange={setPhotos}
              maxPhotos={5}
            />

            <div className="flex flex-col gap-2 pt-2">
              <Button
                onClick={handleRecognize}
                disabled={recognizing || photos.length === 0}
              >
                {recognizing ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <ScanText className="size-4" />
                )}
                {recognizing ? "识别中..." : "识别名片"}
              </Button>
              <Button
                variant="outline"
                onClick={handleManualInput}
                disabled={recognizing}
              >
                <PenLine className="size-4" />
                手动输入
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>名片信息</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-6">
              <PhotoUpload
                photos={photos}
                onChange={setPhotos}
                maxPhotos={5}
              />
            </div>
            <CardForm
              defaultValues={ocrDefaults}
              onSubmit={handleSubmit}
              submitLabel="保存名片"
              loading={submitting}
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
