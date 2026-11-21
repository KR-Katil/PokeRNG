// ==================== Mega Evolution & Mega Items Database ====================
// 93 Mega Stones + 2 Orbs (Total 95 Unique Items with distinct pricing & exact mappings)

const MEGA_ITEMS = [
  {
    "id": "abomasite",
    "name": "눈설왕나이트",
    "file": "abomasite.png",
    "pokemonId": 460,
    "pokemonName": "눈설왕",
    "targetSprite": "460-mega",
    "tier": "일반",
    "price": 5000,
    "description": "눈설왕에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "absolite",
    "name": "앱솔나이트",
    "file": "absolite.png",
    "pokemonId": 359,
    "pokemonName": "앱솔",
    "targetSprite": "359-mega",
    "tier": "일반",
    "price": 5150,
    "description": "앱솔에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "absolite_z",
    "name": "앱솔나이트 Z",
    "file": "absolite_z.png",
    "pokemonId": 359,
    "pokemonName": "앱솔",
    "targetSprite": "359-mega-z",
    "tier": "일반",
    "price": 5300,
    "description": "앱솔에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "aerodactylite",
    "name": "프테라나이트",
    "file": "aerodactylite.png",
    "pokemonId": 142,
    "pokemonName": "프테라",
    "targetSprite": "142-mega",
    "tier": "일반",
    "price": 5450,
    "description": "프테라에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "aggronite",
    "name": "보스로라나이트",
    "file": "aggronite.png",
    "pokemonId": 306,
    "pokemonName": "보스로라",
    "targetSprite": "306-mega",
    "tier": "일반",
    "price": 5600,
    "description": "보스로라에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "alakazite",
    "name": "후딘나이트",
    "file": "alakazite.png",
    "pokemonId": 65,
    "pokemonName": "후딘",
    "targetSprite": "65-mega",
    "tier": "일반",
    "price": 5750,
    "description": "후딘에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "altarianite",
    "name": "파비코리나이트",
    "file": "altarianite.png",
    "pokemonId": 334,
    "pokemonName": "파비코리",
    "targetSprite": "334-mega",
    "tier": "일반",
    "price": 5900,
    "description": "파비코리에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "ampharosite",
    "name": "전룡나이트",
    "file": "ampharosite.png",
    "pokemonId": 181,
    "pokemonName": "전룡",
    "targetSprite": "181-mega",
    "tier": "일반",
    "price": 6050,
    "description": "전룡에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "audinite",
    "name": "다부니나이트",
    "file": "audinite.png",
    "pokemonId": 531,
    "pokemonName": "다부니",
    "targetSprite": "531-mega",
    "tier": "일반",
    "price": 6200,
    "description": "다부니에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "banettite",
    "name": "다크펫나이트",
    "file": "banettite.png",
    "pokemonId": 354,
    "pokemonName": "다크펫",
    "targetSprite": "354-mega",
    "tier": "일반",
    "price": 6350,
    "description": "다크펫에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "barbaracite",
    "name": "거북손데스나이트",
    "file": "barbaracite.png",
    "pokemonId": 689,
    "pokemonName": "거북손데스",
    "targetSprite": "689-mega",
    "tier": "일반",
    "price": 6500,
    "description": "거북손데스에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "baxcalibrite",
    "name": "드닐레이브나이트",
    "file": "baxcalibrite.png",
    "pokemonId": 998,
    "pokemonName": "드닐레이브",
    "targetSprite": "998-mega",
    "tier": "일반",
    "price": 6650,
    "description": "드닐레이브에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "beedrillite",
    "name": "독침붕나이트",
    "file": "beedrillite.png",
    "pokemonId": 15,
    "pokemonName": "독침붕",
    "targetSprite": "15-mega",
    "tier": "일반",
    "price": 6800,
    "description": "독침붕에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "blastoisinite",
    "name": "거북왕나이트",
    "file": "blastoisinite.png",
    "pokemonId": 9,
    "pokemonName": "거북왕",
    "targetSprite": "9-mega",
    "tier": "일반",
    "price": 6950,
    "description": "거북왕에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "blazikenite",
    "name": "번치코나이트",
    "file": "blazikenite.png",
    "pokemonId": 257,
    "pokemonName": "번치코",
    "targetSprite": "257-mega",
    "tier": "일반",
    "price": 7100,
    "description": "번치코에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "cameruptite",
    "name": "폭타나이트",
    "file": "cameruptite.png",
    "pokemonId": 323,
    "pokemonName": "폭타",
    "targetSprite": "323-mega",
    "tier": "일반",
    "price": 7250,
    "description": "폭타에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "chandelurite",
    "name": "샹델라나이트",
    "file": "chandelurite.png",
    "pokemonId": 609,
    "pokemonName": "샹델라",
    "targetSprite": "609-mega",
    "tier": "일반",
    "price": 7400,
    "description": "샹델라에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "charizardite_x",
    "name": "리자몽나이트 X",
    "file": "charizardite_x.png",
    "pokemonId": 6,
    "pokemonName": "리자몽",
    "targetSprite": "6-mega-x",
    "tier": "일반",
    "price": 7550,
    "description": "리자몽에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "charizardite_y",
    "name": "리자몽나이트 Y",
    "file": "charizardite_y.png",
    "pokemonId": 6,
    "pokemonName": "리자몽",
    "targetSprite": "6-mega-y",
    "tier": "일반",
    "price": 7700,
    "description": "리자몽에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "chesnaughtite",
    "name": "브리가론나이트",
    "file": "chesnaughtite.png",
    "pokemonId": 652,
    "pokemonName": "브리가론",
    "targetSprite": "652-mega",
    "tier": "일반",
    "price": 7850,
    "description": "브리가론에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "chimechite",
    "name": "치렁나이트",
    "file": "chimechite.png",
    "pokemonId": 358,
    "pokemonName": "치렁",
    "targetSprite": "358-mega",
    "tier": "일반",
    "price": 8000,
    "description": "치렁에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "clefablite",
    "name": "픽시나이트",
    "file": "clefablite.png",
    "pokemonId": 36,
    "pokemonName": "픽시",
    "targetSprite": "36-mega",
    "tier": "일반",
    "price": 8150,
    "description": "픽시에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "crabominite",
    "name": "모단단게나이트",
    "file": "crabominite.png",
    "pokemonId": 740,
    "pokemonName": "모단단게",
    "targetSprite": "740-mega",
    "tier": "일반",
    "price": 8300,
    "description": "모단단게에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "delphoxite",
    "name": "마폭시나이트",
    "file": "delphoxite.png",
    "pokemonId": 655,
    "pokemonName": "마폭시",
    "targetSprite": "655-mega",
    "tier": "일반",
    "price": 8450,
    "description": "마폭시에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "dragalgite",
    "name": "드래캄나이트",
    "file": "dragalgite.png",
    "pokemonId": 691,
    "pokemonName": "드래캄",
    "targetSprite": "691-mega",
    "tier": "일반",
    "price": 8600,
    "description": "드래캄에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "dragoninite",
    "name": "망나뇽나이트",
    "file": "dragoninite.png",
    "pokemonId": 149,
    "pokemonName": "망나뇽",
    "targetSprite": "149-mega",
    "tier": "일반",
    "price": 8750,
    "description": "망나뇽에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "drampanite",
    "name": "할비롱나이트",
    "file": "drampanite.png",
    "pokemonId": 780,
    "pokemonName": "할비롱",
    "targetSprite": "780-mega",
    "tier": "일반",
    "price": 8900,
    "description": "할비롱에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "eelektrossite",
    "name": "저리더프나이트",
    "file": "eelektrossite.png",
    "pokemonId": 604,
    "pokemonName": "저리더프",
    "targetSprite": "604-mega",
    "tier": "일반",
    "price": 9050,
    "description": "저리더프에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "emboarite",
    "name": "염무왕나이트",
    "file": "emboarite.png",
    "pokemonId": 500,
    "pokemonName": "염무왕",
    "targetSprite": "500-mega",
    "tier": "일반",
    "price": 9200,
    "description": "염무왕에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "excadrite",
    "name": "몰드류나이트",
    "file": "excadrite.png",
    "pokemonId": 530,
    "pokemonName": "몰드류",
    "targetSprite": "530-mega",
    "tier": "일반",
    "price": 9350,
    "description": "몰드류에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "falinksite",
    "name": "대여르나이트",
    "file": "falinksite.png",
    "pokemonId": 870,
    "pokemonName": "대여르",
    "targetSprite": "870-mega",
    "tier": "일반",
    "price": 9500,
    "description": "대여르에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "feraligite",
    "name": "장크로다일나이트",
    "file": "feraligite.png",
    "pokemonId": 160,
    "pokemonName": "장크로다일",
    "targetSprite": "160-mega",
    "tier": "일반",
    "price": 9650,
    "description": "장크로다일에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "floettite",
    "name": "플라에트나이트",
    "file": "floettite.png",
    "pokemonId": 670,
    "pokemonName": "플라엣테",
    "targetSprite": "2670-mega",
    "tier": "일반",
    "price": 9800,
    "description": "플라엣테에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "froslassite",
    "name": "눈여아나이트",
    "file": "froslassite.png",
    "pokemonId": 478,
    "pokemonName": "눈여아",
    "targetSprite": "478-mega",
    "tier": "일반",
    "price": 9950,
    "description": "눈여아에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "galladite",
    "name": "엘레이드나이트",
    "file": "galladite.png",
    "pokemonId": 475,
    "pokemonName": "엘레이드",
    "targetSprite": "475-mega",
    "tier": "일반",
    "price": 10100,
    "description": "엘레이드에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "garchompite",
    "name": "한카리아스나이트",
    "file": "garchompite.png",
    "pokemonId": 445,
    "pokemonName": "한카리아스",
    "targetSprite": "445-mega",
    "tier": "일반",
    "price": 10250,
    "description": "한카리아스에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "garchompite_z",
    "name": "한카리아스나이트 Z",
    "file": "garchompite_z.png",
    "pokemonId": 445,
    "pokemonName": "한카리아스",
    "targetSprite": "445-mega-z",
    "tier": "일반",
    "price": 10400,
    "description": "한카리아스에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "gardevoirite",
    "name": "가디안나이트",
    "file": "gardevoirite.png",
    "pokemonId": 282,
    "pokemonName": "가디안",
    "targetSprite": "282-mega",
    "tier": "일반",
    "price": 10550,
    "description": "가디안에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "gengarite",
    "name": "팬텀나이트",
    "file": "gengarite.png",
    "pokemonId": 94,
    "pokemonName": "팬텀",
    "targetSprite": "94-mega",
    "tier": "일반",
    "price": 10700,
    "description": "팬텀에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "glalitite",
    "name": "얼음귀신나이트",
    "file": "glalitite.png",
    "pokemonId": 362,
    "pokemonName": "얼음귀신",
    "targetSprite": "362-mega",
    "tier": "일반",
    "price": 10850,
    "description": "얼음귀신에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "glimmoranite",
    "name": "킬라플로르나이트",
    "file": "glimmoranite.png",
    "pokemonId": 970,
    "pokemonName": "킬라플로르",
    "targetSprite": "970-mega",
    "tier": "일반",
    "price": 11000,
    "description": "킬라플로르에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "golisopite",
    "name": "갑주무사나이트",
    "file": "golisopite.png",
    "pokemonId": 768,
    "pokemonName": "갑주무사",
    "targetSprite": "768-mega",
    "tier": "일반",
    "price": 11150,
    "description": "갑주무사에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "golurkite",
    "name": "골루그나이트",
    "file": "golurkite.png",
    "pokemonId": 623,
    "pokemonName": "골루그",
    "targetSprite": "623-mega",
    "tier": "일반",
    "price": 11300,
    "description": "골루그에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "greninjite",
    "name": "개굴닌자나이트",
    "file": "greninjite.png",
    "pokemonId": 658,
    "pokemonName": "개굴닌자",
    "targetSprite": "658-mega",
    "tier": "일반",
    "price": 11450,
    "description": "개굴닌자에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "gyaradosite",
    "name": "갸라도스나이트",
    "file": "gyaradosite.png",
    "pokemonId": 130,
    "pokemonName": "갸라도스",
    "targetSprite": "130-mega",
    "tier": "일반",
    "price": 11600,
    "description": "갸라도스에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "hawluchanite",
    "name": "루차불나이트",
    "file": "hawluchanite.png",
    "pokemonId": 701,
    "pokemonName": "루차불",
    "targetSprite": "701-mega",
    "tier": "일반",
    "price": 11750,
    "description": "루차불에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "heracronite",
    "name": "헤라크로스나이트",
    "file": "heracronite.png",
    "pokemonId": 214,
    "pokemonName": "헤라크로스",
    "targetSprite": "214-mega",
    "tier": "일반",
    "price": 11900,
    "description": "헤라크로스에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "houndoominite",
    "name": "헬가나이트",
    "file": "houndoominite.png",
    "pokemonId": 229,
    "pokemonName": "헬가",
    "targetSprite": "229-mega",
    "tier": "일반",
    "price": 12050,
    "description": "헬가에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "kangaskhanite",
    "name": "캥카나이트",
    "file": "kangaskhanite.png",
    "pokemonId": 115,
    "pokemonName": "캥카",
    "targetSprite": "115-mega",
    "tier": "일반",
    "price": 12200,
    "description": "캥카에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "lopunnite",
    "name": "이어롭나이트",
    "file": "lopunnite.png",
    "pokemonId": 428,
    "pokemonName": "이어롭",
    "targetSprite": "428-mega",
    "tier": "일반",
    "price": 12350,
    "description": "이어롭에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "lucarionite",
    "name": "루카리오나이트",
    "file": "lucarionite.png",
    "pokemonId": 448,
    "pokemonName": "루카리오",
    "targetSprite": "448-mega",
    "tier": "일반",
    "price": 12500,
    "description": "루카리오에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "lucarionite_z",
    "name": "루카리오나이트 Z",
    "file": "lucarionite_z.png",
    "pokemonId": 448,
    "pokemonName": "루카리오",
    "targetSprite": "448-mega-z",
    "tier": "일반",
    "price": 12650,
    "description": "루카리오에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "malamarite",
    "name": "칼라마네로나이트",
    "file": "malamarite.png",
    "pokemonId": 687,
    "pokemonName": "칼라마네로",
    "targetSprite": "687-mega",
    "tier": "일반",
    "price": 12800,
    "description": "칼라마네로에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "manectite",
    "name": "썬더볼트나이트",
    "file": "manectite.png",
    "pokemonId": 310,
    "pokemonName": "썬더볼트",
    "targetSprite": "310-mega",
    "tier": "일반",
    "price": 12950,
    "description": "썬더볼트에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "mawilite",
    "name": "입치트나이트",
    "file": "mawilite.png",
    "pokemonId": 303,
    "pokemonName": "입치트",
    "targetSprite": "303-mega",
    "tier": "일반",
    "price": 13100,
    "description": "입치트에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "medichamite",
    "name": "요가램나이트",
    "file": "medichamite.png",
    "pokemonId": 308,
    "pokemonName": "요가램",
    "targetSprite": "308-mega",
    "tier": "일반",
    "price": 13250,
    "description": "요가램에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "meganiumite",
    "name": "메가니움나이트",
    "file": "meganiumite.png",
    "pokemonId": 154,
    "pokemonName": "메가니움",
    "targetSprite": "154-mega",
    "tier": "일반",
    "price": 13400,
    "description": "메가니움에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "meowsticite",
    "name": "냐오닉스나이트",
    "file": "meowsticite.png",
    "pokemonId": 678,
    "pokemonName": "냐오닉스",
    "targetSprite": "678-mega",
    "tier": "일반",
    "price": 13550,
    "description": "냐오닉스에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "metagrossite",
    "name": "메타그로스나이트",
    "file": "metagrossite.png",
    "pokemonId": 376,
    "pokemonName": "메타그로스",
    "targetSprite": "376-mega",
    "tier": "일반",
    "price": 13700,
    "description": "메타그로스에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "pidgeotite",
    "name": "피죤투나이트",
    "file": "pidgeotite.png",
    "pokemonId": 18,
    "pokemonName": "피죤투",
    "targetSprite": "18-mega",
    "tier": "일반",
    "price": 13850,
    "description": "피죤투에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "pinsirite",
    "name": "쁘사이저나이트",
    "file": "pinsirite.png",
    "pokemonId": 127,
    "pokemonName": "쁘사이저",
    "targetSprite": "127-mega",
    "tier": "일반",
    "price": 14000,
    "description": "쁘사이저에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "pyroarite",
    "name": "화염레오나이트",
    "file": "pyroarite.png",
    "pokemonId": 668,
    "pokemonName": "화염레오",
    "targetSprite": "668-mega",
    "tier": "일반",
    "price": 14150,
    "description": "화염레오에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "raichunite_x",
    "name": "라이츄나이트 X",
    "file": "raichunite_x.png",
    "pokemonId": 26,
    "pokemonName": "라이츄",
    "targetSprite": "26-mega-x",
    "tier": "일반",
    "price": 14300,
    "description": "라이츄에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "raichunite_y",
    "name": "라이츄나이트 Y",
    "file": "raichunite_y.png",
    "pokemonId": 26,
    "pokemonName": "라이츄",
    "targetSprite": "26-mega-y",
    "tier": "일반",
    "price": 14450,
    "description": "라이츄에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "sablenite",
    "name": "깜까미나이트",
    "file": "sablenite.png",
    "pokemonId": 302,
    "pokemonName": "깜까미",
    "targetSprite": "302-mega",
    "tier": "일반",
    "price": 14600,
    "description": "깜까미에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "salamencite",
    "name": "보만다나이트",
    "file": "salamencite.png",
    "pokemonId": 373,
    "pokemonName": "보만다",
    "targetSprite": "373-mega",
    "tier": "일반",
    "price": 14750,
    "description": "보만다에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "sceptilite",
    "name": "나무킹나이트",
    "file": "sceptilite.png",
    "pokemonId": 254,
    "pokemonName": "나무킹",
    "targetSprite": "254-mega",
    "tier": "일반",
    "price": 14900,
    "description": "나무킹에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "scizorite",
    "name": "핫삼나이트",
    "file": "scizorite.png",
    "pokemonId": 212,
    "pokemonName": "핫삼",
    "targetSprite": "212-mega",
    "tier": "일반",
    "price": 15050,
    "description": "핫삼에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "scolipite",
    "name": "펜드라나이트",
    "file": "scolipite.png",
    "pokemonId": 545,
    "pokemonName": "펜드라",
    "targetSprite": "545-mega",
    "tier": "일반",
    "price": 15200,
    "description": "펜드라에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "scovillainite",
    "name": "스코빌런나이트",
    "file": "scovillainite.png",
    "pokemonId": 952,
    "pokemonName": "스코빌런",
    "targetSprite": "952-mega",
    "tier": "일반",
    "price": 15350,
    "description": "스코빌런에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "scraftinite",
    "name": "곤율거니나이트",
    "file": "scraftinite.png",
    "pokemonId": 560,
    "pokemonName": "곤율거니",
    "targetSprite": "560-mega",
    "tier": "일반",
    "price": 15500,
    "description": "곤율거니에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "sharpedonite",
    "name": "샤크니아나이트",
    "file": "sharpedonite.png",
    "pokemonId": 319,
    "pokemonName": "샤크니아",
    "targetSprite": "319-mega",
    "tier": "일반",
    "price": 15650,
    "description": "샤크니아에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "skarmorite",
    "name": "무장조나이트",
    "file": "skarmorite.png",
    "pokemonId": 227,
    "pokemonName": "무장조",
    "targetSprite": "227-mega",
    "tier": "일반",
    "price": 15800,
    "description": "무장조에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "slowbronite",
    "name": "야도란나이트",
    "file": "slowbronite.png",
    "pokemonId": 80,
    "pokemonName": "야도란",
    "targetSprite": "80-mega",
    "tier": "일반",
    "price": 15950,
    "description": "야도란에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "staraptite",
    "name": "찌르호크나이트",
    "file": "staraptite.png",
    "pokemonId": 398,
    "pokemonName": "찌르호크",
    "targetSprite": "398-mega",
    "tier": "일반",
    "price": 16100,
    "description": "찌르호크에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "starminite",
    "name": "아쿠스타나이트",
    "file": "starminite.png",
    "pokemonId": 121,
    "pokemonName": "아쿠스타",
    "targetSprite": "121-mega",
    "tier": "일반",
    "price": 16250,
    "description": "아쿠스타에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "steelixite",
    "name": "강철톤나이트",
    "file": "steelixite.png",
    "pokemonId": 208,
    "pokemonName": "강철톤",
    "targetSprite": "208-mega",
    "tier": "일반",
    "price": 16400,
    "description": "강철톤에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "swampertite",
    "name": "대짱이나이트",
    "file": "swampertite.png",
    "pokemonId": 260,
    "pokemonName": "대짱이",
    "targetSprite": "260-mega",
    "tier": "일반",
    "price": 16550,
    "description": "대짱이에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "tatsugirinite",
    "name": "싸리용나이트",
    "file": "tatsugirinite.png",
    "pokemonId": 978,
    "pokemonName": "싸리용",
    "targetSprite": "978-mega-curly",
    "tier": "일반",
    "price": 16700,
    "description": "싸리용에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "tyranitarite",
    "name": "마기라스나이트",
    "file": "tyranitarite.png",
    "pokemonId": 248,
    "pokemonName": "마기라스",
    "targetSprite": "248-mega",
    "tier": "일반",
    "price": 16850,
    "description": "마기라스에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "venusaurite",
    "name": "이상해꽃나이트",
    "file": "venusaurite.png",
    "pokemonId": 3,
    "pokemonName": "이상해꽃",
    "targetSprite": "3-mega",
    "tier": "일반",
    "price": 17000,
    "description": "이상해꽃에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "victreebelite",
    "name": "우츠보트나이트",
    "file": "victreebelite.png",
    "pokemonId": 71,
    "pokemonName": "우츠보트",
    "targetSprite": "71-mega",
    "tier": "일반",
    "price": 17150,
    "description": "우츠보트에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "heatranite",
    "name": "히드런나이트",
    "file": "heatranite.png",
    "pokemonId": 485,
    "pokemonName": "히드런",
    "targetSprite": "485-mega",
    "tier": "준전설",
    "price": 25000,
    "description": "히드런에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "latiasite",
    "name": "라티아스나이트",
    "file": "latiasite.png",
    "pokemonId": 380,
    "pokemonName": "라티아스",
    "targetSprite": "380-mega",
    "tier": "준전설",
    "price": 26000,
    "description": "라티아스에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "latiosite",
    "name": "라티오스나이트",
    "file": "latiosite.png",
    "pokemonId": 381,
    "pokemonName": "라티오스",
    "targetSprite": "381-mega",
    "tier": "준전설",
    "price": 27000,
    "description": "라티오스에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "darkranite",
    "name": "다크라이나이트",
    "file": "darkranite.png",
    "pokemonId": 491,
    "pokemonName": "다크라이",
    "targetSprite": "491-mega",
    "tier": "환상",
    "price": 45000,
    "description": "다크라이에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "diancite",
    "name": "디안시나이트",
    "file": "diancite.png",
    "pokemonId": 719,
    "pokemonName": "디안시",
    "targetSprite": "719-mega",
    "tier": "환상",
    "price": 47000,
    "description": "디안시에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "magearnite",
    "name": "마기아나나이트",
    "file": "magearnite.png",
    "pokemonId": 801,
    "pokemonName": "마기아나",
    "targetSprite": "801-mega",
    "tier": "환상",
    "price": 49000,
    "description": "마기아나에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "zeraorite",
    "name": "제라오라나이트",
    "file": "zeraorite.png",
    "pokemonId": 807,
    "pokemonName": "제라오라",
    "targetSprite": "807-mega",
    "tier": "환상",
    "price": 51000,
    "description": "제라오라에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "mewtwonite_x",
    "name": "뮤츠나이트 X",
    "file": "mewtwonite_x.png",
    "pokemonId": 150,
    "pokemonName": "뮤츠",
    "targetSprite": "150-mega-x",
    "tier": "초전설",
    "price": 70000,
    "description": "뮤츠에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "mewtwonite_y",
    "name": "뮤츠나이트 Y",
    "file": "mewtwonite_y.png",
    "pokemonId": 150,
    "pokemonName": "뮤츠",
    "targetSprite": "150-mega-y",
    "tier": "초전설",
    "price": 73000,
    "description": "뮤츠에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "rayquazite",
    "name": "레쿠쟈나이트",
    "file": "rayquazite.png",
    "pokemonId": 384,
    "pokemonName": "레쿠쟈",
    "targetSprite": "384-mega",
    "tier": "초전설",
    "price": 76000,
    "description": "레쿠쟈에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "zygardite",
    "name": "지가르데나이트",
    "file": "zygardite.png",
    "pokemonId": 718,
    "pokemonName": "지가르데",
    "targetSprite": "718-mega",
    "tier": "초전설",
    "price": 79000,
    "description": "지가르데에게 지니게 하여 메가진화의 궁극의 힘을 일깨우는 신비한 돌."
  },
  {
    "id": "blue_orb",
    "name": "쪽빛 구슬",
    "file": "blue_orb.png",
    "pokemonId": 382,
    "pokemonName": "가이오가",
    "targetSprite": "382-primal",
    "tier": "초전설",
    "price": 82000,
    "description": "가이오가에게 원시회귀의 태고의 힘을 되찾아주는 신비한 구슬."
  },
  {
    "id": "red_orb",
    "name": "주홍 구슬",
    "file": "red_orb.png",
    "pokemonId": 383,
    "pokemonName": "그란돈",
    "targetSprite": "383-primal",
    "tier": "초전설",
    "price": 85000,
    "description": "그란돈에게 원시회귀의 태고의 힘을 되찾아주는 신비한 구슬."
  }
];

