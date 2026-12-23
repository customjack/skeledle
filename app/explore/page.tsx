import Explorer from '@/components/Explorer';
import { readCatalog } from '@/lib/services/readCatalog';

export default function ExplorePage() {
  return <Explorer catalog={readCatalog()} />;
}
