'use client';

/**
 * Redirect — the Graphics CMS moved into the Design Studio:
 * Admin → Design Studio → Asset Library
 */
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function GraphicsRedirect() {
  const router = useRouter();
  useEffect(() => { router.replace('/admin/design-studio/graphics'); }, [router]);
  return null;
}
