/* ==========================================================================
   map.js —— 盛京舆图：真实轮廓 + 十三区县 + 这里有什么
   底图：js/map-data.js（window.SJ_MAP_DATA，按 DataV 公开行政区划 GeoJSON 投影简化）
   文案：DISTRICTS（13 个区县市的介绍、亮点、味道）与 SPOTS（11 处地标的详细页）
   交互：点击区县 / 左侧列表 → 右侧面板；区县面板里的地标可继续点开细看；
        支持 Esc、←/→ 切换、#shenhe / #gugong 深链
   ========================================================================== */
(function () {
  'use strict';

  const mapData = window.SJ_MAP_DATA;
  const canvas = document.getElementById('mapCanvas');
  const mapFrame = document.getElementById('mapFrame');
  const svg = document.getElementById('mapSvg');
  const panel = document.getElementById('spotPanel');
  if (!mapData || !canvas || !svg || !panel) return;

  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const pad = (n) => String(n).padStart(2, '0');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- 1. 十三区县内容（这里有什么） ---------- */
  const DISTRICTS = [
    {
      id: 'heping', adcode: 210102, name: '和平区', shortTag: '西塔', image: 'assets/img/xita.jpg',
      imageAlt: '沈阳西塔街夜景：霓虹招牌与炭火烤肉',
      tagline: '西塔的炭火、老北市的灯，最热闹的老城烟火',
      summary: '沈阳中心城区，沈阳站东侧的老城核心。西塔的朝鲜族烟火、老北市的庙会灯火与太原街的商圈挨得很近；中山广场一带还围着一圈近代建筑，老城的底子都在这儿。',
      highlights: [
        { name: '西塔街', note: '朝鲜族聚居的美食街，冷面、炭火烤肉、汤饭与打糕都在这儿。' },
        { name: '老北市', note: '皇寺旁的庙会街区，红灯笼、小吃摊与非遗市集，夜里最热闹。' },
        { name: '太原街', note: '沈阳站前的百年商业街，老商场与小吃店挤在一起。' },
        { name: '中山广场', note: '环形广场围着一圈近代建筑，是沈阳城市格局的一个圆心。' },
        { name: '南湖公园', note: '老城里的水面与林荫，夏天纳凉、冬天看雪。' }
      ],
      flavor: '西塔大冷面、泥炉烤肉、老北市小吃',
      tags: ['西塔烟火', '老城商圈', '夜宵', '近代建筑']
    },
    {
      id: 'shenhe', adcode: 210103, name: '沈河区', shortTag: '故宫', image: 'assets/img/palace.jpg',
      imageAlt: '雪后的沈阳故宫，红墙金瓦',
      tagline: '故宫、帅府、中街，盛京古城的门面',
      summary: '盛京古城的核心。沈阳故宫与张氏帅府一北一南，中街的青石板从宫墙外一路铺开；今天它仍是沈阳最热闹的商业与文旅中心，老城的故事大多从这里讲起。',
      highlights: [
        { name: '沈阳故宫', note: '清入关前的皇宫，大政殿八角重檐，十王亭分列左右。', spot: 'gugong' },
        { name: '张氏帅府', note: '青砖院落与罗马柱大青楼并置，一墙之隔两个时代。', spot: 'shuaifu' },
        { name: '中街', note: '1625 年形成的老商业街，老字号与网红店一路排开。', spot: 'zhongjie' },
        { name: '彩电塔', note: '辽宁广播电视塔，塔下的彩塔夜市是老沈阳的深夜食堂。', spot: 'caidian' },
        { name: '五爱市场', note: '东北知名的小商品批发市场，老沈阳人的“淘货”记忆。' },
        { name: '南运河', note: '穿城而过的带状公园，柳荫、桥与晨练的人。' }
      ],
      flavor: '老边饺子、马家烧麦、李连贵熏肉大饼、中街大果',
      tags: ['世界文化遗产', '古城核心', '中街商圈', '夜市']
    },
    {
      id: 'dadong', adcode: 210104, name: '大东区', shortTag: '东塔',
      tagline: '东塔与“九一八”，老工业区的另一面',
      summary: '沈阳的老城东门与老工业区。东塔、万泉公园留着清初与民国的旧影，“九一八”历史博物馆记着不能忘记的一夜；东中街与龙之梦则把它接进了现代商圈。',
      highlights: [
        { name: '“九·一八”历史博物馆', note: '残历碑造型的纪念馆，记录 1931 年那个夜晚。' },
        { name: '东塔', note: '清初“四塔四寺”之一的东塔永光寺，老城东边的地标。' },
        { name: '东中街', note: '大东区的年轻商圈，商场与小店连成一片。' },
        { name: '龙之梦', note: '集购物、娱乐、酒店于一体的大体量综合体，靠近沈阳东站。' },
        { name: '周恩来少年读书旧址', note: '东关模范学校旧址，少年周恩来曾在此读书。' },
        { name: '万泉公园', note: '老沈阳的“小河沿”，水面、柳树与市井闲气都在。' }
      ],
      flavor: '老龙口白酒、街头烧烤、东塔一带的老味道',
      tags: ['九一八', '东塔', '东中街', '老工业']
    },
    {
      id: 'huanggu', adcode: 210105, name: '皇姑区', shortTag: '北陵', image: 'assets/img/beiling.jpg',
      imageAlt: '雪后的北陵昭陵，石象生与古松',
      tagline: '北陵松雪、新乐火种，文教与航空重地',
      summary: '沈阳的北部门户，也是老牌文教区。北陵（昭陵）的松林与雪、新乐遗址七千年前的火种、沈飞与辽宁大学，都在这一片；北行商圈则留着最家常的市井气。',
      highlights: [
        { name: '北陵公园（昭陵）', note: '皇太极与孝端文皇后陵寝，石象生、古松与湖面。', spot: 'beiling' },
        { name: '新乐遗址', note: '距今约 7200 年的新石器时代聚落遗址，沈阳人的“老家”。' },
        { name: '舍利塔', note: '辽代无垢净光舍利塔，塔湾一带的老地标。' },
        { name: '北塔公园', note: '清初四塔之一的北塔，崇山东路旁的一角清静。' },
        { name: '抗美援朝烈士陵园', note: '安葬黄继光、邱少云等志愿军烈士。' },
        { name: '北行商圈', note: '皇姑的老商业中心，农贸、小吃与夜市烟火气十足。' }
      ],
      flavor: '北行夜市、老式羊汤、烤串',
      tags: ['北陵', '新乐遗址', '文教区', '北行']
    },
    {
      id: 'tiexi', adcode: 210106, name: '铁西区', shortTag: '工业', image: 'assets/img/indmuseum.jpg',
      imageAlt: '中国工业博物馆铸造馆内景，天车与齿轮',
      tagline: '东方鲁尔，厂房里长出的文创与夜市',
      summary: '“东方鲁尔”、共和国装备部的主力。老厂房没有拆，改成了工业博物馆、1905 与红梅文创园；到了夜里，兴顺夜市的烟火气又把它焐热。铁西向西，还是一座继续生长的产业新城。',
      highlights: [
        { name: '中国工业博物馆', note: '原沈阳铸造厂改建，保留铸造生产线与各年代机床。', spot: 'indmuseum' },
        { name: '1905 文创园', note: '老厂房里的书店、市集与演出，铁西最年轻的一角。', spot: 'cip1905' },
        { name: '红梅文创园', note: '原红梅味精厂改造，红砖厂房、展览与咖啡。' },
        { name: '工人村生活馆', note: '上世纪工人新村的苏式宿舍楼，留着几代产业工人的日常。' },
        { name: '兴顺夜市', note: '沈阳最有名的夜市之一，烤串、鸡架、炸串一条街。' },
        { name: '沈阳经济技术开发区', note: '铁西向西延伸的产业新城，装备制造仍在继续。' }
      ],
      flavor: '兴顺夜市烤串、鸡架、老雪',
      tags: ['东方鲁尔', '工业遗产', '文创园', '兴顺夜市']
    },
    {
      id: 'hunnan', adcode: 210112, name: '浑南区', shortTag: '辽博', image: 'assets/img/dongling.jpg',
      imageAlt: '雪后的东陵福陵，一百零八磴石阶与松林',
      tagline: '辽博、奥体、东陵与桃仙机场，城市向南',
      summary: '沈阳向南发展的新中心，也是全市面积最大的城区之一。北有东陵（福陵）与棋盘山，中部是辽博、辽科、奥体中心，南端是桃仙机场与沈阳南站——古城之外，沈阳的新天际线在这里。',
      highlights: [
        { name: '东陵公园（福陵）', note: '努尔哈赤与孝慈高皇后的陵寝，一百零八磴石阶直上隆恩门。', spot: 'dongling' },
        { name: '辽宁省博物馆', note: '方正如印的新馆，书画藏品是镇馆之底。', spot: 'liaobo' },
        { name: '辽宁省科技馆', note: '浑南新城里的大型科普场馆，球幕影院与互动展项适合带孩子。' },
        { name: '沈阳奥体中心', note: '2008 年奥运足球赛场地，如今是演唱会与中超主场。' },
        { name: '棋盘山', note: '雪后的松林与湖面，沈阳人冬天的后花园。', spot: 'qipanshan' },
        { name: '桃仙国际机场', note: '东北重要的航空枢纽，地铁 2 号线直达。' }
      ],
      flavor: '奥体周边的新派餐饮、农家院铁锅炖',
      tags: ['东陵', '辽宁省博物馆', '奥体中心', '桃仙机场']
    },
    {
      id: 'yuhong', adcode: 210114, name: '于洪区', shortTag: '丁香湖',
      tagline: '丁香湖与永安桥，主城西进的落脚处',
      summary: '环抱主城西侧与北侧，是沈阳主城向西拓展的腹地。丁香湖、蒲河与永安桥串起它的风景线，于洪新城与沈阳西站让它越住越热闹。',
      highlights: [
        { name: '丁香湖公园', note: '沈阳城西的大水面，环湖步道适合骑行与看落日。' },
        { name: '永安桥', note: '清初修建的三孔石拱桥，位于马三家街道永安村，是沈阳现存较早的石桥之一。' },
        { name: '蒲河生态廊道', note: '沿蒲河铺开的绿道与湿地，春天看花、秋天看芦苇。' },
        { name: '沈阳西站', note: '京哈高铁上的高铁站，于洪区马三家一带的新门户。' },
        { name: '于洪新城', note: '大型居住区与商业配套，是沈阳西部人口最密的新城之一。' }
      ],
      flavor: '丁香湖周边农家菜、于洪广场小吃',
      tags: ['丁香湖', '永安桥', '蒲河廊道', '于洪新城']
    },
    {
      id: 'shenbei', adcode: 210113, name: '沈北新区', shortTag: '方特',
      tagline: '大学城、方特与怪坡，沈阳北部的年轻城区',
      summary: '沈阳北部的年轻城区，大学城、主题乐园与田园村落混在一起。往东是怪坡与七星山，往西是稻梦空间的稻田画，周末很适合往北走。',
      highlights: [
        { name: '沈阳方特欢乐世界', note: '沈北新区的大型主题乐园，过山车与夜场烟花。' },
        { name: '七星海世界', note: '室内外水乐园，夏天带娃玩水的好去处。' },
        { name: '沈阳怪坡', note: '“上坡轻松、下坡费力”的怪坡，旁边还有怪坡虎园。' },
        { name: '稻梦空间', note: '兴隆台锡伯族街道的稻田画，夏天登上观景塔看“稻田画布”。' },
        { name: '蒲河生态廊道', note: '沈北段蒲河两岸的花海与骑行道。' },
        { name: '沈北大学城', note: '辽宁大学蒲河校区、沈阳师范大学等多所高校聚集。' }
      ],
      flavor: '锡伯族农家菜、蒲河鱼馆、大学城小吃街',
      tags: ['方特', '怪坡', '稻梦空间', '大学城']
    },
    {
      id: 'sujiatun', adcode: 210111, name: '苏家屯区', shortTag: '白清寨',
      tagline: '白清寨的雪与马耳山的绿，沈阳南门户',
      summary: '沈阳的南大门，老工业与山水田园各占一半。冬天去白清寨滑雪，春夏去马耳山、杨城寨摘果子；铁路迷别错过沈阳铁路陈列馆，车展季还有沈阳国际展览中心。',
      highlights: [
        { name: '白清寨滑雪场', note: '沈阳近郊的老牌滑雪场，雪道适合初中级雪友。' },
        { name: '马耳山', note: '苏家屯东部的山地，秋天红叶与山野菜很有名。' },
        { name: '沈阳水洞', note: '白清寨一带的溶洞景点，夏天进去很凉快。' },
        { name: '沈阳铁路陈列馆', note: '摆满不同年代的机车与车厢，能走近看个仔细。' },
        { name: '杨城寨生态旅游区', note: '采摘、农家菜与山地步道，适合周末一日游。' },
        { name: '沈阳国际展览中心', note: '车展与大型展会的举办地，紧邻绕城高速雪莲街出口。' }
      ],
      flavor: '白清寨农家菜、山野菜、铁锅炖',
      tags: ['白清寨', '马耳山', '铁路陈列馆', '南门户']
    },
    {
      id: 'liaozhong', adcode: 210115, name: '辽中区', shortTag: '珍珠湖',
      tagline: '珍珠湖的荷、寒富苹果的甜，沈阳西南水乡',
      summary: '沈阳西南部的水乡，辽河、蒲河与浑河在这一带流过。珍珠湖的荷花、寒富苹果的甜、花溪地温泉的暖，是它最鲜明的几张名片。',
      highlights: [
        { name: '珍珠湖', note: '辽中区的大片湿地水面，夏天荷花、芦苇连天，候鸟也多。' },
        { name: '蒲河国家湿地公园', note: '沿蒲河铺开的湿地公园，木栈道与观鸟屋适合慢走。' },
        { name: '花溪地温泉', note: '辽中区的温泉度假地，冬天泡汤最舒服。' },
        { name: '辽中玫瑰', note: '辽中大面积种植玫瑰，初夏花期连片飘香，玫瑰制品也出名。' },
        { name: '寒富苹果', note: '沈阳农大培育的苹果品种，辽中是重要产区，秋天脆甜多汁。' }
      ],
      flavor: '全鱼宴、寒富苹果、玫瑰鲜花饼',
      tags: ['珍珠湖', '湿地', '温泉', '寒富苹果']
    },
    {
      id: 'xinmin', adcode: 210181, name: '新民市', shortTag: '仙子湖',
      tagline: '仙子湖荷花、辽滨古塔，沈阳唯一的县级市',
      summary: '沈阳唯一的县级市，位于市区以西、辽河与柳河冲积的平原上。这里有千亩荷花的仙子湖、千年辽滨塔，也是沈阳重要的“菜篮子”“果盘子”。',
      highlights: [
        { name: '仙子湖（沈阳西湖）', note: '前当堡镇的大片野生荷花，夏天坐船穿行荷塘。' },
        { name: '辽滨塔', note: '公主屯镇辽滨塔村的辽代古塔，始建于 1110 年，八角十三层密檐。' },
        { name: '三农博览园', note: '大民屯一带的农业主题园区，看瓜果蔬菜与农事体验。' },
        { name: '大民屯白菜', note: '沈阳人冬天储大白菜的来源之一，叶薄帮嫩、耐储存。' },
        { name: '小梁山西瓜', note: '梁山镇一带的沙地西瓜，夏天甜脆起沙。' }
      ],
      flavor: '新民血肠、大民屯酸菜、小梁山西瓜',
      tags: ['仙子湖', '辽滨塔', '三农博览园', '瓜果蔬菜']
    },
    {
      id: 'faku', adcode: 210124, name: '法库县', shortTag: '巴尔虎',
      tagline: '巴尔虎山与白鹤，辽北陶瓷与航空小城',
      summary: '沈阳北部的丘陵县，辽河从境边流过。巴尔虎山是沈阳最高峰，獾子洞湿地是白鹤迁徙的驿站；法库还以陶瓷和通用航空闻名。',
      highlights: [
        { name: '巴尔虎山', note: '沈阳第一高峰（主峰海拔约 447 米），辽代圣山，满蒙风情与古刹遗址。' },
        { name: '五龙山', note: '法库中部的山岳景区，林木茂密，夏天避暑、秋天看山色。' },
        { name: '财湖', note: '法库的湖畔度假区，环湖骑行、垂钓，湖边还有通用航空机场。' },
        { name: '獾子洞国家湿地公园', note: '白鹤、东方白鹳等候鸟迁徙途中的停歇地，春秋观鸟好去处。' },
        { name: '白鹤楼', note: '法库县城的辽文化地标，取“白鹤之乡”的意象。' },
        { name: '法库陶瓷', note: '法库经济开发区的陶瓷产业，让这座小城有了“东北瓷都”的名号。' }
      ],
      flavor: '法库牛肉、农家杀猪菜、山野菜',
      tags: ['巴尔虎山', '獾子洞湿地', '财湖', '陶瓷']
    },
    {
      id: 'kangping', adcode: 210123, name: '康平县', shortTag: '卧龙湖',
      tagline: '卧龙湖、金沙滩、万亩松，沈阳最北端',
      summary: '沈阳最北端的县，辽宁与内蒙古交界的风口。卧龙湖的候鸟与冬捕、金沙滩的沙地、万亩松林的绿，是这座小城最开阔的风景。',
      highlights: [
        { name: '卧龙湖', note: '辽宁较大的平原淡水湖之一，春秋看候鸟、冬天看冬捕。' },
        { name: '金沙滩', note: '康平北部的沙地景区，滑沙、越野与沙地植物，在东北不多见。' },
        { name: '万亩松林', note: '海洲窝堡一带的松林，是防风固沙长出来的一片绿。' },
        { name: '康平博物馆', note: '看康平地方历史与辽金文物的小馆。' },
        { name: '康平羊汤', note: '当地招牌，汤白肉烂，配烧饼，冬天来一碗最舒坦。' }
      ],
      flavor: '康平羊汤、全鱼宴、沙地杂粮',
      tags: ['卧龙湖', '金沙滩', '万亩松林', '康平羊汤']
    }
  ];
  const DISTRICT_BY_ID = {};
  DISTRICTS.forEach((d) => { DISTRICT_BY_ID[d.id] = d; });
  const GEO_BY_ADCODE = {};
  mapData.districts.forEach((g) => { GEO_BY_ADCODE[g.adcode] = g; });
  // 只保留能对应到地图几何的区县，并按地图上的官方顺序（01—13）排列
  const ORDERED = DISTRICTS.filter((d) => GEO_BY_ADCODE[d.adcode]);
  ORDERED.sort((a, b) => GEO_BY_ADCODE[a.adcode].no - GEO_BY_ADCODE[b.adcode].no);

  /* ---------- 2. 十一处地标（供区县面板与搜索深链细看） ---------- */
  const SPOTS = [
    {
      id: 'gugong', short: '故宫', name: '沈阳故宫', district: '沈河区', districtId: 'shenhe', cat: '世界文化遗产',
      img: 'assets/img/palace.jpg',
      desc: '清入关前的皇宫，大政殿八角重檐，十王亭分列左右。雪落在金瓦上，红墙压得更沉。',
      tags: ['大政殿', '十王亭', '1636']
    },
    {
      id: 'beiling', short: '北陵', name: '北陵 · 昭陵', district: '皇姑区', districtId: 'huanggu', cat: '世界文化遗产',
      img: 'assets/img/beiling.jpg',
      desc: '皇太极的陵寝。神道两侧石象生披雪而立，古松成阵，走进去先静下来的是脚步。',
      tags: ['石象生', '古松', '皇太极']
    },
    {
      id: 'dongling', short: '东陵', name: '东陵 · 福陵', district: '浑南区', districtId: 'hunnan', cat: '世界文化遗产',
      img: 'assets/img/dongling.jpg',
      desc: '努尔哈赤与孝慈高皇后的陵寝。一百零八磴石阶直上隆恩门，两侧松林密不透光。',
      tags: ['一百零八磴', '天柱山', '松林']
    },
    {
      id: 'shuaifu', short: '帅府', name: '张氏帅府', district: '沈河区', districtId: 'shenhe', cat: '近代建筑',
      img: 'assets/img/shuaifu.jpg',
      desc: '青砖的中式院落和罗马柱的大青楼挨在一起，一墙之隔，两个时代。张学良在这里住过十几年。',
      tags: ['大青楼', '青砖院落', '民国']
    },
    {
      id: 'liaobo', short: '辽博', name: '辽宁省博物馆', district: '浑南区', districtId: 'hunnan', cat: '博物馆',
      img: 'assets/img/liaobo.jpg',
      desc: '外形方正如印，内部通高玻璃幕墙。书画藏品是镇馆之底，宋元真迹常年轮换展出。',
      tags: ['书画', '宋元真迹', '方正如印']
    },
    {
      id: 'indmuseum', short: '工业博物馆', name: '中国工业博物馆', district: '铁西区', districtId: 'tiexi', cat: '工业遗产',
      img: 'assets/img/indmuseum.jpg',
      desc: '原沈阳铸造厂改建，保留整条铸造生产线。天车、齿轮、砂型都在原位，尺度压人。',
      tags: ['铸造馆', '机床馆', '原址改建']
    },
    {
      id: 'cip1905', short: '1905', name: '1905 文创园', district: '铁西区', districtId: 'tiexi', cat: '工业遗产',
      img: 'assets/img/cip1905.jpg',
      desc: '由老厂房改造，钢架和红砖都没拆，直接在里面开书店、办市集、放演出，是铁西最年轻的一角。',
      tags: ['厂房改造', '市集', '演出']
    },
    {
      id: 'qipanshan', short: '棋盘山', name: '棋盘山', district: '浑南区 · 东北', districtId: 'hunnan', cat: '山水',
      img: 'assets/img/qipanshan.jpg',
      desc: '雪后的松林与湖面连成一片白，是沈阳人冬天的后花园。再往东，就是一座城市留给山野的呼吸。',
      tags: ['滑雪', '松林', '湖面']
    },
    {
      id: 'caidian', short: '彩电塔', name: '彩电塔', district: '沈河区', districtId: 'shenhe', cat: '城市地标',
      img: 'assets/img/caidian.jpg',
      desc: '辽宁广播电视塔，老沈阳人叫它“彩电塔”。它立在南运河畔，塔下的彩塔夜市是沈阳最老的夜市之一。',
      tags: ['辽宁广播电视塔', '彩塔夜市', '地标']
    },
    {
      id: 'zhongjie', short: '中街', name: '中街', district: '沈河区', districtId: 'shenhe', cat: '商业街',
      img: 'assets/img/zhongjie.jpg',
      desc: '1625 年形成的老商业街，青石板被踩得发亮。老字号和网红店一路排到街尾，灯笼从没灭过。',
      tags: ['1625', '青石板', '老字号']
    },
    {
      id: 'hunhe', short: '浑河', name: '浑河', district: '城市水系', districtId: null, cat: '母亲河',
      img: 'assets/img/hunhe.jpg',
      desc: '沈阳的母亲河。它从城东绕到城南，再向西南流去；冬天河面结冰、水汽凝霜，“浑河晚渡”曾是盛京八景之一，如今看的是雾凇。',
      tags: ['雾凇', '平流雾', '晚渡']
    }
  ];

  /* ---------- 3. DOM 引用 ---------- */
  const chipsBox = $('#mapChips');
  const backdrop = $('#spotBackdrop');
  const closeBtn = $('#spotClose');
  const nextBtn = $('#spotNext');
  const panelImg = $('#spImg');
  const panelMedia = $('#spMedia');
  const panelMediaBox = $('#spMediaBox');
  const spNo = $('#spNo');
  const spNoSmall = $('#spNo small');
  const spNoBig = $('#spNoBig');
  const spMeta = $('#spMeta');
  const spName = $('#spName');
  const spLead = $('#spLead');
  const spDesc = $('#spDesc');
  const spDistrict = $('#spDistrict');
  const spHighlights = $('#spHighlights');
  const spFlavor = $('#spFlavor');
  const spTags = $('#spTags');
  const spRegion = $('#spRegion');
  const spCount = $('#spCount');
  const tip = $('#mapTip');

  let panelOpen = false;
  let lastFocus = null;
  let currentMode = null;          // 'district' | 'spot'
  let currentDistrictId = null;    // 当前面板显示的区县
  let currentSpotIndex = -1;
  let selectedDistrictId = null;   // 地图 / 左侧列表中高亮的区县
  let hoverId = null;

  /* ---------- 4. 渲染地图与列表 ---------- */
  function renderMap() {
    let shapes = '';
    let labels = '';
    ORDERED.forEach((d) => {
      const g = GEO_BY_ADCODE[d.adcode];
      const [x0, y0, vw, vh] = mapData.viewBox;
      const labelCls = g.group === '中心城区' ? 'is-small' : g.group === '近郊城区' ? 'is-mid' : 'is-big';
      shapes += `<path class="district" data-id="${d.id}" d="${g.d}" fill="${g.color}" fill-opacity=".86" stroke="#E3C06E" stroke-opacity=".55" stroke-width="1.2" stroke-linejoin="round" tabindex="0" role="button" aria-label="${esc(g.name)}，${esc(d.tagline)}，点击查看这里有什么"/>`;
      labels += `<text class="district-label ${labelCls}" data-id="${d.id}" x="${g.label[0]}" y="${g.label[1]}">${esc(g.short)}</text>`;
    });
    svg.setAttribute('viewBox', mapData.viewBox.join(' '));
    svg.innerHTML = shapes + labels;
  }

  function renderChips() {
    chipsBox.innerHTML = ORDERED.map((d) => {
      const g = GEO_BY_ADCODE[d.adcode];
      return `<button class="map-chip" type="button" data-id="${d.id}" style="--c:${g.color}" aria-pressed="false" aria-label="查看${esc(d.name)}：${esc(d.tagline)}">
        <i aria-hidden="true"></i><span>${esc(d.name)}</span><small>${esc(d.shortTag)}</small>
      </button>`;
    }).join('');
  }

  function updateActiveUI() {
    $$('.map-chip', chipsBox).forEach((el) => {
      const on = el.dataset.id === selectedDistrictId;
      el.classList.toggle('is-active', on);
      el.setAttribute('aria-pressed', String(on));
    });
    $$('.district', svg).forEach((el) => {
      const on = el.dataset.id === selectedDistrictId;
      el.classList.toggle('is-active', on);
      el.setAttribute('aria-pressed', String(on));
    });
    $$('.district-label', svg).forEach((el) => el.classList.toggle('is-active', el.dataset.id === selectedDistrictId));
  }

  function setHover(id) {
    if (hoverId === id) return;
    hoverId = id;
    $$('.district', svg).forEach((el) => el.classList.toggle('is-hover', el.dataset.id === id));
  }

  function showTip(e, id) {
    const d = DISTRICT_BY_ID[id];
    if (!d || !tip) return;
    const g = GEO_BY_ADCODE[d.adcode];
    tip.innerHTML = `<b>${esc(d.name)}</b><small>${esc(d.tagline)}</small>`;
    const rect = mapFrame.getBoundingClientRect();
    tip.style.left = (e.clientX - rect.left) + 'px';
    tip.style.top = (e.clientY - rect.top) + 'px';
    tip.classList.add('show');
    setHover(id);
    tip.style.borderColor = g.color;
  }

  function hideTip() {
    if (tip) tip.classList.remove('show');
    setHover(null);
  }

  /* ---------- 5. 面板渲染 ---------- */
  function setMedia(img, alt, file) {
    panelMediaBox.dataset.file = file;
    panelMediaBox.classList.remove('is-missing');
    panelImg.onerror = () => panelMediaBox.classList.add('is-missing');
    panelImg.src = img;
    panelImg.alt = alt || '';
    if (panelImg.complete && !panelImg.naturalWidth) panelMediaBox.classList.add('is-missing');
  }

  function animateBody() {
    panel.scrollTop = 0;
    const body = $('.sp-body', panel);
    if (body && typeof body.animate === 'function') {
      try {
        body.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.3,1)' });
      } catch (e) { /* 忽略 */ }
    }
  }

  function fillDistrict(d) {
    const g = GEO_BY_ADCODE[d.adcode];
    currentMode = 'district';
    currentDistrictId = d.id;
    panel.classList.toggle('no-media', !d.image);
    panel.style.setProperty('--sp-color', g.color);
    panel.setAttribute('aria-label', `${d.name}：这里有什么`);
    if (d.image) {
      panelMedia.hidden = false;
      setMedia(d.image, d.imageAlt, d.image.split('/').pop());
      spNoSmall.textContent = `${g.groupLabel} · ${g.kind}`;
      spNoBig.textContent = pad(g.no);
    } else {
      panelMedia.hidden = true;
    }
    spMeta.textContent = `${g.groupLabel} · ${g.kind}`;
    spName.textContent = d.name;
    spLead.hidden = false;
    spLead.textContent = d.tagline;
    spDesc.textContent = d.summary;
    spDistrict.hidden = false;
    spHighlights.innerHTML = d.highlights.map((h) => h.spot
      ? `<button class="sp-hl" type="button" data-spot="${h.spot}" aria-label="细看 ${esc(h.name)}"><b>${esc(h.name)}</b><span>${esc(h.note)}</span><em>细看这处 →</em></button>`
      : `<div class="sp-hl"><b>${esc(h.name)}</b><span>${esc(h.note)}</span></div>`
    ).join('');
    spFlavor.textContent = d.flavor;
    spTags.innerHTML = d.tags.map((t) => `<span class="chip">${esc(t)}</span>`).join('');
    spRegion.hidden = true;
    const i = ORDERED.findIndex((x) => x.id === d.id);
    const nx = ORDERED[(i + 1) % ORDERED.length];
    nextBtn.dataset.next = String((i + 1) % ORDERED.length);
    nextBtn.innerHTML = `下一区县 · ${esc(nx.name)} <span aria-hidden="true">→</span>`;
    spCount.textContent = `${pad(g.no)} / ${pad(ORDERED.length)}`;
  }

  function fillSpot(i) {
    const s = SPOTS[i];
    currentMode = 'spot';
    currentSpotIndex = i;
    panel.classList.remove('no-media');
    panel.style.removeProperty('--sp-color');
    panel.setAttribute('aria-label', `${s.name} 详情`);
    panelMedia.hidden = false;
    setMedia(s.img, s.name, s.img.split('/').pop());
    spNoSmall.textContent = `${s.district} · ${s.cat}`;
    spNoBig.textContent = pad(i + 1);
    spMeta.textContent = `${s.district} · ${s.cat}`;
    spName.textContent = s.name;
    spLead.hidden = true;
    spLead.textContent = '';
    spDesc.textContent = s.desc;
    spDistrict.hidden = true;
    spHighlights.innerHTML = '';
    spFlavor.textContent = '';
    spTags.innerHTML = s.tags.map((t) => `<span class="chip">${esc(t)}</span>`).join('');
    spRegion.hidden = !s.districtId;
    if (s.districtId && DISTRICT_BY_ID[s.districtId]) {
      spRegion.textContent = `查看所在区县：${DISTRICT_BY_ID[s.districtId].name} →`;
    }
    const nx = SPOTS[(i + 1) % SPOTS.length];
    nextBtn.dataset.next = String((i + 1) % SPOTS.length);
    nextBtn.innerHTML = `下一处 · ${esc(nx.short)} <span aria-hidden="true">→</span>`;
    spCount.textContent = `${pad(i + 1)} / ${pad(SPOTS.length)}`;
  }

  function openPanel() {
    if (panelOpen) return;
    lastFocus = document.activeElement;
    panelOpen = true;
    panel.classList.add('open');
    backdrop.classList.add('open');
    panel.setAttribute('aria-hidden', 'false');
    document.body.classList.add('panel-open');
  }

  function setHash(id) {
    try { history.replaceState(null, '', '#' + id); } catch (e) { /* file:// 下个别浏览器不允许，忽略 */ }
  }

  function openDistrict(id, opts) {
    opts = opts || {};
    const d = DISTRICT_BY_ID[id];
    if (!d) return;
    const wasOpen = panelOpen;
    selectedDistrictId = id;
    currentDistrictId = id;
    openPanel();
    fillDistrict(d);
    updateActiveUI();
    hideTip();
    animateBody();
    setHash(id);
    if (!wasOpen) setTimeout(() => { try { closeBtn.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }, 60);
    else { try { spName.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
    if (opts.fromHash) scrollMapIntoView();
  }

  function openSpot(i, opts) {
    opts = opts || {};
    if (i < 0 || i >= SPOTS.length) return;
    const s = SPOTS[i];
    const wasOpen = panelOpen;
    selectedDistrictId = s.districtId || null;
    currentDistrictId = s.districtId || null;
    openPanel();
    fillSpot(i);
    updateActiveUI();
    hideTip();
    animateBody();
    setHash(s.id);
    if (!wasOpen) setTimeout(() => { try { closeBtn.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }, 60);
    else { try { spName.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
    if (opts.fromHash) scrollMapIntoView();
  }

  function scrollMapIntoView() {
    const rect = canvas.getBoundingClientRect();
    if (rect.top > innerHeight * 0.6 || rect.bottom < 80) {
      try { canvas.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { canvas.scrollIntoView(); }
    }
  }

  function close() {
    if (!panelOpen) return;
    panelOpen = false;
    panel.classList.remove('open');
    backdrop.classList.remove('open');
    panel.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('panel-open');
    currentMode = null;
    currentDistrictId = null;
    currentSpotIndex = -1;
    selectedDistrictId = null;
    updateActiveUI();
    hideTip();
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* ignore */ }
    if (lastFocus && document.contains(lastFocus) && typeof lastFocus.focus === 'function') {
      try { lastFocus.focus({ preventScroll: true }); } catch (e) { lastFocus.focus(); }
    }
    lastFocus = null;
  }

  function step(dir) {
    if (!panelOpen) return;
    if (currentMode === 'district') {
      const i = ORDERED.findIndex((d) => d.id === currentDistrictId);
      const nx = ORDERED[(i + dir + ORDERED.length) % ORDERED.length];
      openDistrict(nx.id);
    } else if (currentMode === 'spot') {
      openSpot((currentSpotIndex + dir + SPOTS.length) % SPOTS.length);
    }
  }

  /* ---------- 6. 事件绑定 ---------- */
  function onPointerMove(e) {
    if (e.pointerType === 'touch') return;
    const el = e.target && e.target.closest ? e.target.closest('[data-id]') : null;
    if (!el || !svg.contains(el) || !DISTRICT_BY_ID[el.dataset.id]) { hideTip(); return; }
    const id = el.dataset.id;
    setHover(id);
    if (panelOpen) { if (tip) tip.classList.remove('show'); return; }
    showTip(e, id);
  }
  svg.addEventListener('pointermove', onPointerMove);
  svg.addEventListener('pointerleave', hideTip);
  svg.addEventListener('click', (e) => {
    const el = e.target && e.target.closest ? e.target.closest('[data-id]') : null;
    if (el && svg.contains(el) && DISTRICT_BY_ID[el.dataset.id]) openDistrict(el.dataset.id);
  });
  svg.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const el = e.target && e.target.closest ? e.target.closest('.district') : null;
    if (!el) return;
    e.preventDefault();
    openDistrict(el.dataset.id);
  });

  chipsBox.addEventListener('click', (e) => {
    const btn = e.target.closest('.map-chip');
    if (btn && DISTRICT_BY_ID[btn.dataset.id]) openDistrict(btn.dataset.id);
  });
  chipsBox.addEventListener('pointerover', (e) => {
    if (e.pointerType === 'touch' || panelOpen) return;
    const btn = e.target.closest('.map-chip');
    if (btn) setHover(btn.dataset.id);
  });
  chipsBox.addEventListener('pointerleave', () => { setHover(null); });

  spHighlights.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-spot]');
    if (!btn) return;
    const i = SPOTS.findIndex((s) => s.id === btn.dataset.spot);
    if (i > -1) openSpot(i, { keepDistrict: true, fromDistrict: true });
  });

  spRegion.addEventListener('click', () => {
    if (currentMode === 'spot' && SPOTS[currentSpotIndex] && SPOTS[currentSpotIndex].districtId) {
      openDistrict(SPOTS[currentSpotIndex].districtId);
    }
  });

  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', close);
  nextBtn.addEventListener('click', () => {
    const next = parseInt(nextBtn.dataset.next, 10);
    if (currentMode === 'district' && ORDERED[next]) openDistrict(ORDERED[next].id);
    else if (currentMode === 'spot' && SPOTS[next]) openSpot(next);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { close(); return; }
    if (panelOpen && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      const t = e.target || {};
      if (/^(input|textarea|select)$/i.test(t.tagName || '')) return;
      e.preventDefault();
      step(e.key === 'ArrowRight' ? 1 : -1);
    }
  });

  /* ---------- 7. 深链：#shenhe / #gugong ---------- */
  function openFromHash() {
    const raw = decodeURIComponent((location.hash || '').replace(/^#/, ''));
    if (!raw) return;
    if (DISTRICT_BY_ID[raw] && GEO_BY_ADCODE[DISTRICT_BY_ID[raw].adcode]) {
      setTimeout(() => openDistrict(raw, { fromHash: true }), 220);
      return;
    }
    const i = SPOTS.findIndex((s) => s.id === raw);
    if (i > -1) setTimeout(() => openSpot(i, { fromHash: true }), 220);
  }
  window.addEventListener('hashchange', openFromHash);

  /* ---------- 8. 启动 ---------- */
  renderMap();
  renderChips();
  updateActiveUI();
  openFromHash();
})();
