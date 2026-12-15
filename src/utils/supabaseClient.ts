import { createClient } from '@supabase/supabase-js';
import type { Route } from '../types/route';
import { initialRoutes } from '../data/mockRoutes';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  '';

export const isSupabaseConfigured = Boolean(
  supabaseUrl && supabaseAnonKey && !supabaseUrl.includes('your-project')
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export interface DbRouteRow {
  id: string;
  title: string;
  province: string;
  city: string;
  category: 'shape' | 'city' | 'trail' | 'speed';
  shape_tag?: string | null;
  distance_km: number;
  elevation_m: number;
  estimated_time?: string | null;
  difficulty?: 'EASY' | 'MODERATE' | 'HARD' | null;
  author: string;
  author_platform?: 'instagram' | 'tiktok' | 'strava' | null;
  author_handle?: string | null;
  downloads: number;
  likes: number;
  coordinates: [number, number][];
  description?: string | null;
  surface?: string | null;
  created_at?: string;
}

export function dbRowToRoute(row: DbRouteRow): Route {
  return {
    id: row.id,
    title: row.title,
    province: row.province,
    city: row.city,
    category: row.category || 'shape',
    shapeTag: row.shape_tag || undefined,
    distanceKm: Number(row.distance_km),
    elevationM: Number(row.elevation_m || 0),
    estimatedTime:
      row.estimated_time || `~${Math.round(Number(row.distance_km) * 6)} min`,
    difficulty: row.difficulty || 'MODERATE',
    author: row.author,
    authorPlatform: row.author_platform || undefined,
    authorHandle: row.author_handle || undefined,
    downloads: Number(row.downloads || 0),
    likes: Number(row.likes || 0),
    coordinates: Array.isArray(row.coordinates) ? row.coordinates : [],
    description: row.description || '',
    surface: row.surface || 'Paved Asphalt & Road',
    createdAt: row.created_at || new Date().toISOString().split('T')[0],
  };
}

export function routeToDbRow(route: Route): DbRouteRow {
  return {
    id: route.id,
    title: route.title,
    province: route.province,
    city: route.city,
    category: route.category,
    shape_tag: route.shapeTag || null,
    distance_km: route.distanceKm,
    elevation_m: route.elevationM,
    estimated_time: route.estimatedTime,
    difficulty: route.difficulty,
    author: route.author,
    author_platform: route.authorPlatform || null,
    author_handle: route.authorHandle || null,
    downloads: route.downloads,
    likes: route.likes,
    coordinates: route.coordinates,
    description: route.description,
    surface: route.surface,
    created_at: route.createdAt,
  };
}

/**
 * Fetch all routes from Supabase.
 * If database table is empty, seeds the initial mock routes automatically!
 */
export async function getRoutesFromSupabase(): Promise<Route[]> {
  if (!supabase) {
    return initialRoutes;
  }

  try {
    const { data, error } = await supabase
      .from('routes')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.warn('[Supabase] Error fetching routes, using fallback:', error.message);
      return initialRoutes;
    }

    if (!data || data.length === 0) {
      // Seed default curated routes to Supabase so table isn't empty!
      console.log('[Supabase] Table empty, auto-seeding initial routes...');
      const rowsToInsert = initialRoutes.map(routeToDbRow);
      await supabase.from('routes').insert(rowsToInsert);
      return initialRoutes;
    }

    return (data as DbRouteRow[]).map(dbRowToRoute);
  } catch (err) {
    console.error('[Supabase] Failed to load routes:', err);
    return initialRoutes;
  }
}

/**
 * Insert a newly uploaded route to Supabase
 */