// Multi-frame animated sprite atlas for post-mega evolved forms
const MEGA_ANIM_ATLAS = {
  "15-mega": {
    "isExp": false,
    "s": [
      103,
      88
    ],
    "f": [
      [
        145,
        219,
        70,
        74,
        18,
        11
      ],
      [
        153,
        145,
        73,
        74,
        18,
        12
      ],
      [
        0,
        73,
        77,
        74,
        17,
        12
      ],
      [
        169,
        73,
        79,
        72,
        16,
        15
      ],
      [
        169,
        0,
        82,
        73,
        16,
        15
      ],
      [
        251,
        0,
        84,
        71,
        16,
        17
      ],
      [
        0,
        0,
        87,
        73,
        16,
        14
      ],
      [
        335,
        0,
        84,
        71,
        18,
        15
      ],
      [
        419,
        0,
        81,
        73,
        20,
        13
      ],
      [
        251,
        71,
        79,
        73,
        19,
        13
      ],
      [
        500,
        69,
        77,
        75,
        19,
        11
      ],
      [
        334,
        144,
        74,
        75,
        19,
        10
      ],
      [
        73,
        148,
        72,
        75,
        17,
        9
      ],
      [
        226,
        209,
        69,
        76,
        17,
        7
      ],
      [
        67,
        223,
        67,
        76,
        17,
        6
      ],
      [
        134,
        293,
        63,
        77,
        17,
        4
      ],
      [
        0,
        221,
        67,
        76,
        17,
        6
      ],
      [
        215,
        285,
        63,
        77,
        18,
        6
      ],
      [
        0,
        297,
        64,
        75,
        20,
        8
      ],
      [
        417,
        349,
        62,
        76,
        18,
        8
      ],
      [
        506,
        274,
        65,
        75,
        17,
        9
      ],
      [
        295,
        219,
        68,
        75,
        16,
        10
      ],
      [
        145,
        219,
        70,
        74,
        15,
        12
      ],
      [
        153,
        145,
        73,
        74,
        14,
        13
      ],
      [
        0,
        73,
        77,
        74,
        12,
        13
      ],
      [
        169,
        73,
        79,
        72,
        10,
        15
      ],
      [
        169,
        0,
        82,
        73,
        9,
        15
      ],
      [
        251,
        0,
        84,
        71,
        8,
        17
      ],
      [
        0,
        0,
        87,
        73,
        7,
        14
      ],
      [
        335,
        0,
        84,
        71,
        8,
        15
      ],
      [
        419,
        0,
        81,
        73,
        9,
        13
      ],
      [
        251,
        71,
        79,
        73,
        9,
        13
      ],
      [
        500,
        69,
        77,
        75,
        11,
        11
      ],
      [
        334,
        144,
        74,
        75,
        12,
        10
      ],
      [
        73,
        148,
        72,
        75,
        13,
        9
      ],
      [
        226,
        209,
        69,
        76,
        14,
        7
      ],
      [
        67,
        223,
        67,
        76,
        16,
        6
      ],
      [
        134,
        293,
        63,
        77,
        17,
        4
      ],
      [
        0,
        221,
        67,
        76,
        17,
        6
      ],
      [
        215,
        285,
        63,
        77,
        19,
        6
      ],
      [
        0,
        297,
        64,
        75,
        21,
        8
      ],
      [
        417,
        349,
        62,
        76,
        20,
        8
      ],
      [
        506,
        274,
        65,
        75,
        19,
        9
      ],
      [
        295,
        219,
        68,
        75,
        19,
        10
      ],
      [
        145,
        219,
        70,
        74,
        18,
        11
      ],
      [
        153,
        145,
        73,
        74,
        18,
        12
      ],
      [
        0,
        73,
        77,
        74,
        17,
        12
      ],
      [
        169,
        73,
        79,
        72,
        16,
        15
      ],
      [
        169,
        0,
        82,
        73,
        16,
        15
      ],
      [
        251,
        0,
        84,
        71,
        16,
        17
      ],
      [
        0,
        0,
        87,
        73,
        16,
        14
      ],
      [
        335,
        0,
        84,
        71,
        18,
        15
      ],
      [
        419,
        0,
        81,
        73,
        20,
        13
      ],
      [
        251,
        71,
        79,
        73,
        19,
        13
      ],
      [
        500,
        69,
        77,
        75,
        19,
        11
      ],
      [
        334,
        144,
        74,
        75,
        19,
        10
      ],
      [
        73,
        148,
        72,
        75,
        17,
        9
      ],
      [
        226,
        209,
        69,
        76,
        17,
        7
      ],
      [
        67,
        223,
        67,
        76,
        17,
        6
      ],
      [
        134,
        293,
        63,
        77,
        17,
        4
      ],
      [
        0,
        221,
        67,
        76,
        17,
        6
      ],
      [
        215,
        285,
        63,
        77,
        18,
        6
      ],
      [
        0,
        297,
        64,
        75,
        20,
        8
      ],
      [
        417,
        349,
        62,
        76,
        18,
        8
      ],
      [
        506,
        274,
        65,
        75,
        17,
        9
      ],
      [
        295,
        219,
        68,
        75,
        16,
        10
      ],
      [
        145,
        219,
        70,
        74,
        15,
        12
      ],
      [
        153,
        145,
        73,
        74,
        14,
        13
      ],
      [
        0,
        73,
        77,
        74,
        12,
        13
      ],
      [
        169,
        73,
        79,
        72,
        10,
        15
      ],
      [
        169,
        0,
        82,
        73,
        9,
        15
      ],
      [
        251,
        0,
        84,
        71,
        8,
        17
      ],
      [
        0,
        0,
        87,
        73,
        7,
        14
      ],
      [
        335,
        0,
        84,
        71,
        8,
        15
      ],
      [
        419,
        0,
        81,
        73,
        9,
        13
      ],
      [
        251,
        71,
        79,
        73,
        9,
        13
      ],
      [
        500,
        69,
        77,
        75,
        11,
        11
      ],
      [
        334,
        144,
        74,
        75,
        12,
        10
      ],
      [
        73,
        148,
        72,
        75,
        13,
        9
      ],
      [
        226,
        209,
        69,
        76,
        14,
        7
      ],
      [
        67,
        223,
        67,
        76,
        16,
        6
      ],
      [
        134,
        293,
        63,
        77,
        17,
        4
      ],
      [
        0,
        221,
        67,
        76,
        17,
        6
      ],
      [
        215,
        285,
        63,
        77,
        19,
        6
      ],
      [
        0,
        297,
        64,
        75,
        21,
        8
      ],
      [
        417,
        349,
        62,
        76,
        20,
        8
      ],
      [
        506,
        274,
        65,
        75,
        19,
        9
      ],
      [
        295,
        219,
        68,
        75,
        19,
        10
      ],
      [
        145,
        219,
        70,
        74,
        18,
        11
      ],
      [
        0,
        147,
        73,
        74,
        18,
        9
      ],
      [
        77,
        74,
        76,
        74,
        18,
        6
      ],
      [
        330,
        71,
        79,
        73,
        17,
        4
      ],
      [
        87,
        0,
        82,
        74,
        17,
        0
      ],
      [
        500,
        0,
        85,
        69,
        11,
        6
      ],
      [
        248,
        144,
        86,
        65,
        7,
        12
      ],
      [
        495,
        144,
        87,
        64,
        3,
        16
      ],
      [
        408,
        202,
        87,
        62,
        0,
        20
      ],
      [
        409,
        73,
        89,
        64,
        1,
        18
      ],
      [
        409,
        137,
        86,
        65,
        3,
        17
      ],
      [
        495,
        208,
        81,
        66,
        6,
        15
      ],
      [
        363,
        264,
        77,
        66,
        9,
        13
      ],
      [
        278,
        294,
        72,
        67,
        12,
        12
      ],
      [
        350,
        330,
        67,
        71,
        16,
        10
      ],
      [
        538,
        349,
        61,
        74,
        20,
        7
      ],
      [
        278,
        361,
        60,
        75,
        25,
        7
      ],
      [
        127,
        370,
        52,
        77,
        30,
        4
      ],
      [
        51,
        375,
        51,
        77,
        34,
        5
      ],
      [
        0,
        372,
        51,
        77,
        31,
        6
      ],
      [
        479,
        349,
        59,
        78,
        26,
        6
      ],
      [
        197,
        362,
        58,
        76,
        24,
        8
      ],
      [
        64,
        299,
        63,
        76,
        22,
        9
      ],
      [
        440,
        274,
        66,
        75,
        20,
        10
      ],
      [
        145,
        219,
        70,
        74,
        18,
        11
      ],
      [
        153,
        145,
        73,
        74,
        18,
        12
      ],
      [
        0,
        73,
        77,
        74,
        17,
        12
      ],
      [
        169,
        73,
        79,
        72,
        16,
        15
      ],
      [
        169,
        0,
        82,
        73,
        16,
        15
      ],
      [
        251,
        0,
        84,
        71,
        16,
        17
      ],
      [
        0,
        0,
        87,
        73,
        16,
        14
      ],
      [
        335,
        0,
        84,
        71,
        18,
        15
      ],
      [
        419,
        0,
        81,
        73,
        20,
        13
      ],
      [
        251,
        71,
        79,
        73,
        19,
        13
      ],
      [
        500,
        69,
        77,
        75,
        19,
        11
      ],
      [
        334,
        144,
        74,
        75,
        19,
        10
      ],
      [
        73,
        148,
        72,
        75,
        17,
        9
      ],
      [
        226,
        209,
        69,
        76,
        17,
        7
      ],
      [
        67,
        223,
        67,
        76,
        17,
        6
      ],
      [
        134,
        293,
        63,
        77,
        17,
        4
      ],
      [
        0,
        221,
        67,
        76,
        17,
        6
      ],
      [
        215,
        285,
        63,
        77,
        18,
        6
      ],
      [
        0,
        297,
        64,
        75,
        20,
        8
      ],
      [
        417,
        349,
        62,
        76,
        18,
        8
      ],
      [
        506,
        274,
        65,
        75,
        17,
        9
      ],
      [
        295,
        219,
        68,
        75,
        16,
        10
      ],
      [
        145,
        219,
        70,
        74,
        15,
        12
      ],
      [
        153,
        145,
        73,
        74,
        14,
        13
      ],
      [
        0,
        73,
        77,
        74,
        12,
        13
      ],
      [
        169,
        73,
        79,
        72,
        10,
        15
      ],
      [
        169,
        0,
        82,
        73,
        9,
        15
      ],
      [
        251,
        0,
        84,
        71,
        8,
        17
      ],
      [
        0,
        0,
        87,
        73,
        7,
        14
      ],
      [
        335,
        0,
        84,
        71,
        8,
        15
      ],
      [
        419,
        0,
        81,
        73,
        9,
        13
      ],
      [
        251,
        71,
        79,
        73,
        9,
        13
      ],
      [
        500,
        69,
        77,
        75,
        11,
        11
      ],
      [
        334,
        144,
        74,
        75,
        12,
        10
      ],
      [
        73,
        148,
        72,
        75,
        13,
        9
      ],
      [
        226,
        209,
        69,
        76,
        14,
        7
      ],
      [
        67,
        223,
        67,
        76,
        16,
        6
      ],
      [
        134,
        293,
        63,
        77,
        17,
        4
      ],
      [
        0,
        221,
        67,
        76,
        17,
        6
      ],
      [
        215,
        285,
        63,
        77,
        19,
        6
      ],
      [
        0,
        297,
        64,
        75,
        21,
        8
      ],
      [
        417,
        349,
        62,
        76,
        20,
        8
      ],
      [
        506,
        274,
        65,
        75,
        19,
        9
      ],
      [
        295,
        219,
        68,
        75,
        19,
        10
      ],
      [
        145,
        219,
        70,
        74,
        18,
        11
      ],
      [
        0,
        147,
        73,
        74,
        18,
        9
      ],
      [
        77,
        74,
        76,
        74,
        18,
        6
      ],
      [
        330,
        71,
        79,
        73,
        17,
        4
      ],
      [
        87,
        0,
        82,
        74,
        17,
        0
      ],
      [
        500,
        0,
        85,
        69,
        11,
        6
      ],
      [
        248,
        144,
        86,
        65,
        7,
        12
      ],
      [
        495,
        144,
        87,
        64,
        3,
        16
      ],
      [
        408,
        202,
        87,
        62,
        0,
        20
      ],
      [
        409,
        73,
        89,
        64,
        1,
        18
      ],
      [
        409,
        137,
        86,
        65,
        3,
        17
      ],
      [
        495,
        208,
        81,
        66,
        6,
        15
      ],
      [
        363,
        264,
        77,
        66,
        9,
        13
      ],
      [
        278,
        294,
        72,
        67,
        12,
        12
      ],
      [
        350,
        330,
        67,
        71,
        16,
        10
      ],
      [
        538,
        349,
        61,
        74,
        20,
        7
      ],
      [
        278,
        361,
        60,
        75,
        25,
        7
      ],
      [
        127,
        370,
        52,
        77,
        30,
        4
      ],
      [
        51,
        375,
        51,
        77,
        34,
        5
      ],
      [
        0,
        372,
        51,
        77,
        31,
        6
      ],
      [
        479,
        349,
        59,
        78,
        26,
        6
      ],
      [
        197,
        362,
        58,
        76,
        24,
        8
      ],
      [
        64,
        299,
        63,
        76,
        22,
        9
      ],
      [
        440,
        274,
        66,
        75,
        20,
        10
      ]
    ]
  },
  "248-mega": {
    "isExp": false,
    "s": [
      94,
      87
    ],
    "f": [
      [
        467,
        175,
        90,
        84,
        3,
        3
      ],
      [
        559,
        175,
        90,
        84,
        3,
        3
      ],
      [
        184,
        176,
        91,
        83,
        2,
        4
      ],
      [
        184,
        261,
        92,
        82,
        1,
        5
      ],
      [
        374,
        261,
        92,
        82,
        1,
        5
      ],
      [
        182,
        430,
        90,
        80,
        2,
        7
      ],
      [
        549,
        430,
        90,
        80,
        2,
        7
      ],
      [
        89,
        513,
        88,
        80,
        3,
        7
      ],
      [
        182,
        512,
        89,
        80,
        2,
        7
      ],
      [
        273,
        513,
        87,
        80,
        3,
        7
      ],
      [
        456,
        433,
        89,
        80,
        2,
        7
      ],
      [
        547,
        512,
        88,
        80,
        3,
        7
      ],
      [
        274,
        431,
        89,
        80,
        3,
        7
      ],
      [
        91,
        430,
        89,
        81,
        3,
        6
      ],
      [
        275,
        348,
        90,
        81,
        3,
        6
      ],
      [
        91,
        347,
        90,
        81,
        3,
        6
      ],
      [
        369,
        345,
        90,
        82,
        3,
        5
      ],
      [
        561,
        261,
        90,
        83,
        3,
        4
      ],
      [
        0,
        262,
        90,
        83,
        3,
        4
      ],
      [
        467,
        175,
        90,
        84,
        3,
        3
      ],
      [
        559,
        175,
        90,
        84,
        3,
        3
      ],
      [
        184,
        176,
        91,
        83,
        2,
        4
      ],
      [
        184,
        261,
        92,
        82,
        1,
        5
      ],
      [
        374,
        261,
        92,
        82,
        1,
        5
      ],
      [
        182,
        430,
        90,
        80,
        2,
        7
      ],
      [
        549,
        430,
        90,
        80,
        2,
        7
      ],
      [
        89,
        513,
        88,
        80,
        3,
        7
      ],
      [
        182,
        512,
        89,
        80,
        2,
        7
      ],
      [
        273,
        513,
        87,
        80,
        3,
        7
      ],
      [
        456,
        433,
        89,
        80,
        2,
        7
      ],
      [
        547,
        512,
        88,
        80,
        3,
        7
      ],
      [
        274,
        431,
        89,
        80,
        3,
        7
      ],
      [
        91,
        430,
        89,
        81,
        3,
        6
      ],
      [
        275,
        348,
        90,
        81,
        3,
        6
      ],
      [
        91,
        347,
        90,
        81,
        3,
        6
      ],
      [
        369,
        345,
        90,
        82,
        3,
        5
      ],
      [
        561,
        261,
        90,
        83,
        3,
        4
      ],
      [
        0,
        262,
        90,
        83,
        3,
        4
      ],
      [
        467,
        175,
        90,
        84,
        3,
        3
      ],
      [
        559,
        175,
        90,
        84,
        3,
        3
      ],
      [
        184,
        176,
        91,
        83,
        2,
        4
      ],
      [
        184,
        261,
        92,
        82,
        1,
        5
      ],
      [
        374,
        261,
        92,
        82,
        1,
        5
      ],
      [
        182,
        430,
        90,
        80,
        2,
        7
      ],
      [
        549,
        430,
        90,
        80,
        2,
        7
      ],
      [
        89,
        513,
        88,
        80,
        3,
        7
      ],
      [
        182,
        512,
        89,
        80,
        2,
        7
      ],
      [
        273,
        513,
        87,
        80,
        3,
        7
      ],
      [
        456,
        433,
        89,
        80,
        2,
        7
      ],
      [
        547,
        512,
        88,
        80,
        3,
        7
      ],
      [
        274,
        431,
        89,
        80,
        3,
        7
      ],
      [
        91,
        430,
        89,
        81,
        3,
        6
      ],
      [
        275,
        348,
        90,
        81,
        3,
        6
      ],
      [
        91,
        347,
        90,
        81,
        3,
        6
      ],
      [
        369,
        345,
        90,
        82,
        3,
        5
      ],
      [
        561,
        261,
        90,
        83,
        3,
        4
      ],
      [
        0,
        262,
        90,
        83,
        3,
        4
      ],
      [
        467,
        175,
        90,
        84,
        3,
        3
      ],
      [
        559,
        175,
        90,
        84,
        3,
        3
      ],
      [
        184,
        176,
        91,
        83,
        2,
        4
      ],
      [
        184,
        261,
        92,
        82,
        1,
        5
      ],
      [
        374,
        261,
        92,
        82,
        1,
        5
      ],
      [
        182,
        430,
        90,
        80,
        2,
        7
      ],
      [
        549,
        430,
        90,
        80,
        2,
        7
      ],
      [
        89,
        513,
        88,
        80,
        3,
        7
      ],
      [
        182,
        512,
        89,
        80,
        2,
        7
      ],
      [
        273,
        513,
        87,
        80,
        3,
        7
      ],
      [
        456,
        433,
        89,
        80,
        2,
        7
      ],
      [
        547,
        512,
        88,
        80,
        3,
        7
      ],
      [
        274,
        431,
        89,
        80,
        3,
        7
      ],
      [
        91,
        430,
        89,
        81,
        3,
        6
      ],
      [
        275,
        348,
        90,
        81,
        3,
        6
      ],
      [
        91,
        347,
        90,
        81,
        3,
        6
      ],
      [
        369,
        345,
        90,
        82,
        3,
        5
      ],
      [
        561,
        261,
        90,
        83,
        3,
        4
      ],
      [
        0,
        262,
        90,
        83,
        3,
        4
      ],
      [
        467,
        175,
        90,
        84,
        3,
        3
      ],
      [
        0,
        176,
        90,
        84,
        3,
        3
      ],
      [
        92,
        176,
        90,
        84,
        3,
        3
      ],
      [
        92,
        262,
        90,
        83,
        3,
        4
      ],
      [
        184,
        345,
        89,
        83,
        3,
        4
      ],
      [
        278,
        263,
        89,
        83,
        3,
        4
      ],
      [
        468,
        261,
        90,
        83,
        2,
        4
      ],
      [
        549,
        346,
        89,
        82,
        2,
        5
      ],
      [
        0,
        347,
        89,
        82,
        2,
        5
      ],
      [
        0,
        431,
        87,
        82,
        3,
        5
      ],
      [
        367,
        429,
        87,
        83,
        3,
        4
      ],
      [
        461,
        346,
        86,
        85,
        3,
        2
      ],
      [
        283,
        175,
        89,
        86,
        3,
        1
      ],
      [
        189,
        88,
        92,
        86,
        1,
        1
      ],
      [
        0,
        0,
        93,
        87,
        1,
        0
      ],
      [
        380,
        0,
        92,
        86,
        1,
        1
      ],
      [
        95,
        88,
        92,
        86,
        1,
        1
      ],
      [
        474,
        0,
        92,
        86,
        1,
        1
      ],
      [
        190,
        0,
        93,
        86,
        0,
        1
      ],
      [
        95,
        0,
        93,
        86,
        0,
        1
      ],
      [
        285,
        0,
        93,
        86,
        0,
        1
      ],
      [
        378,
        88,
        93,
        85,
        0,
        2
      ],
      [
        283,
        88,
        93,
        85,
        0,
        2
      ],
      [
        473,
        88,
        93,
        85,
        0,
        2
      ],
      [
        0,
        89,
        93,
        85,
        0,
        2
      ],
      [
        374,
        175,
        91,
        84,
        2,
        3
      ]
    ]
  },
  "445-mega": {
    "isExp": false,
    "s": [
      93,
      80
    ],
    "f": [
      [
        485,
        237,
        80,
        79,
        8,
        1
      ],
      [
        80,
        238,
        80,
        79,
        8,
        1
      ],
      [
        160,
        316,
        80,
        79,
        8,
        1
      ],
      [
        240,
        316,
        80,
        79,
        8,
        1
      ],
      [
        82,
        159,
        81,
        79,
        7,
        1
      ],
      [
        173,
        158,
        83,
        79,
        5,
        1
      ],
      [
        259,
        79,
        85,
        79,
        3,
        1
      ],
      [
        542,
        0,
        88,
        79,
        0,
        1
      ],
      [
        88,
        79,
        85,
        80,
        3,
        0
      ],
      [
        0,
        158,
        82,
        80,
        6,
        0
      ],
      [
        0,
        396,
        77,
        79,
        11,
        1
      ],
      [
        0,
        475,
        74,
        79,
        14,
        1
      ],
      [
        391,
        474,
        75,
        79,
        13,
        1
      ],
      [
        550,
        396,
        76,
        79,
        12,
        1
      ],
      [
        316,
        395,
        78,
        79,
        10,
        1
      ],
      [
        320,
        316,
        80,
        79,
        8,
        1
      ],
      [
        400,
        316,
        80,
        79,
        8,
        1
      ],
      [
        480,
        316,
        80,
        79,
        8,
        1
      ],
      [
        325,
        237,
        80,
        79,
        8,
        1
      ],
      [
        0,
        238,
        80,
        79,
        8,
        1
      ],
      [
        405,
        237,
        80,
        79,
        8,
        1
      ],
      [
        485,
        237,
        80,
        79,
        8,
        1
      ],
      [
        80,
        238,
        80,
        79,
        8,
        1
      ],
      [
        160,
        316,
        80,
        79,
        8,
        1
      ],
      [
        240,
        316,
        80,
        79,
        8,
        1
      ],
      [
        82,
        159,
        81,
        79,
        7,
        1
      ],
      [
        173,
        158,
        83,
        79,
        5,
        1
      ],
      [
        259,
        79,
        85,
        79,
        3,
        1
      ],
      [
        542,
        0,
        88,
        79,
        0,
        1
      ],
      [
        88,
        79,
        85,
        80,
        3,
        0
      ],
      [
        0,
        158,
        82,
        80,
        6,
        0
      ],
      [
        0,
        396,
        77,
        79,
        11,
        1
      ],
      [
        0,
        475,
        74,
        79,
        14,
        1
      ],
      [
        391,
        474,
        75,
        79,
        13,
        1
      ],
      [
        550,
        396,
        76,
        79,
        12,
        1
      ],
      [
        316,
        395,
        78,
        79,
        10,
        1
      ],
      [
        320,
        316,
        80,
        79,
        8,
        1
      ],
      [
        400,
        316,
        80,
        79,
        8,
        1
      ],
      [
        480,
        316,
        80,
        79,
        8,
        1
      ],
      [
        325,
        237,
        80,
        79,
        8,
        1
      ],
      [
        0,
        238,
        80,
        79,
        8,
        1
      ],
      [
        405,
        237,
        80,
        79,
        8,
        1
      ],
      [
        485,
        237,
        80,
        79,
        8,
        1
      ],
      [
        80,
        238,
        80,
        79,
        8,
        1
      ],
      [
        160,
        316,
        80,
        79,
        8,
        1
      ],
      [
        240,
        316,
        80,
        79,
        8,
        1
      ],
      [
        82,
        159,
        81,
        79,
        7,
        1
      ],
      [
        173,
        158,
        83,
        79,
        5,
        1
      ],
      [
        259,
        79,
        85,
        79,
        3,
        1
      ],
      [
        542,
        0,
        88,
        79,
        0,
        1
      ],
      [
        88,
        79,
        85,
        80,
        3,
        0
      ],
      [
        0,
        158,
        82,
        80,
        6,
        0
      ],
      [
        0,
        396,
        77,
        79,
        11,
        1
      ],
      [
        0,
        475,
        74,
        79,
        14,
        1
      ],
      [
        391,
        474,
        75,
        79,
        13,
        1
      ],
      [
        550,
        396,
        76,
        79,
        12,
        1
      ],
      [
        316,
        395,
        78,
        79,
        10,
        1
      ],
      [
        320,
        316,
        80,
        79,
        8,
        1
      ],
      [
        400,
        316,
        80,
        79,
        8,
        1
      ],
      [
        480,
        316,
        80,
        79,
        8,
        1
      ],
      [
        325,
        237,
        80,
        79,
        8,
        1
      ],
      [
        0,
        238,
        80,
        79,
        8,
        1
      ],
      [
        405,
        237,
        80,
        79,
        8,
        1
      ],
      [
        485,
        237,
        80,
        79,
        8,
        1
      ],
      [
        80,
        238,
        80,
        79,
        8,
        1
      ],
      [
        160,
        316,
        80,
        79,
        8,
        1
      ],
      [
        240,
        316,
        80,
        79,
        8,
        1
      ],
      [
        82,
        159,
        81,
        79,
        7,
        1
      ],
      [
        173,
        158,
        83,
        79,
        5,
        1
      ],
      [
        259,
        79,
        85,
        79,
        3,
        1
      ],
      [
        542,
        0,
        88,
        79,
        0,
        1
      ],
      [
        88,
        79,
        85,
        80,
        3,
        0
      ],
      [
        0,
        158,
        82,
        80,
        6,
        0
      ],
      [
        0,
        396,
        77,
        79,
        11,
        1
      ],
      [
        0,
        475,
        74,
        79,
        14,
        1
      ],
      [
        391,
        474,
        75,
        79,
        13,
        1
      ],
      [
        550,
        396,
        76,
        79,
        12,
        1
      ],
      [
        316,
        395,
        78,
        79,
        10,
        1
      ],
      [
        320,
        316,
        80,
        79,
        8,
        1
      ],
      [
        400,
        316,
        80,
        79,
        8,
        1
      ],
      [
        480,
        316,
        80,
        79,
        8,
        1
      ],
      [
        325,
        237,
        80,
        79,
        8,
        1
      ],
      [
        0,
        238,
        80,
        79,
        8,
        1
      ],
      [
        405,
        237,
        80,
        79,
        8,
        1
      ],
      [
        485,
        237,
        80,
        79,
        8,
        1
      ],
      [
        163,
        237,
        81,
        79,
        7,
        1
      ],
      [
        422,
        158,
        82,
        79,
        6,
        1
      ],
      [
        504,
        158,
        82,
        79,
        6,
        1
      ],
      [
        339,
        158,
        83,
        79,
        5,
        1
      ],
      [
        256,
        158,
        83,
        79,
        5,
        1
      ],
      [
        514,
        79,
        84,
        79,
        4,
        1
      ],
      [
        429,
        79,
        85,
        79,
        3,
        1
      ],
      [
        344,
        79,
        85,
        79,
        2,
        1
      ],
      [
        173,
        79,
        86,
        79,
        2,
        1
      ],
      [
        0,
        79,
        88,
        79,
        1,
        1
      ],
      [
        364,
        0,
        89,
        79,
        1,
        1
      ],
      [
        453,
        0,
        89,
        79,
        1,
        1
      ],
      [
        274,
        0,
        90,
        79,
        1,
        1
      ],
      [
        92,
        0,
        91,
        79,
        1,
        1
      ],
      [
        183,
        0,
        91,
        79,
        1,
        1
      ],
      [
        0,
        0,
        92,
        79,
        1,
        1
      ],
      [
        244,
        237,
        81,
        79,
        7,
        1
      ],
      [
        466,
        474,
        74,
        79,
        14,
        1
      ],
      [
        316,
        474,
        75,
        79,
        13,
        1
      ],
      [
        154,
        474,
        76,
        79,
        12,
        1
      ],
      [
        80,
        317,
        79,
        79,
        9,
        1
      ],
      [
        565,
        237,
        79,
        80,
        10,
        0
      ],
      [
        472,
        395,
        78,
        79,
        11,
        1
      ],
      [
        77,
        396,
        77,
        79,
        11,
        1
      ],
      [
        238,
        395,
        78,
        80,
        10,
        0
      ],
      [
        394,
        395,
        78,
        79,
        10,
        1
      ],
      [
        560,
        317,
        79,
        79,
        9,
        1
      ],
      [
        159,
        395,
        79,
        79,
        9,
        1
      ],
      [
        0,
        317,
        80,
        79,
        8,
        1
      ]
    ]
  },
  "115-mega": {
    "isExp": true,
    "s": [
      78,
      73
    ],
    "f": [
      [
        0,
        0,
        75,
        68,
        0,
        5
      ],
      [
        0,
        0,
        75,
        68,
        0,
        5
      ],
      [
        0,
        0,
        75,
        68,
        0,
        5
      ],
      [
        0,
        0,
        75,
        68,
        0,
        5
      ],
      [
        75,
        0,
        75,
        68,
        0,
        5
      ],
      [
        75,
        0,
        75,
        68,
        0,
        5
      ],
      [
        75,
        0,
        75,
        68,
        0,
        5
      ],
      [
        75,
        0,
        75,
        68,
        0,
        5
      ],
      [
        150,
        0,
        78,
        68,
        0,
        5
      ],
      [
        150,
        0,
        78,
        68,
        0,
        5
      ],
      [
        150,
        0,
        78,
        68,
        0,
        5
      ],
      [
        150,
        0,
        78,
        68,
        0,
        5
      ],
      [
        228,
        0,
        78,
        68,
        0,
        5
      ],
      [
        228,
        0,
        78,
        68,
        0,
        5
      ],
      [
        228,
        0,
        78,
        68,
        0,
        5
      ],
      [
        228,
        0,
        78,
        68,
        0,
        5
      ],
      [
        0,
        68,
        75,
        68,
        0,
        5
      ],
      [
        0,
        68,
        75,
        68,
        0,
        5
      ],
      [
        0,
        68,
        75,
        68,
        0,
        5
      ],
      [
        0,
        68,
        75,
        68,
        0,
        5
      ],
      [
        75,
        68,
        75,
        68,
        0,
        5
      ],
      [
        75,
        68,
        75,
        68,
        0,
        5
      ],
      [
        75,
        68,
        75,
        68,
        0,
        5
      ],
      [
        75,
        68,
        75,
        68,
        0,
        5
      ],
      [
        150,
        68,
        74,
        69,
        0,
        4
      ],
      [
        150,
        68,
        74,
        69,
        0,
        4
      ],
      [
        150,
        68,
        74,
        69,
        0,
        4
      ],
      [
        150,
        68,
        74,
        69,
        0,
        4
      ],
      [
        224,
        68,
        74,
        69,
        0,
        4
      ],
      [
        224,
        68,
        74,
        69,
        0,
        4
      ],
      [
        224,
        68,
        74,
        69,
        0,
        4
      ],
      [
        224,
        68,
        74,
        69,
        0,
        4
      ],
      [
        0,
        136,
        73,
        70,
        0,
        3
      ],
      [
        0,
        136,
        73,
        70,
        0,
        3
      ],
      [
        0,
        136,
        73,
        70,
        0,
        3
      ],
      [
        0,
        136,
        73,
        70,
        0,
        3
      ],
      [
        0,
        136,
        73,
        70,
        0,
        3
      ],
      [
        0,
        136,
        73,
        70,
        0,
        3
      ],
      [
        73,
        136,
        73,
        70,
        0,
        3
      ],
      [
        73,
        136,
        73,
        70,
        0,
        3
      ],
      [
        73,
        136,
        73,
        70,
        0,
        3
      ],
      [
        73,
        136,
        73,
        70,
        0,
        3
      ],
      [
        146,
        137,
        73,
        70,
        0,
        3
      ],
      [
        146,
        137,
        73,
        70,
        0,
        3
      ],
      [
        146,
        137,
        73,
        70,
        0,
        3
      ],
      [
        146,
        137,
        73,
        70,
        0,
        3
      ],
      [
        219,
        137,
        72,
        70,
        0,
        3
      ],
      [
        219,
        137,
        72,
        70,
        0,
        3
      ],
      [
        219,
        137,
        72,
        70,
        0,
        3
      ],
      [
        219,
        137,
        72,
        70,
        0,
        3
      ],
      [
        291,
        137,
        72,
        71,
        0,
        2
      ],
      [
        0,
        206,
        73,
        70,
        0,
        3
      ],
      [
        0,
        206,
        73,
        70,
        0,
        3
      ],
      [
        0,
        206,
        73,
        70,
        0,
        3
      ],
      [
        0,
        206,
        73,
        70,
        0,
        3
      ],
      [
        73,
        206,
        73,
        70,
        0,
        3
      ],
      [
        73,
        206,
        73,
        70,
        0,
        3
      ],
      [
        146,
        207,
        73,
        70,
        0,
        3
      ],
      [
        146,
        207,
        73,
        70,
        0,
        3
      ],
      [
        219,
        208,
        73,
        70,
        0,
        3
      ],
      [
        0,
        276,
        74,
        70,
        0,
        3
      ],
      [
        74,
        277,
        73,
        70,
        0,
        3
      ],
      [
        147,
        278,
        74,
        71,
        0,
        2
      ],
      [
        221,
        278,
        72,
        73,
        0,
        0
      ]
    ]
  },
  "181-mega": {
    "isExp": true,
    "s": [
      66,
      76
    ],
    "f": [
      [
        0,
        0,
        66,
        76,
        0,
        0
      ],
      [
        66,
        0,
        66,
        76,
        0,
        0
      ],
      [
        132,
        0,
        66,
        76,
        0,
        0
      ],
      [
        0,
        76,
        63,
        75,
        1,
        1
      ],
      [
        0,
        76,
        63,
        75,
        1,
        1
      ],
      [
        63,
        76,
        63,
        74,
        1,
        2
      ],
      [
        126,
        76,
        63,
        74,
        1,
        2
      ],
      [
        63,
        150,
        62,
        73,
        2,
        3
      ],
      [
        0,
        151,
        61,
        72,
        2,
        4
      ],
      [
        125,
        150,
        62,
        73,
        2,
        3
      ]
    ]
  },
  "384-mega": {
    "isExp": true,
    "s": [
      105,
      103
    ],
    "f": [
      [
        0,
        0,
        98,
        98,
        5,
        4
      ],
      [
        0,
        0,
        98,
        98,
        5,
        4
      ],
      [
        0,
        98,
        105,
        93,
        0,
        10
      ],
      [
        98,
        0,
        101,
        94,
        3,
        9
      ],
      [
        98,
        0,
        101,
        94,
        3,
        9
      ],
      [
        105,
        94,
        91,
        100,
        8,
        0
      ],
      [
        0,
        191,
        91,
        100,
        8,
        0
      ],
      [
        196,
        94,
        89,
        100,
        8,
        0
      ],
      [
        91,
        194,
        99,
        96,
        5,
        6
      ],
      [
        91,
        194,
        99,
        96,
        5,
        6
      ],
      [
        190,
        194,
        94,
        96,
        6,
        5
      ],
      [
        190,
        194,
        94,
        96,
        6,
        5
      ]
    ]
  },
  "719-mega": {
    "isExp": true,
    "s": [
      94,
      92
    ],
    "f": [
      [
        0,
        0,
        81,
        85,
        9,
        0
      ],
      [
        81,
        0,
        78,
        86,
        10,
        0
      ],
      [
        81,
        0,
        78,
        86,
        10,
        0
      ],
      [
        81,
        0,
        78,
        86,
        10,
        0
      ],
      [
        81,
        0,
        78,
        86,
        10,
        0
      ],
      [
        159,
        0,
        79,
        86,
        9,
        0
      ],
      [
        159,
        0,
        79,
        86,
        9,
        0
      ],
      [
        159,
        0,
        79,
        86,
        9,
        0
      ],
      [
        159,
        0,
        79,
        86,
        9,
        0
      ],
      [
        238,
        0,
        80,
        86,
        8,
        0
      ],
      [
        238,
        0,
        80,
        86,
        8,
        0
      ],
      [
        238,
        0,
        80,
        86,
        8,
        0
      ],
      [
        238,
        0,
        80,
        86,
        8,
        0
      ],
      [
        318,
        0,
        81,
        86,
        7,
        0
      ],
      [
        318,
        0,
        81,
        86,
        7,
        0
      ],
      [
        318,
        0,
        81,
        86,
        7,
        0
      ],
      [
        318,
        0,
        81,
        86,
        7,
        0
      ],
      [
        399,
        0,
        82,
        86,
        6,
        0
      ],
      [
        399,
        0,
        82,
        86,
        6,
        0
      ],
      [
        399,
        0,
        82,
        86,
        6,
        0
      ],
      [
        399,
        0,
        82,
        86,
        6,
        0
      ],
      [
        481,
        0,
        82,
        86,
        6,
        0
      ],
      [
        481,
        0,
        82,
        86,
        6,
        0
      ],
      [
        481,
        0,
        82,
        86,
        6,
        0
      ],
      [
        481,
        0,
        82,
        86,
        6,
        0
      ],
      [
        563,
        0,
        81,
        86,
        7,
        0
      ],
      [
        563,
        0,
        81,
        86,
        7,
        0
      ],
      [
        563,
        0,
        81,
        86,
        7,
        0
      ],
      [
        563,
        0,
        81,
        86,
        7,
        0
      ],
      [
        644,
        0,
        78,
        86,
        10,
        0
      ],
      [
        644,
        0,
        78,
        86,
        10,
        0
      ],
      [
        644,
        0,
        78,
        86,
        10,
        0
      ],
      [
        644,
        0,
        78,
        86,
        10,
        0
      ],
      [
        0,
        85,
        76,
        86,
        12,
        0
      ],
      [
        0,
        85,
        76,
        86,
        12,
        0
      ],
      [
        0,
        85,
        76,
        86,
        12,
        0
      ],
      [
        0,
        85,
        76,
        86,
        12,
        0
      ],
      [
        76,
        86,
        75,
        86,
        13,
        0
      ],
      [
        76,
        86,
        75,
        86,
        13,
        0
      ],
      [
        76,
        86,
        75,
        86,
        13,
        0
      ],
      [
        76,
        86,
        75,
        86,
        13,
        0
      ],
      [
        151,
        86,
        77,
        86,
        11,
        0
      ],
      [
        151,
        86,
        77,
        86,
        11,
        0
      ],
      [
        151,
        86,
        77,
        86,
        11,
        0
      ],
      [
        151,
        86,
        77,
        86,
        11,
        0
      ],
      [
        228,
        86,
        79,
        86,
        11,
        0
      ],
      [
        307,
        86,
        81,
        86,
        9,
        0
      ],
      [
        388,
        86,
        82,
        86,
        8,
        0
      ],
      [
        470,
        86,
        81,
        86,
        9,
        0
      ],
      [
        551,
        86,
        81,
        86,
        9,
        0
      ],
      [
        632,
        86,
        80,
        86,
        10,
        0
      ],
      [
        712,
        86,
        75,
        86,
        15,
        0
      ],
      [
        0,
        171,
        76,
        86,
        14,
        0
      ],
      [
        76,
        172,
        78,
        86,
        12,
        0
      ],
      [
        154,
        172,
        77,
        86,
        13,
        0
      ],
      [
        231,
        172,
        78,
        87,
        10,
        0
      ],
      [
        231,
        172,
        78,
        87,
        10,
        0
      ],
      [
        231,
        172,
        78,
        87,
        10,
        0
      ],
      [
        231,
        172,
        78,
        87,
        10,
        0
      ],
      [
        309,
        172,
        77,
        87,
        11,
        0
      ],
      [
        309,
        172,
        77,
        87,
        11,
        0
      ],
      [
        309,
        172,
        77,
        87,
        11,
        0
      ],
      [
        309,
        172,
        77,
        87,
        11,
        0
      ],
      [
        386,
        172,
        79,
        87,
        10,
        0
      ],
      [
        386,
        172,
        79,
        87,
        10,
        0
      ],
      [
        386,
        172,
        79,
        87,
        10,
        0
      ],
      [
        386,
        172,
        79,
        87,
        10,
        0
      ],
      [
        465,
        172,
        82,
        87,
        8,
        1
      ],
      [
        465,
        172,
        82,
        87,
        8,
        1
      ],
      [
        465,
        172,
        82,
        87,
        8,
        1
      ],
      [
        465,
        172,
        82,
        87,
        8,
        1
      ],
      [
        547,
        172,
        92,
        87,
        2,
        4
      ],
      [
        547,
        172,
        92,
        87,
        2,
        4
      ],
      [
        547,
        172,
        92,
        87,
        2,
        4
      ],
      [
        547,
        172,
        92,
        87,
        2,
        4
      ],
      [
        639,
        172,
        79,
        87,
        11,
        0
      ],
      [
        0,
        258,
        77,
        87,
        13,
        0
      ],
      [
        77,
        258,
        79,
        87,
        12,
        0
      ],
      [
        156,
        259,
        82,
        87,
        10,
        0
      ],
      [
        238,
        259,
        85,
        87,
        9,
        2
      ],
      [
        323,
        259,
        91,
        87,
        0,
        4
      ],
      [
        414,
        259,
        90,
        88,
        2,
        4
      ],
      [
        414,
        259,
        90,
        88,
        2,
        4
      ],
      [
        414,
        259,
        90,
        88,
        2,
        4
      ],
      [
        414,
        259,
        90,
        88,
        2,
        4
      ],
      [
        414,
        259,
        90,
        88,
        2,
        4
      ],
      [
        504,
        259,
        89,
        88,
        3,
        4
      ],
      [
        504,
        259,
        89,
        88,
        3,
        4
      ],
      [
        504,
        259,
        89,
        88,
        3,
        4
      ],
      [
        504,
        259,
        89,
        88,
        3,
        4
      ],
      [
        504,
        259,
        89,
        88,
        3,
        4
      ],
      [
        593,
        259,
        87,
        88,
        4,
        4
      ],
      [
        593,
        259,
        87,
        88,
        4,
        4
      ],
      [
        593,
        259,
        87,
        88,
        4,
        4
      ],
      [
        593,
        259,
        87,
        88,
        4,
        4
      ],
      [
        593,
        259,
        87,
        88,
        4,
        4
      ],
      [
        680,
        259,
        84,
        88,
        6,
        4
      ],
      [
        680,
        259,
        84,
        88,
        6,
        4
      ],
      [
        680,
        259,
        84,
        88,
        6,
        4
      ],
      [
        680,
        259,
        84,
        88,
        6,
        4
      ],
      [
        0,
        345,
        82,
        88,
        7,
        2
      ],
      [
        0,
        345,
        82,
        88,
        7,
        2
      ],
      [
        0,
        345,
        82,
        88,
        7,
        2
      ],
      [
        0,
        345,
        82,
        88,
        7,
        2
      ],
      [
        82,
        346,
        81,
        88,
        7,
        2
      ],
      [
        82,
        346,
        81,
        88,
        7,
        2
      ],
      [
        82,
        346,
        81,
        88,
        7,
        2
      ],
      [
        82,
        346,
        81,
        88,
        7,
        2
      ],
      [
        163,
        346,
        80,
        88,
        8,
        1
      ],
      [
        163,
        346,
        80,
        88,
        8,
        1
      ],
      [
        163,
        346,
        80,
        88,
        8,
        1
      ],
      [
        163,
        346,
        80,
        88,
        8,
        1
      ],
      [
        243,
        346,
        79,
        88,
        8,
        0
      ],
      [
        243,
        346,
        79,
        88,
        8,
        0
      ],
      [
        243,
        346,
        79,
        88,
        8,
        0
      ],
      [
        243,
        346,
        79,
        88,
        8,
        0
      ],
      [
        322,
        346,
        80,
        88,
        7,
        0
      ],
      [
        322,
        346,
        80,
        88,
        7,
        0
      ],
      [
        322,
        346,
        80,
        88,
        7,
        0
      ],
      [
        322,
        346,
        80,
        88,
        7,
        0
      ],
      [
        402,
        347,
        79,
        88,
        9,
        0
      ],
      [
        402,
        347,
        79,
        88,
        9,
        0
      ],
      [
        402,
        347,
        79,
        88,
        9,
        0
      ],
      [
        402,
        347,
        79,
        88,
        9,
        0
      ],
      [
        481,
        347,
        80,
        88,
        9,
        0
      ],
      [
        481,
        347,
        80,
        88,
        9,
        0
      ],
      [
        481,
        347,
        80,
        88,
        9,
        0
      ],
      [
        481,
        347,
        80,
        88,
        9,
        0
      ],
      [
        561,
        347,
        78,
        88,
        9,
        2
      ],
      [
        561,
        347,
        78,
        88,
        9,
        2
      ],
      [
        561,
        347,
        78,
        88,
        9,
        2
      ],
      [
        561,
        347,
        78,
        88,
        9,
        2
      ],
      [
        639,
        347,
        79,
        88,
        9,
        4
      ],
      [
        639,
        347,
        79,
        88,
        9,
        4
      ],
      [
        639,
        347,
        79,
        88,
        9,
        4
      ],
      [
        639,
        347,
        79,
        88,
        9,
        4
      ],
      [
        0,
        433,
        81,
        88,
        8,
        4
      ],
      [
        0,
        433,
        81,
        88,
        8,
        4
      ],
      [
        0,
        433,
        81,
        88,
        8,
        4
      ],
      [
        0,
        433,
        81,
        88,
        8,
        4
      ],
      [
        81,
        434,
        84,
        88,
        6,
        4
      ],
      [
        81,
        434,
        84,
        88,
        6,
        4
      ],
      [
        81,
        434,
        84,
        88,
        6,
        4
      ],
      [
        81,
        434,
        84,
        88,
        6,
        4
      ],
      [
        165,
        434,
        88,
        88,
        4,
        4
      ],
      [
        165,
        434,
        88,
        88,
        4,
        4
      ],
      [
        165,
        434,
        88,
        88,
        4,
        4
      ],
      [
        165,
        434,
        88,
        88,
        4,
        4
      ],
      [
        253,
        434,
        94,
        88,
        0,
        4
      ],
      [
        253,
        434,
        94,
        88,
        0,
        4
      ],
      [
        253,
        434,
        94,
        88,
        0,
        4
      ],
      [
        253,
        434,
        94,
        88,
        0,
        4
      ],
      [
        347,
        435,
        93,
        88,
        1,
        4
      ],
      [
        347,
        435,
        93,
        88,
        1,
        4
      ],
      [
        347,
        435,
        93,
        88,
        1,
        4
      ],
      [
        347,
        435,
        93,
        88,
        1,
        4
      ],
      [
        440,
        435,
        92,
        88,
        2,
        4
      ],
      [
        440,
        435,
        92,
        88,
        2,
        4
      ],
      [
        440,
        435,
        92,
        88,
        2,
        4
      ],
      [
        440,
        435,
        92,
        88,
        2,
        4
      ],
      [
        532,
        435,
        90,
        88,
        3,
        4
      ],
      [
        532,
        435,
        90,
        88,
        3,
        4
      ],
      [
        532,
        435,
        90,
        88,
        3,
        4
      ],
      [
        532,
        435,
        90,
        88,
        3,
        4
      ],
      [
        532,
        435,
        90,
        88,
        3,
        4
      ],
      [
        622,
        435,
        84,
        88,
        6,
        4
      ],
      [
        706,
        435,
        81,
        88,
        8,
        0
      ],
      [
        0,
        521,
        81,
        88,
        9,
        0
      ],
      [
        81,
        522,
        82,
        88,
        8,
        2
      ],
      [
        163,
        522,
        83,
        88,
        7,
        2
      ],
      [
        246,
        522,
        82,
        88,
        8,
        1
      ],
      [
        328,
        523,
        82,
        88,
        7,
        0
      ],
      [
        410,
        523,
        85,
        88,
        9,
        1
      ],
      [
        495,
        523,
        85,
        88,
        9,
        2
      ],
      [
        580,
        523,
        83,
        88,
        10,
        3
      ],
      [
        663,
        523,
        84,
        88,
        9,
        4
      ],
      [
        0,
        609,
        81,
        89,
        8,
        3
      ],
      [
        0,
        609,
        81,
        89,
        8,
        3
      ],
      [
        0,
        609,
        81,
        89,
        8,
        3
      ],
      [
        0,
        609,
        81,
        89,
        8,
        3
      ],
      [
        81,
        610,
        83,
        88,
        7,
        4
      ],
      [
        164,
        610,
        83,
        88,
        5,
        4
      ],
      [
        247,
        610,
        79,
        89,
        8,
        0
      ],
      [
        247,
        610,
        79,
        89,
        8,
        0
      ],
      [
        247,
        610,
        79,
        89,
        8,
        0
      ],
      [
        247,
        610,
        79,
        89,
        8,
        0
      ],
      [
        326,
        611,
        87,
        88,
        2,
        4
      ],
      [
        413,
        611,
        94,
        88,
        0,
        4
      ],
      [
        507,
        611,
        93,
        88,
        0,
        4
      ],
      [
        600,
        611,
        92,
        88,
        2,
        4
      ],
      [
        692,
        611,
        79,
        89,
        9,
        2
      ],
      [
        692,
        611,
        79,
        89,
        9,
        2
      ],
      [
        692,
        611,
        79,
        89,
        9,
        2
      ],
      [
        692,
        611,
        79,
        89,
        9,
        2
      ],
      [
        0,
        698,
        78,
        89,
        10,
        3
      ],
      [
        0,
        698,
        78,
        89,
        10,
        3
      ],
      [
        0,
        698,
        78,
        89,
        10,
        3
      ],
      [
        0,
        698,
        78,
        89,
        10,
        3
      ],
      [
        78,
        698,
        81,
        89,
        8,
        3
      ],
      [
        159,
        698,
        81,
        89,
        8,
        0
      ]
    ]
  }
};

