import { getThemeParams } from '@/lib/study-data';

export const dynamicParams = false;

export function generateStaticParams() {
  return getThemeParams();
}

export default function ThemeLayout({ children }) {
  return children;
}
