export interface WorldOstTrack {
  slug: string;
  title: string;
  artist: string;
  localPath: string;
  streamUrl: string;
}

/**
 * Curated iconic soundtrack for every game in KazuCrive.
 * Plays local drop-in /audio/<slug>.mp3 first if present, otherwise streams
 * the verified official Apple Music CDN preview (.m4a) softly on loop.
 */
export const WORLD_OST_TRACKS: Record<string, WorldOstTrack> = {
  'wuthering-waves': {
    slug: 'wuthering-waves',
    title: 'Saving Light (Original Game Soundtrack)',
    artist: 'Thena A, VISION SOUND & Wuthering Waves',
    localPath: '/audio/wuthering-waves.mp3',
    streamUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/33/51/fd/3351fda3-384f-e2ef-e007-a98336cc471e/mzaf_6680382980050719931.plus.aac.p.m4a',
  },
  'cyberpunk-2077': {
    slug: 'cyberpunk-2077',
    title: 'I Really Want to Stay at Your House',
    artist: 'Rosa Walton & Hallie Coggins',
    localPath: '/audio/cyberpunk-2077.mp3',
    streamUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/41/34/56/4134564c-7b29-3107-55d8-9efe67b3d305/mzaf_6935030530292179362.plus.aac.p.m4a',
  },
  'elden-ring': {
    slug: 'elden-ring',
    title: 'Messmer, the Impaler',
    artist: 'Tsukasa Saitoh',
    localPath: '/audio/elden-ring.mp3',
    streamUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/51/1b/10/511b1004-36f3-24bc-8ed0-c80ef47d0253/mzaf_3879864068177931570.plus.aac.p.m4a',
  },
  'a-space-for-the-unbound': {
    slug: 'a-space-for-the-unbound',
    title: 'The Girl on the Bridge',
    artist: 'Masdito Bachtiar',
    localPath: '/audio/a-space-for-the-unbound.mp3',
    streamUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview122/v4/02/2c/9a/022c9a95-3395-a8fb-42bb-3738bc03b3f8/mzaf_7310494827142719689.plus.aac.p.m4a',
  },
  'honkai-star-rail': {
    slug: 'honkai-star-rail',
    title: 'Hope Is the Thing With Feathers',
    artist: 'Robin, HOYO-MiX & Chevy',
    localPath: '/audio/honkai-star-rail.mp3',
    streamUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/e7/25/9a/e7259ab3-100d-b81e-c456-b201b55dfa11/mzaf_10803163764843753801.plus.aac.p.m4a',
  },
  valorant: {
    slug: 'valorant',
    title: 'Die For You',
    artist: 'VALORANT Music & Grabbitz',
    localPath: '/audio/valorant.mp3',
    streamUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/b5/48/a6/b548a6bd-83bb-7883-46bf-3afbbb97df5c/mzaf_10530628165789041795.plus.aac.p.m4a',
  },
  'limbus-company': {
    slug: 'limbus-company',
    title: "In Hell We Live, Lament (Let's Lament)",
    artist: 'Mili & KIHOW',
    localPath: '/audio/limbus-company.mp3',
    streamUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/93/0d/80/930d8049-aedc-70eb-a4a6-ac8c1e8aa5de/mzaf_5689572392116774733.plus.aac.p.m4a',
  },
  'monster-hunter-rise': {
    slug: 'monster-hunter-rise',
    title: 'Proof of a Hero',
    artist: 'Zhenlan Kang (CAPCOM)',
    localPath: '/audio/monster-hunter-rise.mp3',
    streamUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/50/7f/79/507f7966-55c5-eb3a-9e20-7dcb927d8499/mzaf_16586660691147456663.plus.aac.p.m4a',
  },
  'zenless-zone-zero': {
    slug: 'zenless-zone-zero',
    title: 'Come Alive',
    artist: 'Sān-Z & HOYO-MiX',
    localPath: '/audio/zenless-zone-zero.mp3',
    streamUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/f2/cd/71/f2cd714b-4642-8672-1b9f-b585f08bf73d/mzaf_10390201580686568401.plus.aac.p.m4a',
  },
  'ff7-remake': {
    slug: 'ff7-remake',
    title: 'One-Winged Angel: Rebirth',
    artist: 'Nobuo Uematsu & Square Enix Music',
    localPath: '/audio/ff7-remake.mp3',
    streamUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview115/v4/5f/da/07/5fda0705-f649-c414-02c2-de49ba329b9d/mzaf_5464076661533998482.plus.aac.p.m4a',
  },
  warframe: {
    slug: 'warframe',
    title: 'We All Lift Together',
    artist: 'Keith Power',
    localPath: '/audio/warframe.mp3',
    streamUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/3b/1c/cb/3b1ccb31-fe87-2ca7-bd1b-6ef1bc405a6a/mzaf_16630078225113535850.plus.aac.p.m4a',
  },
  fc26: {
    slug: 'fc26',
    title: 'Love Me Again',
    artist: 'John Newman',
    localPath: '/audio/fc26.mp3',
    streamUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/32/7f/ec/327fecd9-bf70-e81a-20e3-edf74400f742/mzaf_13772080740185305694.plus.aac.p.m4a',
  },
  roblox: {
    slug: 'roblox',
    title: 'Raining Tacos',
    artist: 'Parry Gripp',
    localPath: '/audio/roblox.mp3',
    streamUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/47/a6/d4/47a6d4ab-edd7-5668-7b93-8b5d39694b53/mzaf_1866602973081693879.plus.aac.p.m4a',
  },
};

export function getWorldOstTrack(slug: string): WorldOstTrack {
  return WORLD_OST_TRACKS[slug] ?? WORLD_OST_TRACKS['wuthering-waves'];
}