// Helper: Get correct image path for mega sprite (considers exp / shiny folders)
function getMegaSpriteUrl(megaSprite, isShiny = false) {
    const entry = (typeof MEGA_ANIM_ATLAS !== 'undefined') ? MEGA_ANIM_ATLAS[megaSprite] : null;
    if (entry && entry.isExp) {
        return isShiny ? 'asset/pokemon/exp/shiny/' + megaSprite + '.png' : 'asset/pokemon/exp/' + megaSprite + '.png';
    }
    return isShiny ? 'asset/pokemon/shiny/' + megaSprite + '.png' : 'asset/pokemon/' + megaSprite + '.png';
}

// Lookup indices for fast queries
const MEGA_ITEM_BY_ID = {};
const MEGA_ITEMS_BY_POKEMON_ID = {};

MEGA_ITEMS.forEach(item => {
    MEGA_ITEM_BY_ID[item.id] = item;
    if (!MEGA_ITEMS_BY_POKEMON_ID[item.pokemonId]) {
        MEGA_ITEMS_BY_POKEMON_ID[item.pokemonId] = [];
    }
    MEGA_ITEMS_BY_POKEMON_ID[item.pokemonId].push(item);
});

// Helper: Get all compatible mega stones for a given pokemon ID
function getCompatibleStonesForPokemon(pokemonId) {
    return MEGA_ITEMS_BY_POKEMON_ID[pokemonId] || [];
}

