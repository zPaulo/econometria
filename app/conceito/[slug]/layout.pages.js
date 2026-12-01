import { getConceptParams } from '@/lib/study-data';

export const dynamicParams = false;

export function generateStaticParams() {
  return getConceptParams();
}

export default function ConceptLayout({ children }) {
  return children;
}
