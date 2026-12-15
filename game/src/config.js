// 《镜湖茶馆》关卡表：六个场景，每关八处差异，共四十八处。
// 差异坐标用单幅画面的本地坐标（560×430），左右两幅共用同一套坐标，
// 所以点哪一幅都能命中。r 是点击判定半径（像素）。

export const PANEL_W = 560;
export const PANEL_H = 430;

export const LEVELS = [
  {
    id: 'teahouse',
    name: '镜湖茶馆',
    en: 'Mirror Lake Teahouse',
    time: 150,
    sky: ['#f7e3c3', '#efd3ac'],
    diffs: [
      { id: 'lantern', x: 92, y: 74, r: 34, label: '灯笼颜色变了' },
      { id: 'clock', x: 282, y: 82, r: 32, label: '挂钟的时间不同' },
      { id: 'scroll', x: 468, y: 118, r: 36, label: '字画上的字换了' },
      { id: 'bird', x: 128, y: 158, r: 34, label: '窗外多了一只鸟' },
      { id: 'jar', x: 402, y: 196, r: 32, label: '架子上的茶罐少了一个' },
      { id: 'cups', x: 366, y: 300, r: 36, label: '桌上多了一只茶杯' },
      { id: 'cat', x: 148, y: 352, r: 38, label: '茶馆的猫不见了' },
      { id: 'flower', x: 502, y: 338, r: 34, label: '盆栽的花色不同' },
    ],
  },
  {
    id: 'pond',
    name: '荷塘月色',
    en: 'Lotus Pond',
    time: 150,
    sky: ['#cfe8dd', '#a8d3c0'],
    diffs: [
      { id: 'willow', x: 84, y: 120, r: 38, label: '柳枝上多了一个风筝' },
      { id: 'pavilion', x: 452, y: 128, r: 38, label: '凉亭的瓦色变了' },
      { id: 'bridge', x: 280, y: 238, r: 36, label: '桥栏少了一根柱子' },
      { id: 'duck', x: 150, y: 316, r: 36, label: '小鸭子的数量不同' },
      { id: 'koi', x: 368, y: 352, r: 36, label: '锦鲤的颜色变了' },
      { id: 'lotus', x: 478, y: 300, r: 34, label: '荷花开成了莲蓬' },
      { id: 'dragonfly', x: 222, y: 168, r: 32, label: '蜻蜓飞走了' },
      { id: 'stone', x: 66, y: 382, r: 34, label: '湖石上多了一只青蛙' },
    ],
  },
  {
    id: 'market',
    name: '夜市灯火',
    en: 'Night Market',
    time: 165,
    sky: ['#2b2a55', '#4a3a6b'],
    diffs: [
      { id: 'moon', x: 492, y: 66, r: 34, label: '月亮变成了弯月' },
      { id: 'sign', x: 150, y: 150, r: 38, label: '招牌的字换了' },
      { id: 'balloons', x: 406, y: 140, r: 36, label: '气球少了一个' },
      { id: 'umbrella', x: 282, y: 206, r: 36, label: '油纸伞的颜色变了' },
      { id: 'crates', x: 84, y: 330, r: 36, label: '木箱上多了一个西瓜' },
      { id: 'cat', x: 492, y: 356, r: 36, label: '摊边的猫换了姿势' },
      { id: 'lamp', x: 280, y: 119, r: 32, label: '串灯有一盏不亮了' },
      { id: 'buns', x: 330, y: 284, r: 36, label: '蒸笼里的包子数量不同' },
    ],
  },
  {
    id: 'harbour',
    name: '渔港清晨',
    en: 'Harbour Dawn',
    time: 165,
    sky: ['#f9d9a8', '#f2b8a0'],
    diffs: [
      { id: 'sun', x: 108, y: 80, r: 36, label: '太阳的位置升高了' },
      { id: 'lighthouse', x: 478, y: 150, r: 38, label: '灯塔的条纹变了' },
      { id: 'gulls', x: 300, y: 96, r: 36, label: '海鸥多了一只' },
      { id: 'flag', x: 212, y: 186, r: 34, label: '渔船的旗子换了颜色' },
      { id: 'sail', x: 239, y: 238, r: 38, label: '帆上多了一个补丁' },
      { id: 'fisherman', x: 92, y: 262, r: 36, label: '渔夫的帽子不见了' },
      { id: 'crates', x: 470, y: 348, r: 36, label: '鱼筐里多了一条大鱼' },
      { id: 'buoy', x: 262, y: 368, r: 34, label: '浮标的颜色变了' },
    ],
  },
  {
    id: 'temple',
    name: '云山古寺',
    en: 'Mountain Temple',
    time: 180,
    sky: ['#d9e8f2', '#b7d2e4'],
    diffs: [
      { id: 'crane', x: 116, y: 88, r: 36, label: '仙鹤飞走了' },
      { id: 'pagoda', x: 420, y: 140, r: 40, label: '宝塔少了一层' },
      { id: 'bell', x: 176, y: 248, r: 36, label: '钟楼的铜钟不见了' },
      { id: 'pine', x: 506, y: 268, r: 36, label: '松树上多了一个鸟窝' },
      { id: 'monk', x: 322, y: 356, r: 42, label: '小和尚的扫帚换了方向' },
      { id: 'lantern', x: 84, y: 330, r: 34, label: '石灯笼亮起来了' },
      { id: 'cloud', x: 268, y: 120, r: 38, label: '云朵的形状变了' },
      { id: 'steps', x: 420, y: 372, r: 36, label: '台阶上多了一只小猫' },
    ],
  },
  {
    id: 'snow',
    name: '雪夜山村',
    en: 'Snow Village',
    time: 180,
    sky: ['#26355c', '#3d5480'],
    diffs: [
      { id: 'moon', x: 110, y: 62, r: 34, label: '月亮旁边多了一颗星' },
      { id: 'smoke', x: 330, y: 96, r: 36, label: '烟囱的烟变了形状' },
      { id: 'window', x: 200, y: 274, r: 36, label: '窗户的灯光熄了' },
      { id: 'snowman', x: 452, y: 318, r: 40, label: '雪人的围巾颜色变了' },
      { id: 'sled', x: 128, y: 352, r: 38, label: '雪橇上多了一个包裹' },
      { id: 'dog', x: 310, y: 366, r: 36, label: '小狗不见了' },
      { id: 'pine', x: 512, y: 170, r: 36, label: '松树上的雪少了一块' },
      { id: 'wreath', x: 262, y: 262, r: 34, label: '门上的花环不见了' },
    ],
  },
];

// 计分：找对基础分、连击加成、点错扣分、提示扣分、剩余时间奖励。
export const SCORE = {
  find: 100,
  comboStep: 25,
  mistake: -40,
  hint: -60,
  timeBonusPerSec: 2,
};

export const MAX_MISTAKES = 3;
export const HINTS_PER_LEVEL = 3;
