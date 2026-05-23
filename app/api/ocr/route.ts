import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { recognizeCard, parseOcrResponse } from "@/lib/ocr";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "未授权" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("image") as File | null;

  if (!file) {
    return NextResponse.json(
      { error: "请提供图片文件" },
      { status: 400 }
    );
  }

  const bytes = await file.arrayBuffer();
  const base64 = Buffer.from(bytes).toString("base64");

  const ocrResult = await recognizeCard(base64);
  if (!ocrResult) {
    return NextResponse.json(
      { error: "名片识别失败，请重新拍照" },
      { status: 422 }
    );
  }

  const parsed = parseOcrResponse(ocrResult);

  return NextResponse.json({ data: parsed });
}