// Helper: Get primary compatible mega stone
function getCompatibleStoneForPokemon(pokemonId) {
    const list = getCompatibleStonesForPokemon(pokemonId);
    return list.length > 0 ? list[0] : null;
}

// Pre-computed icon lookup map for all 95 mega/primal forms
const MEGA_ICON_MAP = {
  "460-mega": {
    "icon": "asset/pokemon/icons/4/460-mega.png",
    "shinyIcon": "asset/pokemon/icons/4/460s-mega.png"
  },
  "359-mega": {
    "icon": "asset/pokemon/icons/3/359-mega.png",
    "shinyIcon": "asset/pokemon/icons/3/359s-mega.png"
  },
  "359-mega-z": {
    "icon": "asset/pokemon/icons/3/359-mega-z.png",
    "shinyIcon": "asset/pokemon/icons/3/359s-mega-z.png"
  },
  "142-mega": {
    "icon": "asset/pokemon/icons/1/142-mega.png",
    "shinyIcon": "asset/pokemon/icons/1/142s-mega.png"
  },
  "306-mega": {
    "icon": "asset/pokemon/icons/3/306-mega.png",
    "shinyIcon": "asset/pokemon/icons/3/306s-mega.png"
  },
  "65-mega": {
    "icon": "asset/pokemon/icons/1/65-mega.png",
    "shinyIcon": "asset/pokemon/icons/1/65s-mega.png"
  },
  "334-mega": {
    "icon": "asset/pokemon/icons/3/334-mega.png",
    "shinyIcon": "asset/pokemon/icons/3/334s-mega.png"
  },
  "181-mega": {
    "icon": "asset/pokemon/icons/2/181-mega.png",
    "shinyIcon": "asset/pokemon/icons/2/181s-mega.png"
  },
  "531-mega": {
    "icon": "asset/pokemon/icons/5/531-mega.png",
    "shinyIcon": "asset/pokemon/icons/5/531s-mega.png"
  },
  "354-mega": {
    "icon": "asset/pokemon/icons/3/354-mega.png",
    "shinyIcon": "asset/pokemon/icons/3/354s-mega.png"
  },
  "689-mega": {
    "icon": "asset/pokemon/icons/6/689-mega.png",
    "shinyIcon": "asset/pokemon/icons/6/689s-mega.png"
  },
  "998-mega": {
    "icon": "asset/pokemon/icons/9/998-mega.png",
    "shinyIcon": "asset/pokemon/icons/9/998s-mega.png"
  },
  "15-mega": {
    "icon": "asset/pokemon/icons/1/15-mega.png",
    "shinyIcon": "asset/pokemon/icons/1/15s-mega.png"
  },
  "9-mega": {
    "icon": "asset/pokemon/icons/1/9-mega.png",
    "shinyIcon": "asset/pokemon/icons/1/9s-mega.png"
  },
  "257-mega": {
    "icon": "asset/pokemon/icons/3/257-mega.png",
    "shinyIcon": "asset/pokemon/icons/3/257s-mega.png"
  },
  "323-mega": {
    "icon": "asset/pokemon/icons/3/323-mega.png",
    "shinyIcon": "asset/pokemon/icons/3/323s-mega.png"
  },
  "609-mega": {
    "icon": "asset/pokemon/icons/5/609-mega.png",
    "shinyIcon": "asset/pokemon/icons/5/609s-mega.png"
  },
  "6-mega-x": {
    "icon": "asset/pokemon/icons/1/6-mega-x.png",
    "shinyIcon": "asset/pokemon/icons/1/6s-mega-x.png"
  },
  "6-mega-y": {
    "icon": "asset/pokemon/icons/1/6-mega-y.png",
    "shinyIcon": "asset/pokemon/icons/1/6s-mega-y.png"
  },
  "652-mega": {
    "icon": "asset/pokemon/icons/6/652-mega.png",
    "shinyIcon": "asset/pokemon/icons/6/652s-mega.png"
  },
  "358-mega": {
    "icon": "asset/pokemon/icons/3/358-mega.png",
    "shinyIcon": "asset/pokemon/icons/3/358s-mega.png"
  },
  "36-mega": {
    "icon": "asset/pokemon/icons/1/36-mega.png",
    "shinyIcon": "asset/pokemon/icons/1/36s-mega.png"
  },
  "740-mega": {
    "icon": "asset/pokemon/icons/7/740-mega.png",
    "shinyIcon": "asset/pokemon/icons/7/740s-mega.png"
  },
  "655-mega": {
    "icon": "asset/pokemon/icons/6/655-mega.png",
    "shinyIcon": "asset/pokemon/icons/6/655s-mega.png"
  },
  "691-mega": {
    "icon": "asset/pokemon/icons/6/691-mega.png",
    "shinyIcon": "asset/pokemon/icons/6/691s-mega.png"
  },
  "149-mega": {
    "icon": "asset/pokemon/icons/1/149-mega.png",
    "shinyIcon": "asset/pokemon/icons/1/149s-mega.png"
  },
  "780-mega": {
    "icon": "asset/pokemon/icons/7/780-mega.png",
    "shinyIcon": "asset/pokemon/icons/7/780s-mega.png"
  },
  "604-mega": {
    "icon": "asset/pokemon/icons/5/604-mega.png",
    "shinyIcon": "asset/pokemon/icons/5/604s-mega.png"
  },
  "500-mega": {
    "icon": "asset/pokemon/icons/5/500-mega.png",
    "shinyIcon": "asset/pokemon/icons/5/500s-mega.png"
  },
  "530-mega": {
    "icon": "asset/pokemon/icons/5/530-mega.png",
    "shinyIcon": "asset/pokemon/icons/5/530s-mega.png"
  },
  "870-mega": {
    "icon": "asset/pokemon/icons/8/870-mega.png",
    "shinyIcon": "asset/pokemon/icons/8/870s-mega.png"
  },
  "160-mega": {
    "icon": "asset/pokemon/icons/2/160-mega.png",
    "shinyIcon": "asset/pokemon/icons/2/160s-mega.png"
  },
  "2670-mega": {
    "icon": "asset/pokemon/icons/6/2670-mega.png",
    "shinyIcon": "asset/pokemon/icons/6/2670s-mega.png"
  },
  "478-mega": {
    "icon": "asset/pokemon/icons/4/478-mega.png",
    "shinyIcon": "asset/pokemon/icons/4/478s-mega.png"
  },
  "475-mega": {
    "icon": "asset/pokemon/icons/4/475-mega.png",
    "shinyIcon": "asset/pokemon/icons/4/475s-mega.png"
  },
  "445-mega": {
    "icon": "asset/pokemon/icons/4/445-mega.png",
    "shinyIcon": "asset/pokemon/icons/4/445s-mega.png"
  },
  "445-mega-z": {
    "icon": "asset/pokemon/icons/4/445-mega-z.png",
    "shinyIcon": "asset/pokemon/icons/4/445s-mega-z.png"
  },
  "282-mega": {
    "icon": "asset/pokemon/icons/3/282-mega.png",
    "shinyIcon": "asset/pokemon/icons/3/282s-mega.png"
  },
  "94-mega": {
    "icon": "asset/pokemon/icons/1/94-mega.png",
    "shinyIcon": "asset/pokemon/icons/1/94s-mega.png"
  },
  "362-mega": {
    "icon": "asset/pokemon/icons/3/362-mega.png",
    "shinyIcon": "asset/pokemon/icons/3/362s-mega.png"
  },
  "970-mega": {
    "icon": "asset/pokemon/icons/9/970-mega.png",
    "shinyIcon": "asset/pokemon/icons/9/970s-mega.png"
  },
  "768-mega": {
    "icon": "asset/pokemon/icons/7/768-mega.png",
    "shinyIcon": "asset/pokemon/icons/7/768s-mega.png"
  },
  "623-mega": {
    "icon": "asset/pokemon/icons/5/623-mega.png",
    "shinyIcon": "asset/pokemon/icons/5/623s-mega.png"
  },
  "658-mega": {
    "icon": "asset/pokemon/icons/6/658-mega.png",
    "shinyIcon": "asset/pokemon/icons/6/658s-mega.png"
  },
  "130-mega": {
    "icon": "asset/pokemon/icons/1/130-mega.png",
    "shinyIcon": "asset/pokemon/icons/1/130s-mega.png"
  },
  "701-mega": {
    "icon": "asset/pokemon/icons/6/701-mega.png",
    "shinyIcon": "asset/pokemon/icons/6/701s-mega.png"
  },
  "214-mega": {
    "icon": "asset/pokemon/icons/2/214-mega.png",
    "shinyIcon": "asset/pokemon/icons/2/214s-mega.png"
  },
  "229-mega": {
    "icon": "asset/pokemon/icons/2/229-mega.png",
    "shinyIcon": "asset/pokemon/icons/2/229s-mega.png"
  },
  "115-mega": {
    "icon": "asset/pokemon/icons/1/115-mega.png",
    "shinyIcon": "asset/pokemon/icons/1/115s-mega.png"
  },
  "428-mega": {
    "icon": "asset/pokemon/icons/4/428-mega.png",
    "shinyIcon": "asset/pokemon/icons/4/428s-mega.png"
  },
  "448-mega": {
    "icon": "asset/pokemon/icons/4/448-mega.png",
    "shinyIcon": "asset/pokemon/icons/4/448s-mega.png"
  },
  "448-mega-z": {
    "icon": "asset/pokemon/icons/4/448-mega-z.png",
    "shinyIcon": "asset/pokemon/icons/4/448s-mega-z.png"
  },
  "687-mega": {
    "icon": "asset/pokemon/icons/6/687-mega.png",
    "shinyIcon": "asset/pokemon/icons/6/687s-mega.png"
  },
  "310-mega": {
    "icon": "asset/pokemon/icons/3/310-mega.png",
    "shinyIcon": "asset/pokemon/icons/3/310s-mega.png"
  },
  "303-mega": {
    "icon": "asset/pokemon/icons/3/303-mega.png",
    "shinyIcon": "asset/pokemon/icons/3/303s-mega.png"
  },
  "308-mega": {
    "icon": "asset/pokemon/icons/3/308-mega.png",
    "shinyIcon": "asset/pokemon/icons/3/308s-mega.png"
  },
  "154-mega": {
    "icon": "asset/pokemon/icons/2/154-mega.png",
    "shinyIcon": "asset/pokemon/icons/2/154s-mega.png"
  },
  "678-mega": {
    "icon": "asset/pokemon/icons/6/678-mega.png",
    "shinyIcon": "asset/pokemon/icons/6/678s-mega.png"
  },
  "376-mega": {
    "icon": "asset/pokemon/icons/3/376-mega.png",
    "shinyIcon": "asset/pokemon/icons/3/376s-mega.png"
  },
  "18-mega": {
    "icon": "asset/pokemon/icons/1/18-mega.png",
    "shinyIcon": "asset/pokemon/icons/1/18s-mega.png"
  },
  "127-mega": {
    "icon": "asset/pokemon/icons/1/127-mega.png",
    "shinyIcon": "asset/pokemon/icons/1/127s-mega.png"
  },
  "668-mega": {
    "icon": "asset/pokemon/icons/6/668-mega.png",
    "shinyIcon": "asset/pokemon/icons/6/668s-mega.png"
  },
  "26-mega-x": {
    "icon": "asset/pokemon/icons/1/26-mega-x.png",
    "shinyIcon": "asset/pokemon/icons/1/26s-mega-x.png"
  },
  "26-mega-y": {
    "icon": "asset/pokemon/icons/1/26-mega-y.png",
    "shinyIcon": "asset/pokemon/icons/1/26s-mega-y.png"
  },
  "302-mega": {
    "icon": "asset/pokemon/icons/3/302-mega.png",
    "shinyIcon": "asset/pokemon/icons/3/302s-mega.png"
  },
  "373-mega": {
    "icon": "asset/pokemon/icons/3/373-mega.png",
    "shinyIcon": "asset/pokemon/icons/3/373s-mega.png"
  },
  "254-mega": {
    "icon": "asset/pokemon/icons/3/254-mega.png",
    "shinyIcon": "asset/pokemon/icons/3/254s-mega.png"
  },
  "212-mega": {
    "icon": "asset/pokemon/icons/2/212-mega.png",
    "shinyIcon": "asset/pokemon/icons/2/212s-mega.png"
  },
  "545-mega": {
    "icon": "asset/pokemon/icons/5/545-mega.png",
    "shinyIcon": "asset/pokemon/icons/5/545s-mega.png"
  },
  "952-mega": {
    "icon": "asset/pokemon/icons/9/952-mega.png",
    "shinyIcon": "asset/pokemon/icons/9/952s-mega.png"
  },
  "560-mega": {
    "icon": "asset/pokemon/icons/5/560-mega.png",
    "shinyIcon": "asset/pokemon/icons/5/560s-mega.png"
  },
  "319-mega": {
    "icon": "asset/pokemon/icons/3/319-mega.png",
    "shinyIcon": "asset/pokemon/icons/3/319s-mega.png"
  },
  "227-mega": {
    "icon": "asset/pokemon/icons/2/227-mega.png",
    "shinyIcon": "asset/pokemon/icons/2/227s-mega.png"
  },
  "80-mega": {
    "icon": "asset/pokemon/icons/1/80-mega.png",
    "shinyIcon": "asset/pokemon/icons/1/80s-mega.png"
  },
  "398-mega": {
    "icon": "asset/pokemon/icons/4/398-mega.png",
    "shinyIcon": "asset/pokemon/icons/4/398s-mega.png"
  },
  "121-mega": {
    "icon": "asset/pokemon/icons/1/121-mega.png",
    "shinyIcon": "asset/pokemon/icons/1/121s-mega.png"
  },
  "208-mega": {
    "icon": "asset/pokemon/icons/2/208-mega.png",
    "shinyIcon": "asset/pokemon/icons/2/208s-mega.png"
  },
  "260-mega": {
    "icon": "asset/pokemon/icons/3/260-mega.png",
    "shinyIcon": "asset/pokemon/icons/3/260s-mega.png"
  },
  "978-mega-curly": {
    "icon": "asset/pokemon/icons/9/978-mega-curly.png",
    "shinyIcon": "asset/pokemon/icons/9/978s-mega-curly.png"
  },
  "248-mega": {
    "icon": "asset/pokemon/icons/2/248-mega.png",
    "shinyIcon": "asset/pokemon/icons/2/248s-mega.png"
  },
  "3-mega": {
    "icon": "asset/pokemon/icons/1/3-mega.png",
    "shinyIcon": "asset/pokemon/icons/1/3s-mega.png"
  },
  "71-mega": {
    "icon": "asset/pokemon/icons/1/71-mega.png",
    "shinyIcon": "asset/pokemon/icons/1/71s-mega.png"
  },
  "485-mega": {
    "icon": "asset/pokemon/icons/4/485-mega.png",
    "shinyIcon": "asset/pokemon/icons/4/485s-mega.png"
  },
  "380-mega": {
    "icon": "asset/pokemon/icons/3/380-mega.png",
    "shinyIcon": "asset/pokemon/icons/3/380s-mega.png"
  },
  "381-mega": {
    "icon": "asset/pokemon/icons/3/381-mega.png",
    "shinyIcon": "asset/pokemon/icons/3/381s-mega.png"
  },
  "491-mega": {
    "icon": "asset/pokemon/icons/4/491-mega.png",
    "shinyIcon": "asset/pokemon/icons/4/491s-mega.png"
  },
  "719-mega": {
    "icon": "asset/pokemon/icons/6/719-mega.png",
    "shinyIcon": "asset/pokemon/icons/6/719s-mega.png"
  },
  "801-mega": {
    "icon": "asset/pokemon/icons/7/801-mega.png",
    "shinyIcon": "asset/pokemon/icons/7/801s-mega.png"
  },
  "807-mega": {
    "icon": "asset/pokemon/icons/7/807-mega.png",
    "shinyIcon": "asset/pokemon/icons/7/807s-mega.png"
  },
  "150-mega-x": {
    "icon": "asset/pokemon/icons/1/150-mega-x.png",
    "shinyIcon": "asset/pokemon/icons/1/150s-mega-x.png"
  },
  "150-mega-y": {
    "icon": "asset/pokemon/icons/1/150-mega-y.png",
    "shinyIcon": "asset/pokemon/icons/1/150s-mega-y.png"
  },
  "384-mega": {
    "icon": "asset/pokemon/icons/3/384-mega.png",
    "shinyIcon": "asset/pokemon/icons/3/384s-mega.png"
  },
  "718-mega": {
    "icon": "asset/pokemon/icons/6/718-mega.png",
    "shinyIcon": "asset/pokemon/icons/6/718s-mega.png"
  },
  "382-primal": {
    "icon": "asset/pokemon/icons/3/382-primal.png",
    "shinyIcon": "asset/pokemon/icons/3/382s-primal.png"
  },
  "383-primal": {
    "icon": "asset/pokemon/icons/3/383-primal.png",
    "shinyIcon": "asset/pokemon/icons/3/383s-primal.png"
  }
};

// Helper: Get icon URL for mega-evolved pokemon
function getMegaIconUrl(megaSprite, isShiny = false) {
    if (typeof MEGA_ICON_MAP !== 'undefined' && MEGA_ICON_MAP[megaSprite]) {
        return isShiny ? MEGA_ICON_MAP[megaSprite].shinyIcon : MEGA_ICON_MAP[megaSprite].icon;
    }
    return null;
}
