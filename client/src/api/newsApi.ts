import { apiRequest } from './http';
import type {
  ArticleDetail,
  ArticlesResponse,
  AuthResponse,
  Category,
  FeedResponse,
  MeResponse,
  ArticleSummary,
} from '../types/news';

export function fetchCategories(): Promise<Category[]> {
  return apiRequest<Category[]>('/categories');
}

export function fetchArticles(params: {
  category?: string;
  search?: string;
  sort?: 'newest' | 'oldest';
  token?: string | null;
}): Promise<ArticlesResponse> {
  const query = new URLSearchParams();
  if (params.category && params.category !== 'all') {
    query.set('category', params.category);
  }
  if (params.search && params.search.trim()) {
    query.set('search', params.search.trim());
  }
  if (params.sort) {
    query.set('sort', params.sort);
  }

  const qs = query.toString();
  const path = qs ? `/articles?${qs}` : '/articles';

  return apiRequest<ArticlesResponse>(path, { token: params.token });
}

export function fetchArticleById(
  id: number,
  token?: string | null
): Promise<ArticleDetail> {
  return apiRequest<ArticleDetail>(`/articles/${id}`, { token });
}

export function loginRequest(payload: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/auth/login', {
    method: 'POST',
    body: payload,
  });
}

export function registerRequest(payload: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/auth/register', {
    method: 'POST',
    body: payload,
  });
}

export function fetchMe(token: string): Promise<MeResponse> {
  return apiRequest<MeResponse>('/auth/me', { token });
}

export function fetchPersonalFeed(
  token: string,
  search?: string
): Promise<FeedResponse> {
  const query = new URLSearchParams();
  if (search && search.trim()) {
    query.set('search', search.trim());
  }
  const qs = query.toString();
  const path = qs ? `/feed?${qs}` : '/feed';
  return apiRequest<FeedResponse>(path, { token });
}

export function updateSubscribedTopics(
  token: string,
  categoryIds: number[]
): Promise<{ topicIds: number[] }> {
  return apiRequest<{ topicIds: number[] }>('/feed/topics', {
    method: 'PUT',
    body: { categoryIds },
    token,
  });
}

export function fetchBookmarks(token: string): Promise<ArticleSummary[]> {
  return apiRequest<ArticleSummary[]>('/bookmarks', { token });
}

export function addBookmark(
  token: string,
  articleId: number
): Promise<{ articleId: number; isBookmarked: boolean }> {
  return apiRequest<{ articleId: number; isBookmarked: boolean }>(
    `/bookmarks/${articleId}`,
    {
      method: 'POST',
      token,
    }
  );
}

export function removeBookmark(
  token: string,
  articleId: number
): Promise<{ articleId: number; isBookmarked: boolean }> {
  return apiRequest<{ articleId: number; isBookmarked: boolean }>(
    `/bookmarks/${articleId}`,
    {
      method: 'DELETE',
      token,
    }
  );
}
