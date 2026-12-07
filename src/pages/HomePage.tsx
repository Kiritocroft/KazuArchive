import { useEffect } from 'react';
import { useArchive } from '../context/ArchiveContext';
import { HeroWorldStage } from '../components/HeroWorldStage';
import { WorldGallery } from '../components/WorldGallery';
import { HelioDossierDeck } from '../components/HelioDossierDeck';
import { RadishCounterFooter } from '../components/RadishCounterFooter';
import { MinimapRail } from '../components/MinimapRail';

export function HomePage() {
  const { activeGame } = useArchive();

  useEffect(() => {
    document.title = `KazuCrive: ${activeGame.title} (World ${activeGame.slotNumber})`;
  }, [activeGame.title, activeGame.slotNumber]);

  return (
    <>
      <MinimapRail />
      <HeroWorldStage />
      <WorldGallery />
      <HelioDossierDeck />
      <RadishCounterFooter />
    </>
  );
}
