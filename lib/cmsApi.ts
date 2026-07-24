import { apiUrl } from './config';

// Hardcoded client ID – single‑client setup
const CLIENT_ID = 1;

// ============================================================
// COMPONENTS
// ============================================================

export async function fetchComponents() {
  const res = await fetch(apiUrl(`/CMS/components.php?clientId=${CLIENT_ID}`));
  if (!res.ok) throw new Error('Failed to fetch components');
  const json = await res.json();
  return json.data; // array of components
}

export async function createComponent(data: any) {
  const payload = {
    ...data,
    client_id: CLIENT_ID,
  };
  const res = await fetch(apiUrl('/CMS/components.php'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to create component');
  const json = await res.json();
  return json.data; // created component
}

export async function updateComponent(id: number, data: any) {
  const res = await fetch(apiUrl(`/CMS/components.php?id=${id}`), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to update component');
  const json = await res.json();
  return json.data; // updated component
}

export async function deleteComponent(id: number) {
  const res = await fetch(apiUrl(`/CMS/components.php?id=${id}`), {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete component');
  return res.json(); // { message: ... }
}

export async function reorderComponents(items: { id: number; display_order: number }[]) {
  const res = await fetch(apiUrl('/CMS/components.php?action=reorder'), {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items }),
  });
  if (!res.ok) throw new Error('Failed to reorder components');
  return res.json(); // { message: ... }
}

// ============================================================
// PAGES (Contact & Support)
// ============================================================

export async function fetchPage(pageKey: 'contact' | 'support') {
  const res = await fetch(apiUrl(`/CMS/pages.php?clientId=${CLIENT_ID}&pageKey=${pageKey}`));
  if (!res.ok) throw new Error(`Failed to fetch page: ${pageKey}`);
  const json = await res.json();
  return json.data; // { client_id, page_key, settings, is_active }
}

export async function updatePage(pageKey: 'contact' | 'support', settings: any, isActive: boolean = true) {
  const res = await fetch(apiUrl(`/CMS/pages.php?clientId=${CLIENT_ID}&pageKey=${pageKey}`), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ settings, is_active: isActive }),
  });
  if (!res.ok) throw new Error(`Failed to update page: ${pageKey}`);
  const json = await res.json();
  return json.data; // updated page data
}

// ============================================================
// THEME
// ============================================================

export async function fetchTheme() {
  const res = await fetch(apiUrl(`/CMS/theme.php?clientId=${CLIENT_ID}`));
  if (!res.ok) throw new Error('Failed to fetch theme');
  const json = await res.json();
  return json.data; // theme object
}

export async function updateTheme(theme: any) {
  const res = await fetch(apiUrl(`/CMS/theme.php?clientId=${CLIENT_ID}`), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(theme),
  });
  if (!res.ok) throw new Error('Failed to update theme');
  const json = await res.json();
  return json.data; // updated theme
}

// ============================================================
// PUBLIC CONFIG (for frontend rendering)
// ============================================================

export async function fetchPageConfig(page: 'home' | 'contact' | 'support' = 'home') {
  const res = await fetch(apiUrl(`/CMS/config.php?clientId=${CLIENT_ID}&page=${page}`));
  if (!res.ok) throw new Error('Failed to fetch page config');
  const json = await res.json();
  return json.data; // { theme, branding, pages, components }
}