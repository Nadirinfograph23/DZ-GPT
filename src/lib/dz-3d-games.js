export type DZ3DCategory = 'racing' | 'action' | 'arcade' | 'adventure' | 'simulation' | 'sports' | 'horror';

export interface DZ3DGame {
  id: string;
  title: string;
  subtitle: string;
  category: DZ3DCategory;
  url: string;
  gradient: string;
  symbol: string;
  aiBuilt: boolean;
  aiLabel?: string;
  mobile: 'yes' | 'partial' | 'unknown';
  featured?: boolean;
  description: string;
}

export const DZ_3D_CATEGORIES: { id: 'all' | DZ3DCategory; label: string }[] = [
  { id: 'all', label: 'الكل' },
  { id: 'racing', label: 'سباقات وقيادة' },
  { id: 'action', label: 'أكشن وقتال' },
  { id: 'arcade', label: 'Arcade' },
  { id: 'adventure', label: 'مغامرات' },
  { id: 'simulation', label: 'محاكاة' },
  { id: 'sports', label: 'رياضة' },
  { id: 'horror', label: 'رعب وتشويق' },
];

// Add new games here only after confirming that the destination is playable in a browser.
export const DZ_3D_GAMES: DZ3DGame[] = [
  { id: 'ghostrun-arcade', title: 'GhostRun Arcade', subtitle: '3D Arcade Runner', category: 'arcade', url: 'https://kdcyberdude.github.io/ghostrun-arcade/?view=3d', gradient: 'linear-gradient(135deg,#111827 0%,#312e81 48%,#7c2d12 100%)', symbol: '👻', aiBuilt: false, mobile: 'unknown', featured: true, description: 'تجربة Arcade ثلاثية الأبعاد تعمل مباشرة عبر المتصفح.' },
  { id: 'strada', title: 'STRADA', subtitle: 'Open-road driving', category: 'racing', url: 'https://strada-passo-sera.lexn8.chatgpt.site/', gradient: 'linear-gradient(135deg,#102b3f,#1b6670 55%,#d97706)', symbol: '🏎️', aiBuilt: true, aiLabel: 'GPT Astra', mobile: 'unknown', featured: true, description: 'قيادة على الطرق المفتوحة ضمن تجربة ثلاثية الأبعاد.' },
  { id: 'caldera-quay', title: 'Caldera Quay', subtitle: 'Coastal 3D world', category: 'adventure', url: 'https://caldera-quay.tokyoaivisuals.club/', gradient: 'linear-gradient(135deg,#123047,#0f766e 55%,#e0a458)', symbol: '🌊', aiBuilt: true, aiLabel: 'GPT Astra', mobile: 'unknown', featured: true, description: 'عالم ساحلي ثلاثي الأبعاد للاستكشاف.' },
  { id: 'sunwind', title: 'Sunwind', subtitle: 'Cycling adventure', category: 'sports', url: 'https://sunwind-cycling-h7k9.tokengremlin.chatgpt.site/', gradient: 'linear-gradient(135deg,#164e63,#0f766e 52%,#f59e0b)', symbol: '🚴', aiBuilt: true, aiLabel: 'GPT Astra', mobile: 'unknown', featured: true, description: 'تجربة دراجات في بيئة مفتوحة ثلاثية الأبعاد.' },
  { id: 'rock-crawler', title: 'Blackridge Rock Crawler', subtitle: 'Off-road 4×4', category: 'racing', url: 'https://rock-crawler-devils-ridge-4wd.hoohuungyii.chatgpt.site/', gradient: 'linear-gradient(135deg,#20251d,#59634a 55%,#a16207)', symbol: '🚙', aiBuilt: true, aiLabel: 'GPT Astra', mobile: 'unknown', description: 'قيادة مركبة دفع رباعي على مسارات وعرة.' },
  { id: 'coast-rush', title: 'COAST RUSH', subtitle: 'Coastal racing', category: 'racing', url: 'https://astra-coast-rush.stripedether5.chatgpt.site/', gradient: 'linear-gradient(135deg,#082f49,#0284c7 55%,#f97316)', symbol: '🌅', aiBuilt: true, aiLabel: 'GPT Astra', mobile: 'unknown', description: 'سباقات سريعة على طرق ساحلية.' },
  { id: 'skyline-run', title: 'Skyline Run', subtitle: 'Urban driving', category: 'racing', url: 'https://skyline-run.basicdough1.chatgpt.site/', gradient: 'linear-gradient(135deg,#111827,#4338ca 55%,#ec4899)', symbol: '🌃', aiBuilt: true, aiLabel: 'GPT Astra', mobile: 'unknown', description: 'قيادة في أجواء مدينة ليلية.' },
  { id: 'shibuya-afterglow', title: 'Shibuya Afterglow', subtitle: 'Neon city experience', category: 'adventure', url: 'https://shibuya-afterglow.tokengremlin.chatgpt.site/', gradient: 'linear-gradient(135deg,#17132c,#7e22ce 55%,#db2777)', symbol: '🌆', aiBuilt: true, aiLabel: 'GPT Astra', mobile: 'unknown', description: 'استكشاف مدينة مضاءة بألوان النيون.' },
  { id: 'waverunner', title: 'WaveRunner: Cala Coast', subtitle: '3D Jet Ski racing', category: 'racing', url: 'https://waverunner-cala-coast.takayukihoffman.chatgpt.site/', gradient: 'linear-gradient(135deg,#075985,#0891b2 55%,#fbbf24)', symbol: '🌊', aiBuilt: true, aiLabel: 'GPT Astra', mobile: 'yes', description: 'سباق جت سكي ثلاثي الأبعاد مع تحكم باللمس؛ تحميل الأصول داخل المتصفح قد يكون كبيراً.' },
  { id: 'citadel-downhill', title: 'Citadel Downhill', subtitle: 'Downhill MTB', category: 'sports', url: 'https://bike.daracloud.uk/', gradient: 'linear-gradient(135deg,#172554,#166534 55%,#a3a3a3)', symbol: '🚵', aiBuilt: true, aiLabel: 'GPT Astra', mobile: 'unknown', description: 'قيادة دراجة جبلية على منحدرات ثلاثية الأبعاد؛ يتطلب متصفحاً حديثاً يدعم WebGPU.' },
  { id: 'close-call', title: 'CLOSE CALL', subtitle: '3D bicycle challenge', category: 'sports', url: 'https://close-call-ride.ischca.chatgpt.site/', gradient: 'linear-gradient(135deg,#172554,#0f766e 55%,#eab308)', symbol: '🚲', aiBuilt: true, aiLabel: 'GPT Astra', mobile: 'yes', description: 'تجربة دراجات ثلاثية الأبعاد مع تحكم باللمس على الهاتف.' },
  { id: 'black-rain', title: 'BLACK RAIN', subtitle: 'Last District', category: 'action', url: 'https://blackrain-last-district-7gz.tokengremlin.chatgpt.site/', gradient: 'linear-gradient(135deg,#111827,#374151 55%,#991b1b)', symbol: '⚔️', aiBuilt: true, aiLabel: 'GPT Astra', mobile: 'unknown', featured: true, description: 'مغامرة أكشن في عالم مظلم.' },
  { id: 'vespers', title: 'Vespers of the Drowned', subtitle: 'Dark fantasy adventure', category: 'adventure', url: 'https://vespers-requiem.tokengremlin.chatgpt.site/', gradient: 'linear-gradient(135deg,#0f172a,#164e63 55%,#7f1d1d)', symbol: '🗡️', aiBuilt: true, aiLabel: 'GPT Astra', mobile: 'unknown', description: 'مغامرة خيالية بأجواء قاتمة.' },
  { id: 'duskward', title: 'Duskward', subtitle: '3D action adventure', category: 'action', url: 'https://duskward-3js.vercel.app/', gradient: 'linear-gradient(135deg,#18181b,#4c1d95 55%,#b45309)', symbol: '🛡️', aiBuilt: true, aiLabel: 'GPT Astra', mobile: 'unknown', description: 'تجربة أكشن ومغامرة ثلاثية الأبعاد.' },
  { id: 'blacktide', title: 'Blacktide', subtitle: 'Dark action world', category: 'action', url: 'https://blacktide.ododo1981.chatgpt.site/', gradient: 'linear-gradient(135deg,#020617,#164e63 55%,#7f1d1d)', symbol: '🌑', aiBuilt: true, aiLabel: 'GPT Astra', mobile: 'unknown', description: 'عالم أكشن داكن ثلاثي الأبعاد.' },
  { id: 'dual-world', title: 'Dual-World Adventure', subtitle: 'Pixel-art brawler', category: 'action', url: 'https://old-town-serein.sgyno09.chatgpt.site/', gradient: 'linear-gradient(135deg,#312e81,#7c3aed 55%,#be123c)', symbol: '🥊', aiBuilt: true, aiLabel: 'GPT Astra', mobile: 'yes', description: 'قتال ومنصات مع تحكم لمس متعدد الأزرار.' },
  { id: 'iron-echo', title: 'Iron Echo', subtitle: 'Sci-fi action', category: 'action', url: 'https://scarlet-vector-0905.sssscryptoman.chatgpt.site/', gradient: 'linear-gradient(135deg,#111827,#334155 55%,#0e7490)', symbol: '🤖', aiBuilt: true, aiLabel: 'GPT Astra', mobile: 'yes', featured: true, description: 'مغامرة خيال علمي مع دعم لمس للهاتف.' },
  { id: 'aftershock', title: 'Aftershock', subtitle: 'Arcade action', category: 'arcade', url: 'https://www.spawn.co/', gradient: 'linear-gradient(135deg,#1f2937,#7f1d1d 55%,#ea580c)', symbol: '💥', aiBuilt: true, aiLabel: 'GPT Astra', mobile: 'unknown', description: 'تجربة أكشن وأركيد من مجموعة ألعاب المتصفح.' },
  { id: 'everything-eater', title: 'Everything Eater 3D', subtitle: '3D arcade chaos', category: 'arcade', url: 'https://everything-eater-3d.stunninglark33.chatgpt.site/', gradient: 'linear-gradient(135deg,#064e3b,#0f766e 55%,#a3e635)', symbol: '🌀', aiBuilt: true, aiLabel: 'GPT Astra', mobile: 'unknown', description: 'لعبة أركيد ثلاثية الأبعاد بفكرة غير تقليدية.' },
  { id: 'guizang-isle', title: 'Guizang Isle', subtitle: 'Island exploration', category: 'adventure', url: 'https://guizang-isle.op7418.chatgpt.site/', gradient: 'linear-gradient(135deg,#064e3b,#0e7490 55%,#d97706)', symbol: '🏝️', aiBuilt: true, aiLabel: 'GPT Astra', mobile: 'unknown', description: 'استكشاف جزيرة وعالم ثلاثي الأبعاد.' },
  { id: 'silent-ward', title: 'The Silent Ward', subtitle: 'Psychological horror', category: 'horror', url: 'https://silent-ward-404.ryofuu333.chatgpt.site/', gradient: 'linear-gradient(135deg,#09090b,#27272a 55%,#7f1d1d)', symbol: '👁️', aiBuilt: true, aiLabel: 'GPT Astra', mobile: 'unknown', description: 'أجواء رعب نفسي وتشويق.' },
  { id: 'afterlight-torii', title: 'Afterlight and Torii', subtitle: 'Atmospheric exploration', category: 'adventure', url: 'https://afterlight-and-torii.jack07240618.chatgpt.site/', gradient: 'linear-gradient(135deg,#312e81,#4338ca 55%,#c084fc)', symbol: '⛩️', aiBuilt: true, aiLabel: 'GPT Astra', mobile: 'unknown', description: 'استكشاف هادئ بعالم بصري وأجواء يابانية.' },
  { id: 'tokyo-subway', title: 'Tokyo Subway Simulator', subtitle: 'Train simulation', category: 'simulation', url: 'https://tokyo-subway-sim-13r.virtualreality602693.chatgpt.site/', gradient: 'linear-gradient(135deg,#111827,#1d4ed8 55%,#64748b)', symbol: '🚇', aiBuilt: true, aiLabel: 'GPT Astra', mobile: 'unknown', description: 'محاكاة قطارات ومترو الأنفاق.' },
  { id: 'slopwater', title: 'Slopwater', subtitle: 'Physics sandbox', category: 'simulation', url: 'https://games.tslop.org/', gradient: 'linear-gradient(135deg,#082f49,#155e75 55%,#a3a3a3)', symbol: '🧪', aiBuilt: true, aiLabel: 'GPT Astra', mobile: 'unknown', description: 'تجربة محاكاة وتجريب فيزيائي داخل المتصفح.' },
  { id: 'whisker-bay', title: 'Whisker Bay', subtitle: 'Cozy 3D world', category: 'adventure', url: 'https://play.blcnyy.dev/', gradient: 'linear-gradient(135deg,#164e63,#0f766e 55%,#f59e0b)', symbol: '🐾', aiBuilt: true, aiLabel: 'GPT Astra', mobile: 'yes', description: 'عالم ثلاثي الأبعاد لطيف مع تجربة مناسبة للهاتف.' },
  { id: 'koharu-village', title: 'Koharu Village', subtitle: 'Village life simulation', category: 'simulation', url: 'https://playkoharu.online/', gradient: 'linear-gradient(135deg,#14532d,#0f766e 55%,#f59e0b)', symbol: '🏡', aiBuilt: true, aiLabel: 'GPT Astra', mobile: 'yes', description: 'محاكاة حياة قرية في عالم ثلاثي الأبعاد.' },
  { id: 'microduck-goal', title: 'Microduck Goal', subtitle: 'Football arcade', category: 'sports', url: 'https://microduck-goal.vercel.app/', gradient: 'linear-gradient(135deg,#064e3b,#15803d 55%,#facc15)', symbol: '⚽', aiBuilt: true, aiLabel: 'GPT Astra', mobile: 'unknown', description: 'تحديات كرة قدم بطابع أركيد.' },
  { id: 'stillwater', title: 'Stillwater', subtitle: '3D aquarium', category: 'simulation', url: 'https://stillwater-aquarium.vercel.app/', gradient: 'linear-gradient(135deg,#082f49,#0369a1 55%,#0f766e)', symbol: '🐠', aiBuilt: true, aiLabel: 'GPT Astra', mobile: 'yes', description: 'حوض أسماك ثلاثي الأبعاد هادئ، مناسب للهاتف.' },
  { id: 'easygolf', title: 'EasyGolf 3D', subtitle: 'Online golf duels', category: 'sports', url: 'https://www.easygolf3d.com/', gradient: 'linear-gradient(135deg,#14532d,#15803d 55%,#a3e635)', symbol: '⛳', aiBuilt: true, aiLabel: 'GPT Astra', mobile: 'unknown', description: 'غولف ثلاثي الأبعاد مع مواجهات مباشرة 1 ضد 1.' },
];

export const DZ_3D_FEATURED_IDS = ['ghostrun-arcade', 'strada', 'caldera-quay', 'sunwind', 'black-rain', 'iron-echo'];
