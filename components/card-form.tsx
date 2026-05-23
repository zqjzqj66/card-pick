"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { cardSchema, type CardFormData } from "@/lib/validation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { TagManager } from "@/components/tag-manager";

interface CardFormProps {
  defaultValues?: Partial<CardFormData>;
  onSubmit: (data: CardFormData) => Promise<void>;
  submitLabel?: string;
  loading?: boolean;
}

export function CardForm({
  defaultValues,
  onSubmit,
  submitLabel = "保存",
  loading = false,
}: CardFormProps) {
  const defaultFormValues: CardFormData = {
    name: "",
    title: "",
    company: "",
    phone: "",
    email: "",
    address: "",
    website: "",
    wechat: "",
    weibo: "",
    linkedin: "",
    notes: "",
    tags: [],
    ...defaultValues,
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CardFormData>({
    resolver: zodResolver(cardSchema) as never,
    defaultValues: defaultFormValues,
  });

  const [tags, setTags] = useState<string[]>(defaultValues?.tags ?? []);

  function handleFormSubmit(data: CardFormData) {
    return onSubmit({ ...data, tags });
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* 基础信息 */}
      <section className="space-y-4">
        <h3 className="text-sm font-semibold text-muted-foreground">
          基础信息
        </h3>

        <div className="space-y-1.5">
          <Label htmlFor="name">
            姓名 <span className="text-destructive">*</span>
          </Label>
          <Input id="name" {...register("name")} placeholder="请输入姓名" />
          {errors.name && (
            <p className="text-xs text-destructive">{errors.name.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="title">职位</Label>
          <Input id="title" {...register("title")} placeholder="请输入职位" />
          {errors.title && (
            <p className="text-xs text-destructive">{errors.title.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="company">公司</Label>
          <Input
            id="company"
            {...register("company")}
            placeholder="请输入公司名称"
          />
          {errors.company && (
            <p className="text-xs text-destructive">
              {errors.company.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="phone">手机</Label>
          <Input
            id="phone"
            {...register("phone")}
            placeholder="请输入手机号码"
          />
          {errors.phone && (
            <p className="text-xs text-destructive">{errors.phone.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="email">邮箱</Label>
          <Input
            id="email"
            type="email"
            {...register("email")}
            placeholder="请输入邮箱地址"
          />
          {errors.email && (
            <p className="text-xs text-destructive">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="address">地址</Label>
          <Input
            id="address"
            {...register("address")}
            placeholder="请输入地址"
          />
          {errors.address && (
            <p className="text-xs text-destructive">
              {errors.address.message}
            </p>
          )}
        </div>
      </section>

      <Separator />

      {/* 社交账号 */}
      <section className="space-y-4">
        <h3 className="text-sm font-semibold text-muted-foreground">
          社交账号
        </h3>

        <div className="space-y-1.5">
          <Label htmlFor="wechat">微信</Label>
          <Input
            id="wechat"
            {...register("wechat")}
            placeholder="请输入微信号"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="weibo">微博</Label>
          <Input
            id="weibo"
            {...register("weibo")}
            placeholder="请输入微博账号"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="linkedin">LinkedIn</Label>
          <Input
            id="linkedin"
            {...register("linkedin")}
            placeholder="请输入 LinkedIn 链接"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="website">网站</Label>
          <Input
            id="website"
            {...register("website")}
            placeholder="请输入网站地址"
          />
          {errors.website && (
            <p className="text-xs text-destructive">
              {errors.website.message}
            </p>
          )}
        </div>
      </section>

      <Separator />

      {/* 标签 */}
      <section className="space-y-4">
        <h3 className="text-sm font-semibold text-muted-foreground">标签</h3>

        <div className="space-y-1.5">
          <Label>添加标签</Label>
          <TagManager tags={tags} onChange={setTags} />
        </div>
      </section>

      <Separator />

      {/* 备注 */}
      <section className="space-y-4">
        <h3 className="text-sm font-semibold text-muted-foreground">备注</h3>

        <div className="space-y-1.5">
          <Textarea
            {...register("notes")}
            placeholder="添加备注信息..."
            rows={3}
          />
        </div>
      </section>

      <Button type="submit" className="w-full" disabled={loading}>
        {loading && <Loader2 className="size-4 animate-spin" />}
        {submitLabel}
      </Button>
    </form>
  );
}
