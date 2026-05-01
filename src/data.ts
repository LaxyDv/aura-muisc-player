export type Song = {
  id: string;
  title: string;
  artist: string;
  album: string;
  coverUrl: string;
  duration: number; // in seconds
  audioUrl?: string; // Optional real audio URL
};

export type Playlist = {
  id: string;
  name: string;
  coverUrl: string;
  songIds: string[];
};

// Mock Data
export const MOCK_SONGS: Song[] = [
  {
    id: 'dX3k_LS93yc',
    title: 'Midnight City',
    artist: 'M83',
    album: 'Hurry Up, We\'re Dreaming',
    coverUrl: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&q=80&w=300&h=300',
    duration: 243,
    audioUrl: 'https://cdn.pixabay.com/download/audio/2022/10/25/audio_ee422cb335.mp3?filename=midnight-city-synthwave-1234.mp3'
  },
  {
    id: '4NRXx6U8ABQ',
    title: 'Blinding Lights',
    artist: 'The Weeknd',
    album: 'After Hours',
    coverUrl: 'https://images.unsplash.com/photo-1493225457124-a1a2a4af27a1?auto=format&fit=crop&q=80&w=300&h=300',
    duration: 200,
    audioUrl: 'https://cdn.pixabay.com/download/audio/2022/01/18/audio_d0a13f69d2.mp3?filename=synthwave-80s-110045.mp3'
  },
  {
    id: '34Na4j8HLjc',
    title: 'Starboy',
    artist: 'The Weeknd',
    album: 'Starboy',
    coverUrl: 'https://images.unsplash.com/photo-1618331835717-801e976710b2?auto=format&fit=crop&q=80&w=300&h=300',
    duration: 230,
    audioUrl: 'https://cdn.pixabay.com/download/audio/2022/10/25/audio_ee422cb335.mp3?filename=midnight-city-synthwave-1234.mp3'
  },
  {
    id: 'MV_3Dpw-BRY',
    title: 'Nightcall',
    artist: 'Kavinsky',
    album: 'OutRun',
    coverUrl: 'https://images.unsplash.com/photo-1557672172-298e090bd0f1?auto=format&fit=crop&q=80&w=300&h=300',
    duration: 259,
    audioUrl: 'https://cdn.pixabay.com/download/audio/2022/01/18/audio_d0a13f69d2.mp3?filename=synthwave-80s-110045.mp3'
  },
  {
    id: '8GW6sLrK40k',
    title: 'Resonance',
    artist: 'HOME',
    album: 'Odyssey',
    coverUrl: 'https://images.unsplash.com/photo-1619983081563-430f63602796?auto=format&fit=crop&q=80&w=300&h=300',
    duration: 212,
    audioUrl: 'https://cdn.pixabay.com/download/audio/2022/10/25/audio_ee422cb335.mp3?filename=midnight-city-synthwave-1234.mp3'
  },
  {
    id: 'A_2sOulX_D8',
    title: 'Goth',
    artist: 'Sidewalks and Skeletons',
    album: 'White Light',
    coverUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&q=80&w=300&h=300',
    duration: 198,
    audioUrl: 'https://cdn.pixabay.com/download/audio/2022/01/18/audio_d0a13f69d2.mp3?filename=synthwave-80s-110045.mp3'
  },
  {
    id: 'RBtlPT23PTM',
    title: 'Space Song',
    artist: 'Beach House',
    album: 'Depression Cherry',
    coverUrl: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&q=80&w=300&h=300',
    duration: 320,
    audioUrl: 'https://cdn.pixabay.com/download/audio/2022/10/25/audio_ee422cb335.mp3?filename=midnight-city-synthwave-1234.mp3'
  },
  {
    id: 'sVx1mJDeUjY',
    title: 'After Dark',
    artist: 'Mr.Kitty',
    album: 'Time',
    coverUrl: 'https://images.unsplash.com/photo-1505909182942-e2f09aee3e89?auto=format&fit=crop&q=80&w=300&h=300',
    duration: 257,
    audioUrl: 'https://cdn.pixabay.com/download/audio/2022/01/18/audio_d0a13f69d2.mp3?filename=synthwave-80s-110045.mp3'
  }
];

export const MOCK_PLAYLISTS: Playlist[] = [
  {
    id: 'p1',
    name: 'Synthwave Mix',
    coverUrl: 'https://images.unsplash.com/photo-1557672172-298e090bd0f1?auto=format&fit=crop&q=80&w=300&h=300',
    songIds: ['dX3k_LS93yc', 'MV_3Dpw-BRY', '8GW6sLrK40k'],
  },
  {
    id: 'p2',
    name: 'Late Night Drive',
    coverUrl: 'https://images.unsplash.com/photo-1493225457124-a1a2a4af27a1?auto=format&fit=crop&q=80&w=300&h=300',
    songIds: ['4NRXx6U8ABQ', '34Na4j8HLjc', 'A_2sOulX_D8', 'sVx1mJDeUjY'],
  },
  {
    id: 'p3',
    name: 'Ethereal Vibes',
    coverUrl: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&q=80&w=300&h=300',
    songIds: ['RBtlPT23PTM', '8GW6sLrK40k', 'dX3k_LS93yc'],
  }
];
