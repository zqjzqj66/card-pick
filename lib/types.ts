export interface Card {
  id: string;
  user_id: string;
  name: string;
  title: string;
  company: string;
  phone: string;
  email: string;
  address: string;
  website: string;
  wechat: string;
  weibo: string;
  linkedin: string;
  notes: string;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export interface CardPhoto {
  id: string;
  card_id: string;
  photo_url: string;
  sort_order: number;
  created_at: string;
}

export interface CardWithPhotos extends Card {
  photos: CardPhoto[];
}

export interface BaiduOcrResult {
  words_result: Record<string, string>;
  words_result_num: number;
  log_id: number;
}

export interface ParsedCard {
  name: string;
  title: string;
  company: string;
  phone: string;
  email: string;
  address: string;
  website: string;
}
