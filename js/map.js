/* ==========================================================================
   map.js —— 盛京地形图：地貌晕渲底图 + 十三区县 + 彩色图钉 + 这里有什么
   底图：assets/map/shenyang-hillshade.jpg（自绘晕渲，见 .workbuddy/terrain/）
         + js/terrain-data.js（window.SJ_TERRAIN：区县边界、河流、水体）
         + js/map-data.js（window.SJ_MAP_DATA：区县简称、分组、配色、序号）
   文案：DISTRICTS（13 个区县市的介绍、亮点、味道）与 SPOTS（11 处地标的详细页）
   交互：Leaflet 地图；点击区县 / 图钉 / 左侧列表 → 右侧面板并飞过去；
        支持 Esc、←/→ 切换、#shenhe / #gugong 深链
   ========================================================================== */
(function () {
  'use strict';

  const mapData = window.SJ_MAP_DATA;
  const terrain = window.SJ_TERRAIN;
  const canvas = document.getElementById('mapCanvas');
  const mapFrame = document.getElementById('mapFrame');
  const mapEl = document.getElementById('terrainMap');
  const panel = document.getElementById('spotPanel');
  if (!mapData || !canvas || !mapEl || !panel) return;
  if (!window.L || !terrain) {
    mapEl.innerHTML = '<p style="padding:40px 24px;text-align:center;color:#6C6652;font-size:13px;letter-spacing:.06em">地形数据未能加载，请刷新页面重试。</p>';
    return;
  }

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

  /* 十一处地标的经纬度（WGS84，街区级近似） */
  const SPOT_LL = {
    gugong: [41.7968, 123.4556],
    shuaifu: [41.7906, 123.4536],
    beiling: [41.8388, 123.4229],
    dongling: [41.7998, 123.5898],
    liaobo: [41.6788, 123.4625],
    indmuseum: [41.8042, 123.3312],
    cip1905: [41.8068, 123.3448],
    qipanshan: [41.9315, 123.6085],
    caidian: [41.7808, 123.4332],
    zhongjie: [41.7972, 123.4615],
    hunhe: [41.7495, 123.4470]
  };
  /* 图钉：按类别给颜色与白色小图标。蓝色=山水/水，赭棕=古迹，墨绿=工业 */
  const SPOT_STYLE = {
    '世界文化遗产': { c: '#8A5A34', k: 'temple' },
    '近代建筑': { c: '#8A5A34', k: 'temple' },
    '博物馆': { c: '#8A5A34', k: 'temple' },
    '商业街': { c: '#8A5A34', k: 'temple' },
    '城市地标': { c: '#A07C33', k: 'tower' },
    '工业遗产': { c: '#3E6B4A', k: 'factory' },
    '山水': { c: '#41689B', k: 'mountain' },
    '母亲河': { c: '#2C7BB0', k: 'waves' }
  };
  const PIN_ICON = {
    temple: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.5 12 5l9 5.5M5.5 10.5V19M18.5 10.5V19M3 19.5h18M9.5 19.5v-4.5h5v4.5"/></svg>',
    tower: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 8.5 9h7L12 3ZM12 9v11M8 20h8M9 15h6"/></svg>',
    factory: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20V10.5l5 3v-3l5 3v-3l8 4.5V20ZM3 20h18M7 16.5v.5M11 16.5v.5M15 16.5v.5"/></svg>',
    mountain: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 19 9 8l4.2 6.5L15 12l6.5 7ZM9 8l2 3.2"/></svg>',
    waves: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 9.5c2.4 0 2.4 2 4.8 2s2.4-2 4.7-2 2.4 2 4.8 2 2.4-2 4.7-2M2.5 15c2.4 0 2.4 2 4.8 2s2.4-2 4.7-2 2.4 2 4.8 2 2.4-2 4.7-2"/></svg>'
  };
  /* 中心城区里挨得近的几处图钉，远景先藏起来（放大后出现） */
  const MINOR_SPOTS = { shuaifu: 1, zhongjie: 1, caidian: 1, liaobo: 1, cip1905: 1 };
  /* 河名标注：文字、经度、纬度、CSS 旋转角、大小类 */
  const RIVER_LABELS = [
    ['浑河', 123.5097, 41.7634, -41.9, 'rlbl--lg'],
    ['浑河', 123.1161, 41.6341, -34.4, 'rlbl--lg'],
    ['辽河', 123.2457, 42.1805, -50.7, 'rlbl--lg'],
    ['辽河', 122.8631, 41.8987, -68.8, 'rlbl--lg'],
    ['蒲河', 123.5127, 41.9800, 52.4, 'rlbl--sm'],
    ['柳河', 122.5364, 42.3182, 45.3, 'rlbl--sm'],
    ['绕阳河', 122.4413, 42.1218, 28.3, 'rlbl--sm'],
    ['秀水河', 123.0459, 42.2524, -12.8, 'rlbl--sm'],
    ['养息牧河', 122.7856, 42.2165, -60.4, 'rlbl--sm'],
    ['招苏台河', 123.7371, 42.9461, -10.9, 'rlbl--sm'],
    ['太子河', 123.2051, 41.2631, 75.8, 'rlbl--sm']
  ];
  /* 主要河流（线更粗、更蓝） */
  const MAJOR_RIVERS = new Set(['辽河', '浑河', '太子河', '绕阳河', '蒲河', '柳河', '秀水河', '养息牧河', '招苏台河', '东辽河', '西辽河', '大辽河', '北沙河', '细河', '二道河', '亮子河']);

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

  /* ---------- 4. 地形图渲染（Leaflet + 浅色晕渲） ---------- */
  const districtLayers = {};     // id -> L.polygon
  const labelNodes = {};         // id -> 区县名 DOM
  const spotMarkers = [];        // { mk: L.marker, s: SPOTS[i] }
  const riverLines = [];         // { line: L.polyline, rank }
  let map = null;
  let userMoved = false;         // 用户拖过 / 点开过详情后，窗口缩放不再强制回到全域视野

  /* 区县样式：一区一色浅晕染 + 较粗的灰褐边界，让十三块拼图一眼分得清 */
  function districtStyle(d, state) {
    const c = GEO_BY_ADCODE[d.adcode].color;
    if (state === 'active') return { color: '#7A5E0E', weight: 2.6, opacity: 1, fillColor: c, fillOpacity: 0.44 };
    if (state === 'hover') return { color: '#2E2A1B', weight: 2.3, opacity: 1, fillColor: c, fillOpacity: 0.4 };
    return { color: '#4E4835', weight: 1.3, opacity: 0.82, fillColor: c, fillOpacity: 0.22 };
  }
  /* 初始视野：沈阳全域（区县边界实际范围 + 一点留白） */
  const OVERVIEW = L.latLngBounds([[41.17, 122.38], [43.07, 123.86]]);

  /* 多边形数据是 [lon,lat] 环套环（MultiPolygon），转成 Leaflet 的 [lat,lon] */
  function toLatLngRings(polys) {
    return polys.map((rings) => rings.map((ring) => ring.map((pt) => [pt[1], pt[0]])));
  }

  function initTerrainMap() {
    map = L.map(mapEl, {
      zoomControl: false, attributionControl: false,
      minZoom: 8, maxZoom: 13, zoomSnap: 0.25, zoomDelta: 0.5, wheelPxPerZoomLevel: 150,
      maxBounds: L.latLngBounds(terrain.bounds).pad(0.02), maxBoundsViscosity: 0.92,
      scrollWheelZoom: false
    });
    [['terrainBase', 210], ['terrainWater', 320], ['terrainRiver', 330], ['terrainDist', 350], ['terrainRLabel', 420], ['terrainDLabel', 430]].forEach(([name, z]) => {
      map.createPane(name).style.zIndex = String(z);
    });

    /* 1) 晕渲底图 */
    const base = L.imageOverlay('assets/map/shenyang-hillshade.jpg', terrain.bounds, { pane: 'terrainBase', interactive: false, alt: '沈阳地貌晕渲底图' }).addTo(map);
    const loading = document.getElementById('terrainLoading');
    const hideLoading = () => { if (loading) loading.classList.add('is-done'); };
    base.on('load', hideLoading);
    base.on('error', () => { if (loading) { const s = loading.querySelector('span'); if (s) s.textContent = '底图加载失败，请刷新重试'; } });
    setTimeout(hideLoading, 8000);

    /* 2) 水体面（水库、湖泊） */
    terrain.waters.forEach((ring) => {
      L.polygon(ring.map((pt) => [pt[1], pt[0]]), {
        pane: 'terrainWater', interactive: false, color: '#5E93BF', weight: 0.6, opacity: 0.5, fillColor: '#8FBBDE', fillOpacity: 0.82
      }).addTo(map);
    });

    /* 3) 河流线 */
    terrain.rivers.forEach((r) => {
      const rank = r.n ? (MAJOR_RIVERS.has(r.n) ? 2 : 1) : 0;
      const line = L.polyline(r.p.map((pt) => [pt[1], pt[0]]), {
        pane: 'terrainRiver', interactive: false, lineCap: 'round', lineJoin: 'round',
        color: rank === 2 ? '#3A7FB6' : rank === 1 ? '#6A99C1' : '#7FA6C4', opacity: rank === 2 ? 0.94 : rank === 1 ? 0.58 : 0.4, weight: 1
      }).addTo(map);
      riverLines.push({ line, rank });
    });

    /* 4) 区县面（细灰褐边界 + 悬停/选中金色晕染） */
    const geoByAdcode = {};
    terrain.districts.forEach((g) => { geoByAdcode[g.adcode] = g; });
    ORDERED.forEach((d) => {
      const geo = geoByAdcode[d.adcode];
      if (!geo || !geo.polys || !geo.polys.length) return;
      const layer = L.polygon(toLatLngRings(geo.polys), Object.assign({ pane: 'terrainDist', lineJoin: 'round' }, districtStyle(d, 'base'))).addTo(map);
      layer.on('click', () => openDistrict(d.id));
      layer.on('mouseover', (e) => { if (!panelOpen) showTip(e.originalEvent, d.id); });
      layer.on('mousemove', (e) => { if (!panelOpen) showTip(e.originalEvent, d.id); });
      layer.on('mouseout', hideTip);
      districtLayers[d.id] = layer;
    });

    /* 5) 区县名 */
    const idByAdcode = {};
    ORDERED.forEach((d) => { idByAdcode[d.adcode] = d.id; });
    terrain.districts.forEach((geo) => {
      const id = idByAdcode[geo.adcode];
      if (!id) return;
      const g = GEO_BY_ADCODE[geo.adcode];
      const sz = g.group === '中心城区' ? 'sm' : g.group === '近郊城区' ? 'md' : 'lg';
      const mk = L.marker([geo.center[1], geo.center[0]], {
        pane: 'terrainDLabel', keyboard: false,
        icon: L.divIcon({
          className: `dlabel-wrap dlabel-wrap--${sz}`,
          html: `<span class="dlabel dlabel--${sz}">${esc(g.short)}</span>`,
          iconSize: [0, 0], iconAnchor: [0, 0]
        })
      }).addTo(map);
      mk.on('click', () => openDistrict(id));
      mk.on('mouseover', (e) => { if (!panelOpen) showTip(e.originalEvent, id); });
      mk.on('mousemove', (e) => { if (!panelOpen) showTip(e.originalEvent, id); });
      mk.on('mouseout', hideTip);
      const el = mk.getElement();
      labelNodes[id] = el ? el.querySelector('.dlabel') : null;
    });

    /* 6) 河名 */
    RIVER_LABELS.forEach(([text, lon, lat, rot, cls]) => {
      L.marker([lat, lon], {
        pane: 'terrainRLabel', interactive: false, keyboard: false,
        icon: L.divIcon({
          className: 'rlbl-wrap' + (cls === 'rlbl--sm' ? ' rlbl-wrap--minor' : ''),
          html: `<span class="rlbl ${cls}" style="--rot:${rot}deg">${esc(text)}</span>`,
          iconSize: [0, 0], iconAnchor: [0, 0]
        })
      }).addTo(map);
    });

    /* 7) 地标图钉 */
    SPOTS.forEach((s, i) => {
      const ll = SPOT_LL[s.id];
      if (!ll) return;
      const st = SPOT_STYLE[s.cat] || SPOT_STYLE['城市地标'];
      const mk = L.marker(ll, {
        keyboard: false, riseOnHover: true, zIndexOffset: 100,
        icon: L.divIcon({
          className: 'tmarker-wrap' + (MINOR_SPOTS[s.id] ? ' tmarker-wrap--minor' : ''),
          html: `<button type="button" class="tmarker" style="--mc:${st.c}" aria-label="${esc(s.name)}（${esc(s.district)} · ${esc(s.cat)}），点击查看详情"><span class="tmarker__pin">${PIN_ICON[st.k] || PIN_ICON.temple}</span></button>`,
          iconSize: [34, 42], iconAnchor: [17, 40]
        })
      }).addTo(map);
      mk.on('click', () => openSpot(i));
      mk.bindTooltip(`<b>${esc(s.name)}</b><small>${esc(s.district)} · ${esc(s.cat)}</small>`, { direction: 'top', offset: [0, -40], opacity: 1, className: 'terrain-tip' });
      spotMarkers.push({ mk, s });
    });

    /* 8) 随缩放变粗的河与显隐层级 */
    const sizeRivers = () => {
      const k = Math.max(0.5, Math.min(2.7, 0.55 + Math.max(0, map.getZoom() - 9) * 0.62));
      riverLines.forEach(({ line, rank }) => {
        line.setStyle({ weight: Math.round((rank === 2 ? 2.0 : rank === 1 ? 1.05 : 0.65) * k * 10) / 10 });
      });
    };
    const syncZoom = () => {
      const z = map.getZoom();
      mapEl.classList.toggle('z-far', z < 10.4);
      mapEl.classList.toggle('z-mid', z >= 10.4 && z < 11.2);
      mapEl.classList.toggle('z-near', z >= 11.2);
    };
    map.on('zoomend', () => { sizeRivers(); syncZoom(); });
    sizeRivers();

    /* 9) 滚轮：点一下地图才启用，移出后关闭，免得抢页面滚动 */
    map.on('click', () => map.scrollWheelZoom.enable());
    map.on('mouseout', () => map.scrollWheelZoom.disable());

    map.fitBounds(OVERVIEW, { padding: [4, 4], animate: false });
    syncZoom();
    /* 容器尺寸变化（首次字体加载、窗口缩放、手机旋转）时：没被用户动过就重新铺满全域 */
    const refit = () => {
      try { map.invalidateSize(); } catch (e) { /* ignore */ }
      if (!userMoved && !panelOpen) {
        try { map.fitBounds(OVERVIEW, { padding: [4, 4], animate: false }); } catch (e) { /* ignore */ }
      }
    };
    map.on('dragstart', () => { userMoved = true; });
    setTimeout(refit, 120);
    setTimeout(refit, 700);
    if (window.ResizeObserver) new ResizeObserver(refit).observe(mapEl);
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
    ORDERED.forEach((d) => {
      const layer = districtLayers[d.id];
      const on = d.id === selectedDistrictId;
      if (layer) {
        layer.setStyle(districtStyle(d, on ? 'active' : (d.id === hoverId ? 'hover' : 'base')));
        if (on) layer.bringToFront();
      }
      const lab = labelNodes[d.id];
      if (lab) lab.classList.toggle('is-active', on);
    });
    const curSpotId = currentMode === 'spot' && currentSpotIndex >= 0 && SPOTS[currentSpotIndex] ? SPOTS[currentSpotIndex].id : null;
    spotMarkers.forEach(({ mk, s }) => {
      const el = mk.getElement();
      const t = el ? el.querySelector('.tmarker') : null;
      if (t) t.classList.toggle('is-active', s.id === curSpotId);
      mk.setZIndexOffset(s.id === curSpotId ? 600 : 100);
    });
  }

  function setHover(id) {
    if (hoverId === id) return;
    const prev = hoverId;
    hoverId = id;
    if (prev && prev !== selectedDistrictId && districtLayers[prev]) districtLayers[prev].setStyle(districtStyle(DISTRICT_BY_ID[prev], 'base'));
    if (prev && labelNodes[prev]) labelNodes[prev].classList.remove('is-hover');
    if (id && id !== selectedDistrictId && districtLayers[id]) districtLayers[id].setStyle(districtStyle(DISTRICT_BY_ID[id], 'hover'));
    if (id && labelNodes[id]) labelNodes[id].classList.add('is-hover');
  }

  function showTip(e, id) {
    const d = DISTRICT_BY_ID[id];
    if (!d || !tip || !e) return;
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
    userMoved = true;
    openPanel();
    fillDistrict(d);
    updateActiveUI();
    hideTip();
    animateBody();
    setHash(id);
    /* 地图飞到被点开的区县（跟 NatGeo 故事列表一样，点了就飞过去） */
    if (map && districtLayers[id]) {
      try { map.flyToBounds(districtLayers[id].getBounds(), { padding: [34, 34], maxZoom: 11.25, duration: 0.9 }); } catch (e) { /* ignore */ }
    }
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
    userMoved = true;
    openPanel();
    fillSpot(i);
    updateActiveUI();
    hideTip();
    animateBody();
    setHash(s.id);
    /* 地图飞到图钉处 */
    const ll = SPOT_LL[s.id];
    if (map && ll) {
      try { map.flyTo(ll, Math.max(map.getZoom(), 11.5), { duration: 0.9 }); } catch (e) { /* ignore */ }
    }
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

  /* ---------- 6. 事件绑定（地图交互在 initTerrainMap 里挂到 Leaflet 图层上） ---------- */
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
  initTerrainMap();
  renderChips();
  updateActiveUI();
  openFromHash();
})();
