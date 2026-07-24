// lib/pageConfig.ts
import { apiUrl } from './config';

export interface PageConfig {
  theme: Record<string, any>;
  branding: {
    brandName: string | null;
    logoUrl: string | null;
    faviconUrl: string | null;
    footerText: string | null;
  };
  pages: {
    contact: Record<string, any>;
    support: Record<string, any>;
  };
  components: Array<{
    id: number;
    key: string;
    type: string;
    settings: Record<string, any>;
  }>;
}

export async function fetchPageConfig(page: 'home' | 'contact' | 'support' = 'home'): Promise<PageConfig> {
  const res = await fetch(apiUrl(`/CMS/config.php?clientId=1&page=${page}`));
  if (!res.ok) {
    throw new Error(`Failed to fetch page config: ${res.statusText}`);
  }
  const json = await res.json();
  return json.data;
}