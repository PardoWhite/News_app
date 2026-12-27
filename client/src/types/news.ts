export interface Category {
  id: number;
  slug: string;
  name: string;
  color: string;
  description: string;
  articleCount?: number;
}

export interface ArticleCategory {
  id: number;
  slug: string;
  name: string;
  color: string;
}

export interface ArticleSummary {
  id: number;
  title: string;
  summary: string;
  sourceName: string;
  sourceUrl: string;
  readMinutes: number;
  publishedAt: string;
  category: ArticleCategory;
  isBookmarked: boolean;
}

export interface ArticleDetail extends ArticleSummary {
  content: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface MeResponse {
  user: User;
  topicIds: number[];
  topics: ArticleCategory[];
}

export interface ArticlesResponse {
  items: ArticleSummary[];
  total: number;
}

export interface FeedResponse {
  items: ArticleSummary[];
  subscribedCategories: ArticleCategory[];
}
