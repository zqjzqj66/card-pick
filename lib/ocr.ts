import type { ParsedCard } from "@/lib/types";
import { parseOcrResult } from "@/lib/validation";

interface BaiduTokenResponse {
  access_token: string;
  expires_in: number;
}

let tokenCache: { token: string; expiresAt: number } | null = null;

export async function getAccessToken(): Promise<string> {
  if (tokenCache && Date.now() < tokenCache.expiresAt) {
    return tokenCache.token;
  }

  const res = await fetch(
    `https://aip.baidubce.com/oauth/2.0/token?grant_type=client_credentials&client_id=${process.env.BAIDU_OCR_API_KEY}&client_secret=${process.env.BAIDU_OCR_SECRET_KEY}`,
    { method: "POST" }
  );

  const data: BaiduTokenResponse = await res.json();
  tokenCache = {
    token: data.access_token,
    expiresAt: Date.now() + (data.expires_in - 60) * 1000,
  };
  return tokenCache.token;
}

export async function recognizeCard(
  imageBase64: string
): Promise<Record<string, unknown> | null> {
  const token = await getAccessToken();
  const res = await fetch(
    `https://aip.baidubce.com/rest/2.0/ocr/v1/business_card?access_token=${token}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: `image=${encodeURIComponent(imageBase64)}`,
    }
  );

  const data = await res.json();
  if (data.error_code) {
    return null;
  }
  return data;
}

/**
 * 解析百度 OCR API 的完整响应（包含 error_code 检查）。
 * 内部复用 validation.ts 中的 parseOcrResult 做字段映射。
 */
export function parseOcrResponse(
  response: Record<string, unknown>
): ParsedCard | null {
  if (response.error_code) {
    return null;
  }

  const wordsResult = (response.words_result ?? {}) as Record<string, string>;
  return parseOcrResult({ words_result: wordsResult });
}
