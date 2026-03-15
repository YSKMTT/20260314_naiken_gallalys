export type InspectionPriority = 'critical' | 'watch'

export type InspectionStatus =
  | 'unchecked'
  | 'ok'
  | 'watch'
  | 'danger'
  | 'na'

export type InspectionRecord = {
  status: InspectionStatus
  note: string
}

export type QuickKitItem = {
  id: string
  label: string
  optional?: boolean
}

export type InspectionItem = {
  id: string
  title: string
  shortLabel: string
  whatToCheck: string[]
  dangerSigns: string[]
  whyItMatters: string
  askAgent?: string[]
  priority: InspectionPriority
  tags: string[]
}

export type Section = {
  id: string
  title: string
  stepLabel: string
  intro: string
  focus: string
  items: InspectionItem[]
}

export type ScreeningRule = {
  id: string
  label: '進めてよい' | '要注意だが保留' | '撤退寄り'
  conditions: string[]
}

export type ChecklistContent = {
  title: string
  subtitle: string
  purpose: string
  photoRule: string
  recommendedFlow: string[]
  keyFocuses: string[]
  quickKit: QuickKitItem[]
  sections: Section[]
  questionsForAgent: string[]
  screeningRules: ScreeningRule[]
}

export const statusOptions: Array<{
  value: InspectionStatus
  label: string
  tone: 'neutral' | 'good' | 'watch' | 'danger'
}> = [
  { value: 'unchecked', label: '未確認', tone: 'neutral' },
  { value: 'ok', label: '問題なし', tone: 'good' },
  { value: 'watch', label: '気になる', tone: 'watch' },
  { value: 'danger', label: '危険', tone: 'danger' },
  { value: 'na', label: '対象外', tone: 'neutral' },
]

