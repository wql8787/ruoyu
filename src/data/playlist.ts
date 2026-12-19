export interface Track {
  title: string;
  author: string;
  filename: string;
  src: string;
  note?: string;
}

function assetAudioPath(filename: string): string {
  return `./assets/${encodeURI(filename)}`;
}

export const PLAYLIST: Track[] = [
  {
    title: 'Army Of Two Street Scene',
    author: 'Music',
    filename: '01. Army Of Two Street Scene.mp3',
    src: assetAudioPath('01. Army Of Two Street Scene.mp3'),
    note: '开场氛围弦乐与低沉鼓点，适合夜深人静整理思路时循环。',
  },
  {
    title: 'Miserere mei, Deus',
    author: 'Classical',
    filename: '04. Miserere mei, Deus.mp3',
    src: assetAudioPath('04. Miserere mei, Deus.mp3'),
    note: '澄澈空灵的文艺复兴无伴奏合唱，像穿过彩色玻璃的一束冷光。',
  },
  {
    title: 'Give You The World',
    author: 'Music',
    filename: '06. Give You The World.mp3',
    src: assetAudioPath('06. Give You The World.mp3'),
    note: '温柔缓慢铺开的旋律线条，适合伴随长文阅读与清晨备考。',
  },
  {
    title: 'Give You The World (C&T)',
    author: 'Music',
    filename: '07. Give You The World (C&T ver.).mp3',
    src: assetAudioPath('07. Give You The World (C&T ver.).mp3'),
    note: '更轻盈克制的改编版本，情绪收放更加细腻。',
  },
  {
    title: 'Day By Day',
    author: 'Music',
    filename: '08. Day By Day.mp3',
    src: assetAudioPath('08. Day By Day.mp3'),
    note: '日复一日的平实节奏，记录学习与生活一点点向前推进的脚步。',
  },
  {
    title: 'Threads',
    author: 'Music',
    filename: '09. Threads.mp3',
    src: assetAudioPath('09. Threads.mp3'),
    note: '细密交织的器乐纹理，像把零散瞬间串成一条线。',
  },
  {
    title: 'Take Me Now',
    author: 'Music',
    filename: '10. Take Me Now.mp3',
    src: assetAudioPath('10. Take Me Now.mp3'),
    note: '收尾曲目，带着微风与微光的松弛余韵。',
  },
];
