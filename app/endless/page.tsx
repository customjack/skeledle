import Game from '@/components/Game';
import { GameMode } from '@/lib/models/GameState';
import { readCatalog } from '@/lib/services/readCatalog';

export default function GamePage() {
  return <Game catalog={readCatalog()} mode={GameMode.ENDLESS} />;
}
