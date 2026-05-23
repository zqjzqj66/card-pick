import { describe, it, expect } from "vitest";
import { parseOcrResponse } from "@/lib/ocr";

describe("parseOcrResponse", () => {
  it("应该解析成功的 OCR 响应", () => {
    const response = {
      words_result: {
        NAME: "张三",
        TITLE: "CEO",
        COMPANY: "ABC科技",
        MOBILE: "13800138000",
        EMAIL: "zhangsan@abc.com",
        ADDRESS: "北京市海淀区",
      },
      words_result_num: 6,
      log_id: 123456,
    };

    const result = parseOcrResponse(response);
    expect(result).not.toBeNull();
    expect(result!.name).toBe("张三");
    expect(result!.title).toBe("CEO");
    expect(result!.company).toBe("ABC科技");
    expect(result!.phone).toBe("13800138000");
    expect(result!.email).toBe("zhangsan@abc.com");
  });

  it("应该处理空结果", () => {
    const response = {
      words_result: {},
      words_result_num: 0,
      log_id: 123,
    };
    const result = parseOcrResponse(response);
    expect(result).not.toBeNull();
    expect(result!.name).toBe("");
    expect(result!.phone).toBe("");
  });

  it("应该处理识别失败的响应", () => {
    const response = {
      error_code: 1,
      error_msg: "image format error",
    };
    const result = parseOcrResponse(response);
    expect(result).toBeNull();
  });
});