export async function saveRouteToSupabase(
  newRoute: Route
): Promise<{ success: boolean; error?: string }> {
  if (!supabase) {
    return { success: true };
  }

  try {
    const row = routeToDbRow(newRoute);
    const { error } = await supabase.from('routes').insert([row]);
    if (error) {
      console.error('[Supabase] Failed to insert route:', error.message);
      return { success: false, error: error.message };
    }
    return { success: true };
  } catch (err) {
    console.error('[Supabase] Unexpected error saving route:', err);
    return { success: false, error: 'Unexpected network error.' };
  }
}

/**
 * Increment download count atomically in Supabase via RPC
 */
export async function incrementDownloadInSupabase(routeId: string): Promise<void> {
  if (!supabase) return;

  try {
    const { error } = await supabase.rpc('increment_route_download', {
      route_id: routeId,
    });
    if (error) {
      console.warn('[Supabase] Failed to increment download count:', error.message);
    }
  } catch (err) {
    console.error('[Supabase] Failed to update download count:', err);
  }
}

/**
 * Toggle like count atomically in Supabase via RPC (+1 or -1)
 */
export async function updateLikeInSupabase(routeId: string, delta: 1 | -1): Promise<void> {
  if (!supabase) return;

  try {
    const { error } = await supabase.rpc('toggle_route_like', {
      route_id: routeId,
      delta,
    });
    if (error) {
      console.warn('[Supabase] Failed to update like count:', error.message);
    }
  } catch (err) {
    console.error('[Supabase] Failed to update like count:', err);
  }
}

/**
 * Update full route details in Supabase (Admin edit action)
 */
export async function updateRouteInSupabase(route: Route): Promise<boolean> {
  if (!supabase) return false;

  try {
    const row = routeToDbRow(route);
    const { error } = await supabase
      .from('routes')
      .update(row)
      .eq('id', route.id);

    if (error) {
      console.error('[Supabase] Failed to update route:', error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.error('[Supabase] Error updating route:', err);
    return false;
  }
}

/**
 * Delete route in Supabase (Admin action)
 */
export async function deleteRouteInSupabase(routeId: string): Promise<boolean> {
  if (!supabase) return false;

  try {
    const { error } = await supabase.from('routes').delete().eq('id', routeId);
    if (error) {
      console.error('[Supabase] Delete error:', error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.error('[Supabase] Failed to delete route:', err);
    return false;
  }
}

/**
 * Fetch QRIS support toggle status from site_settings table
 */
export async function getQrisSettingFromSupabase(): Promise<boolean> {
  if (!supabase) return true;

  try {
    const { data, error } = await supabase
      .from('site_settings')
      .select('value')
      .eq('key', 'qris_support_enabled')
      .single();

    if (error || !data) return true;
    return data.value === true || data.value === 'true';
  } catch {
    return true;
  }
}

/**
 * Update QRIS support toggle status in site_settings table
 */
export async function setQrisSettingInSupabase(enabled: boolean): Promise<void> {
  if (!supabase) return;

  try {
    await supabase.from('site_settings').upsert({
      key: 'qris_support_enabled',
      value: enabled,
    });
  } catch (err) {
    console.error('[Supabase] Failed to update QRIS setting:', err);
  }
}

/**
 * Sign in as admin via Supabase Auth (Email & Password)
 */
export async function signInAdminWithSupabase(
  email: string,
  password: string
): Promise<{ success: boolean; error?: string }> {
  if (!supabase) {
    return {
      success: false,
      error: 'Supabase is not configured. Check your environment variables.',
    };
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.session) {
      return {
        success: false,
        error: error?.message || 'Authentication failed.',
      };
    }

    return { success: true };
  } catch (err) {
    console.error('[Supabase] Admin sign-in error:', err);
    return {
      success: false,
      error: 'Unexpected error while authenticating.',
    };
  }
}

/**
 * Sign out current admin session from Supabase Auth
 */
export async function signOutAdminFromSupabase(): Promise<void> {
  if (!supabase) return;

  try {
    await supabase.auth.signOut();
  } catch (err) {
    console.error('[Supabase] Failed to sign out admin:', err);
  }
}