export const checklistContent: ChecklistContent = {
  title: '内見ふるい分けメモ',
  subtitle: '素人目で「次に進めるか」を決めるための巡回アプリ',
  purpose:
    '正確な診断ではなく、現地で危ない兆候を見落とさず、進行・保留・撤退の判断材料を集める。',
  photoRule:
    '写真は「気になる箇所の寄り」と「建物のどこか分かる引き」の2枚セットで残す。',
  recommendedFlow: ['まず外', '次に水回り', '次に天井・床・におい', '最後に動線'],
  keyFocuses: ['雨漏り', '水回り', '構造の違和感', '複合用途に使える動線'],
  quickKit: [
    { id: 'light', label: 'スマホのライト' },
    { id: 'measure', label: 'メジャー' },
    { id: 'slippers', label: 'スリッパ' },
    { id: 'mask', label: 'マスク' },
    { id: 'memo', label: 'メモ' },
    { id: 'level-app', label: '水平器アプリ', optional: true },
  ],
  sections: [
    {
      id: 'outside',
      title: 'まず外',
      stepLabel: 'STEP 1',
      intro:
        '外の水の入り方と、建物の外周がどこまで不穏かを先に見る。ここで違和感が強いと中の不具合も重い可能性が高い。',
      focus: '最優先: 雨漏りの入口と、建物に水が寄る条件',
      items: [
        {
          id: 'outside-eaves',
          title: '屋根と軒天',
          shortLabel: '軒天',
          whatToCheck: [
            '軒天のシミ',
            'ふくらみ',
            'はがれ',
            '黒ずみ',
            'たわみ',
            '外壁との取り合い',
          ],
          dangerSigns: [
            '一部だけでなく広くシミがある',
            'シミの周りが波打っている',
            '木が腐って押すと柔らかい',
            '玄関以外にも同じような跡がある',
          ],
          whyItMatters:
            '軒天そのものより、雨が入り続けた痕跡かどうかが重要。複数箇所なら屋根や防水全体の問題に近づく。',
          askAgent: ['このシミや補修跡はいつから把握していますか。'],
          priority: 'critical',
          tags: ['rain-leak', 'outside'],
        },
        {
          id: 'outside-wall',
          title: '外壁',
          shortLabel: '外壁',
          whatToCheck: [
            'ひび',
            '反り',
            '浮き',
            '塗装の粉ふき',
            'コーキングの割れ',
            '苔や黒ずみ',
            '下端の傷み',
          ],
          dangerSigns: [
            '縦や斜めに大きいひびがある',
            '壁の一部だけ妙に新しい',
            '下端だけ著しく傷んでいる',
            '北側や日陰側に強い苔や湿気跡がある',
          ],
          whyItMatters:
            '部分補修の跡は悪いことではないが、過去に問題があったサインでもある。水を受けやすい面の劣化は中にもつながる。',
          priority: 'watch',
          tags: ['outside', 'moisture'],
        },
        {
          id: 'outside-foundation',
          title: '基礎・地面・擁壁',
          shortLabel: '基礎',
          whatToCheck: [
            '基礎のひび',
            '基礎周辺の土の沈み',
            '排水が流れにくそうな場所',
            '擁壁のひびやふくらみ',
            '雨水が建物側に流れそうか',
          ],
          dangerSigns: [
            '基礎に幅のあるひびがある',
            '基礎の一部が欠けている',
            '地面が建物に向かって下っている',
            '擁壁が膨らんで見える',
            '擁壁から水がしみ出た跡が多い',
          ],
          whyItMatters:
            '素人でも「水が建物に寄る」「斜面や擁壁が不穏」は感じ取れる。構造よりも水の流れの違和感を拾う。',
          priority: 'critical',
          tags: ['structure', 'drainage', 'outside'],
        },
      ],
    },
    {
      id: 'wet-areas',
      title: '次に水回り',
      stepLabel: 'STEP 2',
      intro:
        'この案件では「使えない前提」で見て、どの程度まで重いかを切る。漏れ跡、臭い、床の弱さを中心に見る。',
      focus: '最優先: 漏水痕、臭い、床のふかつき',
      items: [
        {
          id: 'wet-kitchen',
          title: 'キッチン',
          shortLabel: 'キッチン',
          whatToCheck: [
            '蛇口まわりのサビ',
            'シンク下のにおい',
            '床のふかつき',
            '配管まわりの漏水跡',
            '扉の中のカビ',
          ],
          dangerSigns: [
            'シンク下が強く臭う',
            '底板が腐っている',
            '配管の継ぎ目に白い結晶やサビがある',
            '床がぶよぶよする',
          ],
          whyItMatters:
            '見えている設備より、配管周辺の荒れ方が改修規模を示す。床が弱いなら周辺まで傷んでいる可能性が高い。',
          priority: 'critical',
          tags: ['water', 'kitchen'],
        },
        {
          id: 'wet-bath',
          title: '洗面・浴室',
          shortLabel: '浴室',
          whatToCheck: [
            '床や壁のカビ',
            'コーキングの切れ',
            '天井のシミ',
            '換気扇の状態',
            '浴槽まわりのヒビ',
            '洗面台下の漏れ跡',
          ],
          dangerSigns: [
            '天井にシミがある',
            '床が沈む',
            '洗面下が腐っている',
            '強い下水臭がある',
            '複数箇所で水漏れ跡がある',
          ],
          whyItMatters:
            '水漏れの影響が床下や壁に回っているかの判断材料になる。臭いと天井染みは見落としにくい赤信号。',
          priority: 'critical',
          tags: ['water', 'bathroom'],
        },
        {
          id: 'wet-toilet',
          title: 'トイレ',
          shortLabel: 'トイレ',
          whatToCheck: [
            '便器まわりの床',
            'タンクや配管のサビ',
            'におい',
            '壁紙の汚れ方',
            '床の沈み',
          ],
          dangerSigns: [
            '便器の根元が黒い',
            '床が柔らかい',
            '配管からの漏れ跡がある',
            '強いアンモニア臭や下水臭がある',
          ],
          whyItMatters:
            '小さな漏れでも長く放置されると床が先に傷む。臭いが強いなら配管不良や換気不足も疑いやすい。',
          priority: 'watch',
          tags: ['water', 'toilet'],
        },
        {
          id: 'wet-utilities',
          title: '給湯器・ポンプ・浄化槽まわり',
          shortLabel: '設備',
          whatToCheck: [
            '給湯器の年式ラベル',
            '本体のサビ',
            '配管の保温材の劣化',
            'ポンプまわりの音や振動',
            '浄化槽まわりの沈みや臭気',
            'フタの状態',
          ],
          dangerSigns: [
            '機器がかなり古そう',
            'サビが強い',
            '配管がその場しのぎで継がれている',
            '浄化槽周辺が臭う',
            '地面がぬかるむ',
          ],
          whyItMatters:
            '専門判断までは無理でも、設備更新が前提かどうかは十分見える。古さと応急処置の多さは費用感に直結する。',
          askAgent: [
            '給湯器やポンプは最後に動いたのはいつですか。',
            '浄化槽の点検記録はありますか。',
          ],
          priority: 'watch',
          tags: ['utilities', 'water'],
        },
      ],
    },
    {
      id: 'interior',
      title: '次に天井・床・におい',
      stepLabel: 'STEP 3',
      intro:
        '中に入ったら、空気と足裏で違和感を拾う。見た目だけよりも、におい・沈み・建具のズレが効く。',
      focus: '最優先: カビ臭、雨染み、床の違和感',
      items: [
        {
          id: 'inside-smell',
          title: 'におい',
          shortLabel: 'におい',
          whatToCheck: [
            'カビ臭',
            '下水臭',
            'こもった湿気臭',
            '木の腐朽っぽいにおい',
            '芳香剤で隠していないか',
          ],
          dangerSigns: [
            '玄関に入った瞬間に湿気臭い',
            '部屋ごとににおいが違う',
            '水回り付近だけ強い',
            '地下室や収納内が特にきつい',
          ],
          whyItMatters:
            'においは雨漏り、結露、排水不良、換気不足の手掛かりになる。視覚より先に異常を拾える項目。',
          priority: 'critical',
          tags: ['smell', 'moisture'],
        },
        {
          id: 'inside-stains',
          title: '天井・壁のシミ',
          shortLabel: 'シミ',
          whatToCheck: [
            '天井の輪ジミ',
            '壁紙の浮き',
            'クロスの継ぎ目の開き',
            '木部の変色',
            '窓上や隅の黒ずみ',
          ],
          dangerSigns: [
            '輪ジミが複数ある',
            '壁紙が波打っている',
            '天井の中央寄りにも跡がある',
            '一部だけ塗り直したようにきれい',
          ],
          whyItMatters:
            '局所的な結露か、継続的な雨漏りかの切り分けに使える。一部だけきれいなら理由を聞くべき箇所。',
          askAgent: ['雨漏りは玄関以外にも把握していますか。'],
          priority: 'critical',
          tags: ['rain-leak', 'inside'],
        },
        {
          id: 'inside-floor',
          title: '床の傾き・たわみ',
          shortLabel: '床',
          whatToCheck: [
            '部屋の端から端までゆっくり歩く',
            '体重をかけて沈む感じがないか',
            'ボールやペットボトルを置いて転がるか',
            'スマホ水平器の数値',
          ],
          dangerSigns: [
            '一部だけふわふわする',
            '建具の前で急に傾く',
            '床鳴りが大きい',
            '部屋の真ん中や窓際が沈む',
          ],
          whyItMatters:
            '古い木造の軽い傾きは珍しくないが、体感で気持ち悪いレベルなら軽く見ないほうがよい。',
          priority: 'critical',
          tags: ['structure', 'floor'],
        },
        {
          id: 'inside-fittings',
          title: '建具の開閉',
          shortLabel: '建具',
          whatToCheck: [
            'ドアが自然に閉まるか',
            '引き戸が重くないか',
            '窓が途中で引っかからないか',
            '鍵が閉まるか',
          ],
          dangerSigns: [
            '複数箇所で同じ方向にズレている',
            '開け閉めが極端に重い',
            'すき間が不均一',
            '窓周りだけおかしい',
          ],
          whyItMatters:
            '建物の歪み、湿気、サッシまわりの傷みの手掛かりになる。床の違和感と合わせて見ると強い。',
          priority: 'watch',
          tags: ['structure', 'fittings'],
        },
      ],
    },
    {
      id: 'flow',
      title: '最後に動線',
      stepLabel: 'STEP 4',
      intro:
        '住居＋事務所＋民泊の複合用途に化けるかを見る。建物の状態が許容でも、動線が作れないなら前に進めにくい。',
      focus: '最優先: 玄関分離と客用水回りの寄せやすさ',
      items: [
        {
          id: 'flow-entry',
          title: '玄関を分けられそうか',
          shortLabel: '玄関分離',
          whatToCheck: [
            '来客導線と私生活導線を分けられるか',
            '1階だけで事務所や客室を完結できるか',
            '生活空間を見せずに回せるか',
          ],
          dangerSigns: [
            '必ず家族の生活空間を通る',
            'トイレや風呂が私用と共用になりやすい',
            '収納や洗濯動線が客の目に入る',
          ],
          whyItMatters:
            '動線分離ができないと、運用で毎回ストレスが出る。改修で解けるか以前に、素の平面で無理がないかを見る。',
          priority: 'critical',
          tags: ['flow', 'mixed-use'],
        },
        {
          id: 'flow-plumbing',
          title: '水回りの増設余地',
          shortLabel: '増設余地',
          whatToCheck: [
            '配管を通せそうな位置か',
            '既存トイレや洗面がまとまっているか',
            '客室側に水回りを寄せやすいか',
          ],
          dangerSigns: [
            '水回りがばらばら',
            '段差や構造上の制約が強そう',
            '客用トイレ増設が難しそう',
          ],
          whyItMatters:
            '客用設備を足す余地がないと用途転換が重くなる。平面で寄せにくい物件は工事費も読みづらい。',
          priority: 'watch',
          tags: ['flow', 'water'],
        },
        {
          id: 'flow-room',
          title: '客室にしやすい部屋があるか',
          shortLabel: '客室化',
          whatToCheck: [
            '独立性',
            '採光',
            '騒音',
            '収納',
            '近くにトイレや洗面があるか',
          ],
          dangerSigns: [
            '通り抜けが必要',
            '音が筒抜け',
            '窓が少ない',
            '水回りから遠い',
          ],
          whyItMatters:
            '用途転換のしやすさは、部屋単体よりも周辺機能との近さで決まる。客用に切り出せる部屋があるかを見極める。',
          priority: 'watch',
          tags: ['flow', 'guest-room'],
        },
      ],
    },
    {
      id: 'extra',
      title: '追加確認',
      stepLabel: 'BONUS',
      intro:
        '地下室、屋根裏、シロアリ系は見られるなら必ず見る。ここで重い湿気や腐朽が見えると、話が大きく変わる。',
      focus: '地下室と屋根裏は湿気、木部、光漏れを優先',
      items: [
        {
          id: 'extra-basement',
          title: '地下室',
          shortLabel: '地下室',
          whatToCheck: [
            '壁の湿り',
            'カビ臭',
            '結露跡',
            '床のシミ',
            '白い粉のようなもの',
            '換気の有無',
          ],
          dangerSigns: [
            'じめっとしている',
            '壁に水染みがある',
            '白華のような白い粉がある',
            '荷物をどかした跡にカビがある',
            '使っていないのに空気が重い',
          ],
          whyItMatters:
            '地下は用途が広いぶん湿気の問題を抱えやすい。事務所や客室転用を考えるなら、ここは厳しく見る。',
          priority: 'critical',
          tags: ['basement', 'moisture'],
        },
        {
          id: 'extra-attic',
          title: '屋根裏',
          shortLabel: '屋根裏',
          whatToCheck: [
            '木部の変色',
            '雨染み',
            '断熱材の状態',
            'カビ',
            'におい',
            '光が差し込んでいないか',
          ],
          dangerSigns: [
            '木が黒い',
            '一部だけ新しい木がある',
            '断熱材に濡れた跡がある',
            '明るく見える隙間がある',
          ],
          whyItMatters:
            '屋根裏は雨漏りの手掛かりが出やすい。室内のシミとつながる証拠が見つかると判断が早い。',
          priority: 'critical',
          tags: ['attic', 'rain-leak'],
        },
        {
          id: 'extra-termite',
          title: 'シロアリ・腐朽の簡易チェック',
          shortLabel: '腐朽',
          whatToCheck: [
            '木部表面が不自然に波打っていないか',
            '柱や敷居を叩いたときの音',
            '木に細かい穴や土の筋がないか',
            '床下点検口があればその周辺',
          ],
          dangerSigns: [
            '木を押すと柔らかい',
            '表面だけ残って中が空いてそう',
            '基礎や束石近くに土の筋がある',
            '玄関まわり、水回り、窓際に集中している',
          ],
          whyItMatters:
            '専門診断の代わりにはならないが、入口サインは拾える。水回り近くで出ていると話が重くなる。',
          priority: 'critical',
          tags: ['termite', 'wood'],
        },
      ],
    },
  ],
  questionsForAgent: [
    'このシミや補修跡はいつからですか。',
    'この部屋は最後に使われたのはいつですか。',
    '水は現状出るのか、止めているだけなのか。',
    '給湯器やポンプは最後に動いたのはいつですか。',
    '浄化槽の点検記録はありますか。',
    '雨漏りは玄関以外にも把握していますか。',
    '冬季の凍結歴はありますか。',
  ],
  screeningRules: [
    {
      id: 'go',
      label: '進めてよい',
      conditions: [
        '雨漏り跡が局所的',
        '床の傾きや沈みが軽い',
        'カビ臭や下水臭が強すぎない',
        '地下や屋根裏が致命的に湿っていない',
        '動線分離のイメージが持てる',
      ],
    },
    {
      id: 'hold',
      label: '要注意だが保留',
      conditions: [
        '水回りは重そうだが、他は思ったより悪くない',
        '一部補修跡がある',
        '多少の傾きやにおいはある',
        '改修で化けそうな感触がある',
      ],
    },
    {
      id: 'retreat',
      label: '撤退寄り',
      conditions: [
        '雨漏り跡が多い',
        '床が明らかに沈む',
        'どこもかしこも湿気臭い',
        '地下が重度に湿っている',
        '建具が広範囲で狂っている',
        '複合用途の動線がどう考えても作れない',
      ],
    },
  ],
}

export const allInspectionItems = checklistContent.sections.flatMap(
  (section) => section.items,
)
