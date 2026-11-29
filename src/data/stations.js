/**
 * Radio stations for the background music player.
 * Free, listener-supported internet radio streams from SomaFM (https://somafm.com).
 * Picked to match a tactical-shooter mood. Each station lists two mirror
 * servers; the player falls back to the second one if the first fails.
 */
const STATIONS = [
  {
    id: 'defcon',
    name: 'DEF CON Radio',
    genre: 'Dark electronic',
    urls: ['https://ice5.somafm.com/defcon-128-mp3', 'https://ice4.somafm.com/defcon-128-mp3'],
  },
  {
    id: 'secretagent',
    name: 'Secret Agent',
    genre: 'Spy lounge',
    urls: ['https://ice5.somafm.com/secretagent-128-mp3', 'https://ice4.somafm.com/secretagent-128-mp3'],
  },
  {
    id: 'metal',
    name: 'Metal Detector',
    genre: 'Heavy metal',
    urls: ['https://ice5.somafm.com/metal-128-mp3', 'https://ice4.somafm.com/metal-128-mp3'],
  },
  {
    id: 'beatblender',
    name: 'Beat Blender',
    genre: 'Deep house',
    urls: ['https://ice5.somafm.com/beatblender-128-mp3', 'https://ice4.somafm.com/beatblender-128-mp3'],
  },
  {
    id: 'groovesalad',
    name: 'Groove Salad',
    genre: 'Ambient chill',
    urls: ['https://ice5.somafm.com/groovesalad-128-mp3', 'https://ice4.somafm.com/groovesalad-128-mp3'],
  },
];

export default STATIONS;
