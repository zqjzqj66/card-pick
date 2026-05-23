import { z } from "zod";
import type { ParsedCard } from "@/lib/types";

export const cardSchema = z.object({
  name: z.string().min(1, "姓名不能为空"),
  title: z.string().default(""),
  company: z.string().default(""),
  phone: z.string().default(""),
  email: z
    .string()
    .default("")
    .refine((val) => val === "" || z.string().email().safeParse(val).success, {
      message: "邮箱格式不正确",
    }),
  address: z.string().default(""),
  website: z
    .string()
    .default("")
    .refine((val) => val === "" || z.string().url().safeParse(val).success, {
      message: "网站地址格式不正确",
    }),
  wechat: z.string().default(""),
  weibo: z.string().default(""),
  linkedin: z.string().default(""),
  notes: z.string().default(""),
  tags: z.array(z.string()).default([]),
});

export type CardFormData = z.infer<typeof cardSchema>;

const BAIDU_FIELD_MAP: Record<string, keyof ParsedCard> = {
  NAME: "name",
  TITLE: "title",
  COMPANY: "company",
  MOBILE: "phone",
  TEL: "phone",
  EMAIL: "email",
  ADDRESS: "address",
  URL: "website",
};

export function parseOcrResult(
  result: { words_result: Record<string, string> }
): ParsedCard {
  const parsed: ParsedCard = {
    name: "",
    title: "",
    company: "",
    phone: "",
    email: "",
    address: "",
    website: "",
  };

  for (const [baiduKey, value] of Object.entries(
    result.words_result ?? {}
  )) {
    const localKey = BAIDU_FIELD_MAP[baiduKey];
    if (localKey) {
      (parsed as unknown as Record<string, string>)[localKey] = value;
    }
  }

  return parsed;
}
