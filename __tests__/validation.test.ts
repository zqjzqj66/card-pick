import { describe, it, expect } from "vitest";
import { cardSchema, parseOcrResult } from "@/lib/validation";

describe("cardSchema", () => {
  it("应该接受有效的名片数据", () => {
    const result = cardSchema.safeParse({
      name: "张三",
      title: "工程师",
      company: "ABC公司",
      phone: "13800138000",
      email: "zhangsan@example.com",
    });
    expect(result.success).toBe(true);
  });

  it("应该拒绝没有姓名的名片", () => {
    const result = cardSchema.safeParse({
      name: "",
      title: "工程师",
    });
    expect(result.success).toBe(false);
  });

  it("应该允许可选字段为空", () => {
    const result = cardSchema.safeParse({
      name: "李四",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.phone).toBe("");
      expect(result.data.email).toBe("");
    }
  });

  it("应该验证邮箱格式", () => {
    const result = cardSchema.safeParse({
      name: "王五",
      email: "invalid-email",
    });
    expect(result.success).toBe(false);
  });
});

describe("parseOcrResult", () => {
  it("应该解析百度OCR返回的结构化数据", () => {
    const baiduResult = {
      words_result: {
        NAME: "张三",
        TITLE: "高级工程师",
        COMPANY: "ABC科技有限公司",
        MOBILE: "13800138000",
        EMAIL: "zhangsan@abc.com",
        ADDRESS: "北京市朝阳区xxx",
      },
    };
    const parsed = parseOcrResult(baiduResult);
    expect(parsed.name).toBe("张三");
    expect(parsed.title).toBe("高级工程师");
    expect(parsed.company).toBe("ABC科技有限公司");
    expect(parsed.phone).toBe("13800138000");
    expect(parsed.email).toBe("zhangsan@abc.com");
    expect(parsed.address).toBe("北京市朝阳区xxx");
  });

  it("应该处理缺失的OCR字段", () => {
    const baiduResult = {
      words_result: {
        NAME: "李四",
      },
    };
    const parsed = parseOcrResult(baiduResult);
    expect(parsed.name).toBe("李四");
    expect(parsed.phone).toBe("");
    expect(parsed.email).toBe("");
  });

  it("应该处理空的OCR结果", () => {
    const baiduResult = { words_result: {} };
    const parsed = parseOcrResult(baiduResult);
    expect(parsed.name).toBe("");
  });
});
