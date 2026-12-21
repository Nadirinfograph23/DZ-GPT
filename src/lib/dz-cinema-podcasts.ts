export type PodcastProgram = {
  id: string;
  title: string;
  subtitle: string;
  category: 'arabic' | 'algerian' | 'knowledge';
  imageUrl: string;
  description: string;
  youtubeUrl?: string;
  listenUrl: string;
  publisher: string;
  featured?: boolean;
};

// Official publisher/channel destinations with publisher or platform artwork.
// Episode playback remains on the publisher's official player/platform.
export const PODCAST_PROGRAMS: PodcastProgram[] = [
  {
    id: 'atheer',
    title: 'حصص الأثير',
    subtitle: 'أثير — ملء السمع والبصر',
    category: 'arabic',
    imageUrl: 'https://is1-ssl.mzstatic.com/image/thumb/PodcastSource221/v4/75/54/85/755485f6-866a-d1c6-f3a4-b5233f6ee484/d7996052-6deb-47c0-9329-009704390f90.jpg/1200x1200bf-60.jpg',
    description: 'حكايات وحوارات وبرامج عربية في المجتمع والتاريخ والشأن العام، من منصة أثير التابعة لشبكة الجزيرة الإعلامية.',
    youtubeUrl: 'https://www.youtube.com/@AtheerPlatform',
    listenUrl: 'https://podcasts.apple.com/dz/channel/atheer-%D8%A3%D8%AB%D9%8A%D8%B1/id6442681565',
    publisher: 'Atheer — الجزيرة',
    featured: true,
  },
  {
    id: 'magharib',
    title: 'مغارب',
    subtitle: 'حكايات شمال إفريقيا مع أثير',
    category: 'arabic',
    imageUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts126/v4/17/43/e4/1743e4b3-2a29-a7c4-5ea5-c955105d99fa/mza_9999344372550048211.jpg/1200x1200bf-60.jpg',
    description: 'قصص اجتماعية وثقافية وسياسية من بلدان شمال إفريقيا، يقدمها محمد الرماش.',
    youtubeUrl: 'https://www.youtube.com/@AtheerPlatform',
    listenUrl: 'https://podcasts.apple.com/om/podcast/%D9%85%D8%BA%D8%A7%D8%B1%D8%A8/id1717644542',
    publisher: 'Atheer — الجزيرة',
    featured: true,
  },
  {
    id: 'african-tales',
    title: 'حكايات أفريقية',
    subtitle: 'قصص وتجارب من القارة',
    category: 'arabic',
    imageUrl: 'https://i1.sndcdn.com/artworks-BdN3TmM0tsszUrdo-hWdabA-t1080x1080.jpg',
    description: 'برنامج حواري يسلط الضوء على الجذور والتجارب والقضايا الاجتماعية والاقتصادية والثقافية في إفريقيا.',
    youtubeUrl: 'https://www.youtube.com/@AtheerPlatform',
    listenUrl: 'https://soundcloud.com/atheerplatform/sets/hekayataf',
    publisher: 'Atheer — الجزيرة',
    featured: true,
  },
  {
    id: 'daif-shuaib',
    title: 'ضيف شعيب',
    subtitle: 'حوارات مع شعيب راشد',
    category: 'arabic',
    imageUrl: 'https://i.scdn.co/image/ab6765630000ba8abf2f0f41eb3939dc38e70e76',
    description: 'حوارات إنسانية واجتماعية مع ضيوف من مجالات مختلفة، من إنتاج منصة أثير.',
    youtubeUrl: 'https://www.youtube.com/@AtheerPlatform',
    listenUrl: 'https://open.spotify.com/show/1SBc4rSn2ZCQLeL6iYOQJO',
    publisher: 'Atheer — الجزيرة',
    featured: true,
  },
  {
    id: 'fenjan',
    title: 'فنجان',
    subtitle: 'إذاعة ثمانية',
    category: 'arabic',
    imageUrl: 'https://tariik.com/wp-content/uploads/2023/01/%D9%81%D9%86%D8%AC%D8%A7%D9%86-scaled.jpg',
    description: 'حوارات طويلة ومتنوعة مع ضيوف من مجالات الفكر والمجتمع والعلوم والأعمال.',
    youtubeUrl: 'https://www.youtube.com/@thmanyahPodcasts',
    listenUrl: 'https://thmanyah.com/@fnjan',
    publisher: 'ثمانية',
    featured: true,
  },
  {
    id: 'da7ee7',
    title: 'الدحيح',
    subtitle: 'معرفة وعلوم بأسلوب ترفيهي',
    category: 'knowledge',
    imageUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts211/v4/98/d5/e4/98d5e4a6-36fb-1646-1ab7-160810d63924/mza_2036584862589726588.jpg/1200x1200bf.webp',
    description: 'محتوى علمي ومعرفي مبسط. نعرض القناة الرسمية ومصادر الحلقات دون إعادة استضافة الفيديو.',
    youtubeUrl: 'https://www.youtube.com/@Da7ee7',
    listenUrl: 'https://podcasts.apple.com/af/podcast/%D8%A7%D9%84%D8%AF%D8%AD%D9%8A%D8%AD/id1861195090',
    publisher: 'Da7ee7',
    featured: true,
  },
  {
    id: 'gusra',
    title: 'ڤصرة — Gusra',
    subtitle: 'بودكاست جزائري',
    category: 'algerian',
    imageUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts114/v4/bd/18/80/bd18808c-a6d5-1ec2-86c0-3cae99b3da0e/mza_16786388991884332892.jpg/1200x1200bf.webp',
    description: 'حوارات جزائرية طويلة مع ضيوف من مجالات متنوعة، وتجارب وخبرات من المجتمع الجزائري.',
    youtubeUrl: 'https://www.youtube.com/watch?v=FgSGL7lIxXM',
    listenUrl: 'https://podcasts.apple.com/dz/podcast/gusra-podcast-%D8%A8%D9%88%D8%AF%D9%83%D8%A7%D8%B3%D8%AA-%D9%82%D8%B5%D8%B1%D8%A9/id1550162597',
    publisher: 'Gusra Podcast',
    featured: true,
  },
];
