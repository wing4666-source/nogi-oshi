// 乃木坂46 推し活アプリ マスターデータ

const COLOR_MAP = {
  'ピンク': '#ec4899',
  '青': '#2563eb',
  'ターコイズ': '#06b6d4',
  '緑': '#16a34a',
  '白': '#f3f4f6',
  '水色': '#38bdf8',
  '紫': '#7c3aed',
  '赤': '#dc2626',
  '黄': '#eab308',
  '黄緑': '#84cc16',
  'オレンジ': '#f97316'
};

// 公式・配信サービス直リンク集
const OFFICIAL_LINKS = [
  { id: 'tver', name: 'TVer', sub: '見逃し無料配信', icon: '📺', url: 'https://tver.jp/talents/t035663', cls: 'plat-tver' },
  { id: 'lemino', name: 'Lemino', sub: '延長中・逃避行', icon: '🍋', url: 'https://lemino.docomo.ne.jp/ft/0000046/', cls: 'plat-lemino' },
  { id: 'radiko', name: 'radiko', sub: 'ラジオ聴き逃し', icon: '📻', url: 'https://radiko.jp/#!/search/timeshift?key=%E4%B9%83%E6%9C%A8%E5%9D%8246', cls: 'plat-radiko' },
  { id: 'blog', name: '公式ブログ', sub: 'メンバーブログ', icon: '✍️', url: 'https://www.nogizaka46.com/s/n46/diary/MEMBER', cls: 'plat-nogidoga' },
  { id: 'instagram', name: 'Instagram', sub: '乃木坂46公式IG', icon: '📷', url: 'https://www.instagram.com/nogizaka46_official/', cls: 'plat-ytmusic' },
  { id: 'nogime', name: '乃木坂46メッセージ', sub: '乃木メ（公式）', icon: '💌', url: 'https://message.nogizaka46.com/', cls: 'badge-purple' }
];

const MEMBERS = [
  // 3期生
  { id: 'iwamoto', name: '岩本 蓮加', kana: 'いわもと れんか', gen: '3期生', birth: '2月2日', hometown: '東京都', height: '159cm', pl: ['赤', 'ピンク'], team: 'Team SMILE', note: '3期生' },
  { id: 'ito', name: '伊藤 理々杏', kana: 'いとう りりあ', gen: '3期生', birth: '10月8日', hometown: '沖縄県', height: '154cm', pl: ['紫', '赤'], team: '卒業セレモニー済', note: '3期生・43rdアンダラ卒業セレモニー' },
  // 4期生
  { id: 'endo', name: '遠藤 さくら', kana: 'えんどう さくら', gen: '4期生', birth: '10月3日', hometown: '愛知県', height: '164cm', pl: ['ピンク', '白'], team: 'Team EFFORT', note: 'non-no専属モデル' },
  { id: 'kaki', name: '賀喜 遥香', kana: 'かき はるか', gen: '4期生', birth: '8月8日', hometown: '栃木県', height: '166cm', pl: ['オレンジ', '緑'], team: 'Team SMILE', note: 'NOGIZAKA LOCKS! 毎週木曜' },
  { id: 'kanagawa', name: '金川 紗耶', kana: 'かながわ さや', gen: '4期生', birth: '10月31日', hometown: '北海道', height: '165cm', pl: ['水色', '赤'], team: 'Team EFFORT', note: 'Ray専属モデル・IMAREAL' },
  { id: 'kuromi', name: '黒見 明香', kana: 'くろみ はるか', gen: '4期生', birth: '1月19日', hometown: '東京都', height: '163cm', pl: ['紫', '緑'], team: 'Team EFFORT', note: 'MLB解説・野球番組出演' },
  { id: 'shibata', name: '柴田 柚菜', kana: 'しばた ゆな', gen: '4期生', birth: '3月3日', hometown: '千葉県', height: '160cm', pl: ['青', '黄緑'], team: 'Team EFFORT', note: '花咲かタイムズ・BAYFM' },
  { id: 'tamura', name: '田村 真佑', kana: 'たむら まゆ', gen: '4期生', birth: '1月12日', hometown: '埼玉県', height: '160cm', pl: ['紫', '水色'], team: 'Team EFFORT', note: '最年長・レコメン！卒' },
  { id: 'tsutsui', name: '筒井 あやめ', kana: 'つつい あやめ', gen: '4期生', birth: '6月8日', hometown: '愛知県', height: '160cm', pl: ['紫', '紫'], team: 'Team SMILE', note: 'bisレギュラーモデル' },
  { id: 'hayashi', name: '林 瑠奈', kana: 'はやし るな', gen: '4期生', birth: '10月2日', hometown: '神奈川県', height: '164cm', pl: ['ピンク', 'ピンク'], team: 'Team SMILE', note: 'のぎおび・ANNゲスト常連' },
  { id: 'yumiki', name: '弓木 奈於', kana: 'ゆみき なお', gen: '4期生', birth: '2月3日', hometown: '京都府', height: '165cm', pl: ['赤', '黄緑'], team: 'Team SMILE', note: '沈黙の金曜日(毎週金曜)・ラヴィット！' },
  // 5期生
  { id: 'ioki', name: '五百城 茉央', kana: 'いおき まお', gen: '5期生', birth: '7月29日', hometown: '兵庫県', height: '166cm', pl: ['ターコイズ', '青'], team: 'Team SMILE', note: 'らじらー！サンデー MC' },
  { id: 'ikeda', name: '池田 瑛紗', kana: 'いけだ てれさ', gen: '5期生', birth: '5月12日', hometown: '東京都', height: '162cm', pl: ['緑', '白'], team: 'Team SMILE', note: '藝大生・乃木坂アート部' },
  { id: 'ichinose', name: '一ノ瀬 美空', kana: 'いちのせ みく', gen: '5期生', birth: '5月24日', hometown: '福岡県', height: '156cm', pl: ['水色', '水色'], team: 'Team SMILE', note: 'THE TIME, レギュラー' },
  { id: 'inoue', name: '井上 和', kana: 'いのうえ なぎ', gen: '5期生', birth: '2月17日', hometown: '神奈川県', height: '158cm', pl: ['赤', '白'], team: 'Team EFFORT', note: '乃木坂46のANN パーソナリティ' },
  { id: 'okamoto', name: '岡本 姫奈', kana: 'おかもと ひな', gen: '5期生', birth: '12月17日', hometown: '愛知県', height: '160cm', pl: ['紫', '青'], team: 'Team SMILE', note: '1st写真集『運命のふりをして』' },
  { id: 'ogawa', name: '小川 彩', kana: 'おがわ あや', gen: '5期生', birth: '6月27日', hometown: '千葉県', height: '154cm', pl: ['白', '白'], team: 'Team EFFORT', note: 'ドラマ出演・乃木坂46のANNゲスト' },
  { id: 'okuda', name: '奥田 いろは', kana: 'おくだ いろは', gen: '5期生', birth: '8月20日', hometown: '千葉県', height: '157cm', pl: ['黄緑', 'ピンク'], team: '休演中', note: '活動自粛中（1〜2月イベント休演）' },
  { id: 'kawasaki', name: '川﨑 桜', kana: 'かわさき さくら', gen: '5期生', birth: '4月17日', hometown: '神奈川県', height: '155cm', pl: ['ピンク', '緑'], team: 'Team EFFORT', note: 'らじらー！サンデー MC' },
  { id: 'sugawara', name: '菅原 咲月', kana: 'すがわら さつき', gen: '5期生', birth: '10月31日', hometown: '千葉県', height: '158.5cm', pl: ['ピンク', '水色'], team: 'Team EFFORT', note: 'キャプテン・千葉フリーマガジン『チーマガ』' },
  { id: 'tomisato', name: '冨里 奈央', kana: 'とみさと なお', gen: '5期生', birth: '9月18日', hometown: '千葉県', height: '164cm', pl: ['ターコイズ', 'ターコイズ'], team: 'Team EFFORT', note: '乃木坂スター誕生・グラビア' },
  { id: 'nakanishi', name: '中西 アルノ', kana: 'なかにし あるの', gen: '5期生', birth: '3月17日', hometown: '千葉県', height: '157cm', pl: ['水色', 'ターコイズ'], team: 'Team SMILE', note: '1/16 乃木坂スター誕生！SIX LIVEゲスト' },
  // 6期生
  { id: 'atago', name: '愛宕 心響', kana: 'あたご ここね', gen: '6期生', birth: '9月17日', hometown: '兵庫県', height: '160cm', pl: ['ピンク', '青'], team: 'Team SMILE', note: '乃木坂スター誕生！SIX' },
  { id: 'okoshi', name: '大越 ひなの', kana: 'おおこし ひなの', gen: '6期生', birth: '12月1日', hometown: '静岡県', height: '164cm', pl: ['白', '黄'], team: 'Team EFFORT', note: '6期生・選抜経験あり' },
  { id: 'ozu', name: '小津 玲奈', kana: 'おづ れいな', gen: '6期生', birth: '4月17日', hometown: '東京都', height: '155cm', pl: ['紫', 'ターコイズ'], team: 'Team SMILE', note: '乃木坂スター誕生！SIX' },
  { id: 'kaibe', name: '海邉 朱莉', kana: 'かいべ あかり', gen: '6期生', birth: '2月14日', hometown: '兵庫県', height: '166cm', pl: ['青', '赤'], team: 'Team SMILE', note: '乃木坂スター誕生！SIX' },
  { id: 'kawabata', name: '川端 晃菜', kana: 'かわばた ひな', gen: '6期生', birth: '1月14日', hometown: '東京都', height: '156cm', pl: ['緑', '水色'], team: 'Team EFFORT', note: '最年少（15歳）・6期生' },
  { id: 'suzuki', name: '鈴木 佑捺', kana: 'すずき ゆうな', gen: '6期生', birth: '5月18日', hometown: '山梨県', height: '157cm', pl: ['白', '水色'], team: 'Team SMILE', note: '43rd 6期生曲『一度好きになった人』センター' },
  { id: 'setoguchi', name: '瀬戸口 心月', kana: 'せとぐち みつき', gen: '6期生', birth: '7月16日', hometown: '鹿児島県', height: '153cm', pl: ['青', '黄'], team: 'Team EFFORT', note: '6期生・センター経験あり' },
  { id: 'nagashima', name: '長嶋 凛桜', kana: 'ながしま りお', gen: '6期生', birth: '5月25日', hometown: '北海道', height: '157cm', pl: ['ピンク', 'オレンジ'], team: 'Team EFFORT', note: '乃木坂スター誕生！SIX' },
  { id: 'masuda', name: '増田 三莉音', kana: 'ますだ みりね', gen: '6期生', birth: '11月1日', hometown: '大阪府', height: '156cm', pl: ['青', '青'], team: 'Team SMILE', note: '乃木坂スター誕生！SIX' },
  { id: 'morihira', name: '森平 麗心', kana: 'もりひら うるみ', gen: '6期生', birth: '10月5日', hometown: '東京都', height: '156cm', pl: ['黄', '黄'], team: 'Team EFFORT', note: '6期生・選抜経験あり' },
  { id: 'yada', name: '矢田 萌華', kana: 'やだ もえか', gen: '6期生', birth: '1月27日', hometown: '秋田県', height: '161cm', pl: ['白', '紫'], team: 'Team SMILE', note: '6期生・センター経験あり' }
];

const DEFAULT_SCHEDULES = [
  {
    id: 'sc-1',
    date: '2026-12-26',
    time: '終日',
    category: 'イベント',
    title: '乃木坂46 Mobile「推しコレ 2026 〜RE:COLLECTION〜」第1弾スタート',
    members: ['all'],
    channel: '乃木坂46 Mobile',
    url: 'https://www.nogizaka46.com/s/n46/news/detail/102544'
  },
  {
    id: 'sc-2',
    date: '2026-12-26',
    time: '20:43',
    category: 'TV・バラエティ',
    title: 'NHK総合『紅白なび』乃木坂46 出演予定',
    members: ['all'],
    channel: 'NHK総合',
    url: 'https://www.nogizaka46.com/schedule/'
  },
  {
    id: 'sc-3',
    date: '2026-12-27',
    time: '12:00',
    category: 'ライブ',
    title: '【重要】15th YEAR BIRTHDAY LIVE 有明アリーナ公演 チケット先行受付開始！',
    members: ['all'],
    channel: '乃木坂46 Mobile先行',
    url: 'https://www.nogizaka46.com/s/n46/news/detail/102519'
  },
  {
    id: 'sc-4',
    date: '2026-12-27',
    time: '18:00',
    category: 'ラジオ',
    title: '文化放送『乃木坂46の「の」』6期生月替わりMC回',
    members: ['suzuki', 'setoguchi', 'yada', 'nagashima'],
    channel: '文化放送 / radiko',
    url: 'https://www.joqr.co.jp/qr/program/nogi/'
  },
  {
    id: 'sc-5',
    date: '2026-12-27',
    time: '20:05',
    category: 'ラジオ',
    title: 'NHKラジオ第1『らじらー！サンデー』生放送',
    members: ['ioki', 'kawasaki'],
    channel: 'NHK R1 / らじる★らじる',
    url: 'https://www.nhk.jp/p/radirer/rs/88W859PYQ9/'
  },
  {
    id: 'sc-6',
    date: '2026-12-27',
    time: '24:15',
    category: 'TV・バラエティ',
    title: 'テレビ東京『乃木坂工事中』年末スペシャル放送＆乃木坂配信中アップ',
    members: ['all'],
    channel: 'テレビ東京 / YouTube乃木坂配信中',
    url: 'https://www.youtube.com/playlist?list=PL-tVKL3zVywYxyhm2uXmweN2ykt1HjwCQ'
  },
  {
    id: 'sc-7',
    date: '2026-12-28',
    time: '25:29',
    category: 'TV・バラエティ',
    title: '日本テレビ『乃木坂スター誕生！SIX』6期生歌＆バラエティ',
    members: ['atago', 'okoshi', 'ozu', 'kaibe', 'kawabata', 'suzuki', 'setoguchi', 'nagashima', 'masuda', 'morihira', 'yada'],
    channel: '日本テレビ / Hulu',
    url: 'https://nogistarlive.jp/'
  },
  {
    id: 'sc-8',
    date: '2026-12-30',
    time: '25:00',
    category: 'ラジオ',
    title: 'ニッポン放送『乃木坂46のオールナイトニッポン』年末放送',
    members: ['inoue', 'ogawa', 'sugawara'],
    channel: 'ニッポン放送 / radiko / YT Music',
    url: 'https://music.youtube.com/playlist?list=PLNZ90PlH5ph0'
  },
  {
    id: 'sc-9',
    date: '2026-12-31',
    time: '19:20',
    category: 'TV・バラエティ',
    title: '『NHK紅白歌合戦 2026』乃木坂46 出場',
    members: ['all'],
    channel: 'NHK総合',
    url: 'https://www.nogizaka46.com/'
  },
  {
    id: 'sc-10',
    date: '2026-12-31',
    time: '23:45',
    category: 'TV・バラエティ',
    title: 'TBS『CDTVライブ！ライブ！年越しカウントダウンFes. 2026→2027』',
    members: ['all'],
    channel: 'TBSテレビ',
    url: 'https://www.tbs.co.jp/cdtv_livelive/'
  },
  {
    id: 'sc-11',
    date: '2027-01-01',
    time: '23:05',
    category: 'ラジオ',
    title: 'TOKYO FM『SCHOOL OF LOCK! 乃木坂LOCKS!』',
    members: ['kaki'],
    channel: 'TOKYO FM / radiko / YT Music',
    url: 'https://www.tfm.co.jp/lock/nogizaka/'
  },
  {
    id: 'sc-12',
    date: '2027-01-02',
    time: '21:00',
    category: 'ラジオ',
    title: 'FM FUJI『沈黙の金曜日』',
    members: ['yumiki'],
    channel: 'FM FUJI / radiko',
    url: 'https://www.fmfuji.jp/'
  },
  {
    id: 'sc-13',
    date: '2027-01-09',
    time: '10:00',
    category: 'イベント',
    title: '43rdシングル『君ロス』発売記念 ミート＆グリート（forTUNE music）',
    members: ['endo', 'kaki', 'inoue', 'ikeda', 'ichinose', 'kawasaki', 'ioki', 'sugawara', 'suzuki', 'setoguchi', 'yada'],
    channel: 'forTUNE music',
    url: 'https://www.nogizaka46.com/s/n46/news/detail/102540'
  },
  {
    id: 'sc-14',
    date: '2027-01-16',
    time: '18:00',
    category: 'ライブ',
    title: '『乃木坂スター誕生！SIX LIVE』DAY1（先輩ゲスト：中西アルノ）',
    members: ['nakanishi', 'atago', 'okoshi', 'ozu', 'kaibe', 'kawabata', 'suzuki', 'setoguchi', 'nagashima', 'masuda', 'morihira', 'yada'],
    channel: '有明アリーナ',
    url: 'https://www.nogizaka46.com/s/n46/news/detail/102541'
  },
  {
    id: 'sc-15',
    date: '2027-01-17',
    time: '12:00',
    category: 'ライブ',
    title: '『乃木坂スター誕生！SIX LIVE』DAY2',
    members: ['atago', 'okoshi', 'ozu', 'kaibe', 'kawabata', 'suzuki', 'setoguchi', 'nagashima', 'masuda', 'morihira', 'yada'],
    channel: '有明アリーナ',
    url: 'https://nogistarlive.jp/'
  },
  {
    id: 'sc-16',
    date: '2027-01-22',
    time: '発売',
    category: '書籍・雑誌',
    title: '『乃木坂46 Special 2027』発売（3〜6期生32名ソロインタビュー）',
    members: ['all'],
    channel: '全国書店・EC',
    url: 'https://www.nogizaka46.com/s/n46/news/list'
  },
  {
    id: 'sc-17',
    date: '2027-02-17',
    time: '18:00',
    category: 'ライブ',
    title: '15th YEAR BIRTHDAY LIVE at 有明アリーナ DAY1（Team SMILE）',
    members: ['kaki', 'atago', 'ioki', 'ikeda', 'ichinose', 'iwamoto', 'okamoto', 'ozu', 'kaibe', 'suzuki', 'tsutsui', 'nakanishi', 'hayashi', 'masuda', 'yada', 'yumiki'],
    channel: '有明アリーナ',
    url: 'https://www.nogizaka46.com/s/n46/news/detail/102519'
  },
  {
    id: 'sc-18',
    date: '2027-02-18',
    time: '18:00',
    category: 'ライブ',
    title: '15th YEAR BIRTHDAY LIVE at 有明アリーナ DAY2（Team EFFORT）',
    members: ['endo', 'inoue', 'okoshi', 'ogawa', 'kanagawa', 'kawasaki', 'kawabata', 'kuromi', 'shibata', 'sugawara', 'setoguchi', 'tamura', 'tomisato', 'nagashima', 'morihira'],
    channel: '有明アリーナ',
    url: 'https://www.nogizaka46.com/s/n46/news/detail/102519'
  }
];

const DEFAULT_TICKETS = [
  {
    id: 'tk-15th-ariake',
    title: '15th YEAR BIRTHDAY LIVE at ARIAKE ARENA',
    round: '乃木坂46 Mobile 先行受付',
    stateType: 'urgent',
    badgeText: '12/27 12:00 開始',
    targetIso: '2026-12-27T12:00:00+09:00',
    countdownLabel: '受付開始まで',
    period: '2026年12月27日(日) 12:00〜 開始予定',
    dates: '2027年2月17日(水)〜22日(月) 全8公演（6日間）',
    venue: '有明アリーナ（東京都）',
    price: '公式サイトにて案内',
    url: 'https://www.nogizaka46.com/s/n46/news/detail/102519',
    note: 'Team EFFORT（4公演）とTeam SMILE（4公演）の2チーム制！推しメンの出演日を確認して応募しよう。',
    extraHtml: '<strong>【Team EFFORT】</strong>2/18(木)・2/20(土)夜・2/21(日)昼・2/22(月)<br>遠藤さくら、井上和、大越ひなの、小川彩、金川紗耶、川﨑桜、川端晃菜、黒見明香、柴田柚菜、菅原咲月、瀬戸口心月、田村真佑、冨里奈央、長嶋凛桜、森平麗心<br><br><strong>【Team SMILE】</strong>2/17(水)・2/19(金)・2/20(土)昼・2/21(日)夜<br>賀喜遥香、愛宕心響、五百城茉央、池田瑛紗、一ノ瀬美空、岩本蓮加、岡本姫奈、小津玲奈、海邉朱莉、鈴木佑捺、筒井あやめ、中西アルノ、林瑠奈、増田三莉音、矢田萌華、弓木奈於'
  },
  {
    id: 'tk-central-2027',
    title: 'CENTRAL MUSIC & ENTERTAINMENT FESTIVAL 2027',
    round: '乃木坂46 Mobile 会員限定 先行（イープラス抽選）',
    stateType: 'open',
    badgeText: '受付中（〜1/11）',
    targetIso: '2027-01-11T23:59:00+09:00',
    countdownLabel: '応募締切まで',
    period: '2026年12月15日(火) 10:00 〜 2027年1月11日(月・祝) 23:59',
    dates: '2027年4月3日(土) ※乃木坂46出演日（18名前後予定）',
    venue: 'Kアリーナ横浜／ぴあアリーナMMほか横浜みなとみらい5会場',
    price: 'お一人様6枚まで（イープラス抽選）',
    url: 'https://sp.nogizaka46.com/p/tickets/1261517954932015104',
    note: 'Curated by THE FIRST TAKE。モバイル会員登録後、即日申込み可能。25歳以下の方は公演当日に年齢確認身分証が必要。'
  },
  {
    id: 'tk-statan-six',
    title: '乃木坂スター誕生！SIX LIVE',
    round: '一般・追加／配信・リセール確認',
    stateType: 'info',
    badgeText: '開催間近（1/16・17）',
    targetIso: '2027-01-16T18:00:00+09:00',
    countdownLabel: '公演初日まで',
    period: '開催直前（楽天チケット／公式リセール情報をチェック）',
    dates: '2027年1月16日(土) 18:00 / 1月17日(日) 12:00・夜',
    venue: '有明アリーナ（東京都）',
    price: '指定席 9,900円（税込）',
    url: 'https://nogistarlive.jp/',
    note: '出演：乃木坂46 6期生 / オズワルド。1/16(土)公演は休演の奥田いろはに代わり、中西アルノが先輩ゲスト出演！'
  },
  {
    id: 'tk-15th-dome',
    title: '15th YEAR BIRTHDAY LIVE at TOKYO DOME',
    round: 'チケット先行 準備中（全員出演）',
    stateType: 'upcoming',
    badgeText: '開催決定（5月）',
    targetIso: '2027-05-01T17:00:00+09:00',
    countdownLabel: '東京ドーム初日まで',
    period: '先行受付日程は後日発表（特設サイトを随時チェック）',
    dates: '2027年5月1日(土)・5月2日(日) 全2公演',
    venue: '東京ドーム（東京都）',
    price: '後日発表',
    url: 'https://www.nogizaka46.com/s/n46/page/15th_anniversary',
    note: 'デビュー15周年のフィナーレはメンバー全員で東京ドーム2Days！Googleカレンダーに登録しておこう。'
  },
  {
    id: 'tk-43rd-meguri',
    title: '43rdシングル『君ロス』発売記念 ミート＆グリート',
    round: 'forTUNE music 受付・参加日程',
    stateType: 'info',
    badgeText: '1〜2月開催',
    targetIso: '2027-01-09T10:00:00+09:00',
    countdownLabel: '次回開催まで',
    period: '開催日程：2027/1/9(土)・1/31(日)・2/28(日)',
    dates: '2027年1月9日(土) / 1月31日(日) / 2月28日(日)',
    venue: 'オンライン / リアル会場（forTUNE music）',
    price: 'CD購入特典応募',
    url: 'https://www.nogizaka46.com/s/n46/news/detail/102540',
    note: '奥田いろはは活動自粛に伴い欠席。自分の当選部・枚数・会話レポは「推し活」タブのミーグリ管理で記録できます！'
  }
];

const VARIETY_SHOWS = [
  { id: 'all', name: '全バラエティ', keyword: '乃木坂46 バラエティ' },
  { id: 'kojichu', name: '乃木坂工事中', keyword: '乃木坂工事中' },
  { id: 'statan', name: '乃木坂スター誕生！', keyword: '乃木坂スター誕生 SIX' },
  { id: 'nogidoko', name: '乃木坂って、どこ？', keyword: '乃木坂って、どこ？' },
  { id: 'dokoe', name: '乃木坂どこへ', keyword: '乃木坂どこへ' },
  { id: 'skits', name: 'ノギザカスキッツ', keyword: 'ノギザカスキッツ' },
  { id: 'nogibingo', name: 'NOGIBINGO!', keyword: 'NOGIBINGO 乃木坂46' },
  { id: 'haishinchu', name: '乃木坂配信中', keyword: '乃木坂配信中' },
  { id: 'asobudake', name: '乃木坂あそぶだけ', keyword: '乃木坂あそぶだけ' }
];

// 厳選メディアデータ（ラジオはYouTube Music再生を優先）
const DEFAULT_MEDIA = [
  // ===== 楽曲・MV =====
  {
    id: 'm-kimiloss-mv',
    title: '乃木坂46『君ロス』MUSIC VIDEO（43rdシングル表題曲）',
    platform: 'youtube',
    category: 'music',
    youtubeId: 'OzhgQxSoljI',
    url: 'https://www.youtube.com/watch?v=OzhgQxSoljI',
    duration: '5:31',
    date: '2026.11',
    members: ['all'],
    desc: '43rdシングル表題曲『君ロス』公式Music Video。乃木坂46 OFFICIAL YouTube CHANNEL。'
  },
  {
    id: 'm-ichido-mv',
    title: '乃木坂46『一度好きになった人』MUSIC VIDEO（6期生曲・C:鈴木佑捺）',
    platform: 'youtube',
    category: 'music',
    youtubeId: 'CVhUm-YzXV4',
    url: 'https://www.youtube.com/watch?v=CVhUm-YzXV4',
    duration: '4:42',
    date: '2026.12',
    members: ['suzuki', 'atago', 'okoshi', 'ozu', 'kaibe', 'kawabata', 'setoguchi', 'nagashima', 'masuda', 'morihira', 'yada'],
    desc: '鈴木佑捺が初センターを務める43rdシングル収録6期生曲。富士山のふもとで撮影されたMV。'
  },
  {
    id: 'm-henshu-mv',
    title: '乃木坂46『編集』MUSIC VIDEO（43rdシングル収録曲）',
    platform: 'youtube',
    category: 'music',
    youtubeId: 'c-U85Aa-F_c',
    url: 'https://www.youtube.com/watch?v=c-U85Aa-F_c',
    duration: '4:28',
    date: '2026.12',
    members: ['all'],
    desc: '木更津かんらんしゃパークKISARAPIAロケ。伊藤衆人監督による43rdシングル収録曲MV。'
  },
  {
    id: 'm-inochi-mv',
    title: '乃木坂46『命の色』MUSIC VIDEO',
    platform: 'youtube',
    category: 'music',
    youtubeId: 'xpruiYFMF_g',
    url: 'https://www.youtube.com/watch?v=xpruiYFMF_g',
    duration: '4:57',
    date: '2026.07',
    members: ['all'],
    desc: '乃木坂46の最新人気楽曲『命の色』公式MV。'
  },
  {
    id: 'm-ytm-43rd',
    title: '【YouTube Music】43rdシングル『君ロス』公式プレイリスト',
    platform: 'ytmusic',
    category: 'music',
    url: 'https://music.youtube.com/playlist?list=PLaF0BakhFLto',
    duration: 'Playlist',
    date: '2026.12',
    members: ['all'],
    desc: '『君ロス』『編集』『一度好きになった人』をYouTube Musicで連続再生＆バックグラウンド聴取。'
  },
  {
    id: 'm-ytm-best',
    title: '【YouTube Music】乃木坂46 最新シングル＆人気曲コレクション',
    platform: 'ytmusic',
    category: 'music',
    url: 'https://music.youtube.com/playlist?list=PLUTFNy0_FanmaAdOAf_qQBIpEKg32cdmJ',
    duration: 'Album Mix',
    date: '2026',
    members: ['all'],
    desc: '『君ロス』『命の色』『是非に及ばず』『桜橋を教えてくれた』など2026年楽曲まとめ。'
  },

  // ===== ラジオ（YouTube Music「46 ラジオ fanclubs」＆ 乃木ののは「乃木坂 ラジオ」優先！）=====
  {
    id: 'm-rad-46fanclubs-ch',
    title: '【YT Music】46 ラジオ fanclubs（乃木坂ラジオまとめチャンネル）',
    platform: 'ytmusic',
    category: 'radio',
    url: 'https://music.youtube.com/channel/UC1JgZ5wSYnGbPQByacYuW4g',
    duration: 'Channel',
    date: '随時更新',
    members: ['all'],
    desc: 'ANN・乃木談・レコメン！など乃木坂46ラジオ最新回が揃う YouTube Music チャンネル。'
  },
  {
    id: 'm-rad-nogizakaradio-ch',
    title: '【YT Music】乃木坂 ラジオ（『乃木坂46の「の」』おすすめチャンネル）',
    platform: 'ytmusic',
    category: 'radio',
    url: 'https://music.youtube.com/channel/UCXhUP__XfYcEVliGNOlPmqg',
    duration: 'Channel',
    date: '毎週日曜更新',
    members: ['all'],
    desc: '『乃木坂46の「の」（乃木のの）』の最新回・過去回が聴ける YouTube Music おすすめチャンネル（@nogi_joqr24hfan）。'
  },
  {
    id: 'm-rad-mizukiten-bili-ch',
    title: '【Bilibili】みずき天（乃木坂ラジオおすすめチャンネル）',
    platform: 'bilibili',
    category: 'radio',
    url: 'https://b23.tv/rNxwbzZ',
    duration: 'Channel',
    date: '随時更新',
    members: ['all'],
    desc: 'Bilibiliで乃木坂46のラジオを聴くならおすすめ！タップでBilibiliアプリ内の「みずき天」チャンネルへ直接ジャンプできます。'
  },
  {
    id: 'm-rad-ann-ytm-pl',
    title: '【46ラジオfanclubs】『乃木坂46のANN』2026.12.24 井上和×岩本蓮加×伊藤理々杏',
    platform: 'ytmusic',
    category: 'radio',
    youtubeId: '83j913Oymn4',
    url: 'https://music.youtube.com/watch?v=83j913Oymn4&list=PLNZ90PlH5ph0',
    duration: '1:30:06',
    date: '2026.12.24',
    members: ['inoue', 'iwamoto', 'ito'],
    desc: '46 ラジオ fanclubs の『乃木坂46のオールナイトニッポン 2026』ポッドキャスト最新回。YT Musicで連続再生OK。'
  },
  {
    id: 'm-rad-noginono-1220',
    title: '【乃木坂ラジオ】『乃木坂46の「の」』2026年12月20日 大越ひなの×遠藤さくら×金川紗耶',
    platform: 'ytmusic',
    category: 'radio',
    youtubeId: 'YNcsqoWg2kg',
    url: 'https://music.youtube.com/watch?v=YNcsqoWg2kg&list=PLbRcj6zsCeVL-01O2AGFOv02mQGEbAUSL',
    duration: '21:21',
    date: '2026.12.20',
    members: ['okoshi', 'endo', 'kanagawa'],
    desc: '「乃木坂 ラジオ」チャンネルの『乃木坂46の「の」』最新回。YouTube Musicアプリでそのままバックグラウンド再生。'
  },
  {
    id: 'm-rad-nogidan-1225',
    title: '【46ラジオfanclubs】『乃木坂に相談だ！』2026.12.25（田村真佑・一ノ瀬美空）',
    platform: 'ytmusic',
    category: 'radio',
    youtubeId: 'myXu7ucyBhI',
    url: 'https://music.youtube.com/watch?v=myXu7ucyBhI&list=PLL6in3o9R2os',
    duration: '32:37',
    date: '2026.12.25',
    members: ['tamura', 'ichinose'],
    desc: '46 ラジオ fanclubs の『乃木坂に相談だ！ 2026』ポッドキャスト最新回。'
  },
  {
    id: 'm-rad-recomen-1221',
    title: '【46ラジオfanclubs】『長嶋凛桜・矢田萌華のレコメン！』2026.12.21',
    platform: 'ytmusic',
    category: 'radio',
    youtubeId: 'WV85AzUWJBw',
    url: 'https://music.youtube.com/watch?v=WV85AzUWJBw&list=PLA0a2Rpe99y4',
    duration: '1:27:05',
    date: '2026.12.21',
    members: ['nagashima', 'yada'],
    desc: '46 ラジオ fanclubs の6期生レコメン！2026ポッドキャスト。YouTube Musicですぐ聴けます。'
  },
  {
    id: 'm-rad-ann-1210',
    title: '【46ラジオfanclubs】『乃木坂46のANN』2026.12.10 井上和 × LiSA',
    platform: 'ytmusic',
    category: 'radio',
    youtubeId: 'E3MBUVJd_N0',
    url: 'https://music.youtube.com/watch?v=E3MBUVJd_N0&list=PLNZ90PlH5ph0',
    duration: '1:22:11',
    date: '2026.12.10',
    members: ['inoue'],
    desc: '46 ラジオ fanclubs より井上和×ゲストLiSAさんのANN放送回をYouTube Musicで再生。'
  },
  {
    id: 'm-rad-locks-1224',
    title: '【YT Music】『乃木坂LOCKS!』2026年12月24日 クリスマスイブ回（賀喜遥香）',
    platform: 'ytmusic',
    category: 'radio',
    youtubeId: '8EVY5QwV0LY',
    url: 'https://music.youtube.com/watch?v=8EVY5QwV0LY',
    duration: '15:10',
    date: '2026.12.24',
    members: ['kaki'],
    desc: '4組の副担任・賀喜遥香先生によるクリスマスイブの授業！YouTube Musicで再生可能。'
  },
  {
    id: 'm-rad-radirer-ytm',
    title: '【YT Music】『らじらー！サンデー』五百城茉央・川﨑桜 放送回検索',
    platform: 'ytmusic',
    category: 'radio',
    url: 'https://music.youtube.com/search?q=%E3%82%89%E3%81%98%E3%82%89%E3%83%BC+%E3%82%B5%E3%83%B3%E3%83%87%E3%83%BC+%E4%B9%83%E6%9C%A8%E5%9D%8246',
    duration: 'YT Music検索',
    date: '毎週日曜',
    members: ['ioki', 'kawasaki', 'nakanishi'],
    desc: 'NHKラジオ第1『らじらー！サンデー』の音源をYouTube Musicで探して再生。'
  },

  // ===== ライブ映像 =====
  {
    id: 'm-live-nogidoga-bdl',
    title: '【公式・のぎ動画】歴代 BIRTHDAY LIVE ＆ 全国ツアー映像アーカイブ',
    platform: 'nogidoga',
    category: 'live',
    url: 'https://nogidoga.com/search-result?q=BIRTHDAY&genreId=live',
    duration: '1,200本+',
    date: '公式見放題',
    members: ['all'],
    desc: '乃木坂46公式定額動画サービス「のぎ動画」。歴代バスラ・全国ツアー・アンダラ・卒コンを公式視聴。'
  },
  {
    id: 'm-live-jingu2026-yt',
    title: '『君ロス』特典映像「Live at 明治神宮野球場2026」ダイジェスト',
    platform: 'youtube',
    category: 'live',
    youtubeId: 'RjKcMVGvorU',
    url: 'https://www.youtube.com/watch?v=RjKcMVGvorU',
    duration: 'Digest',
    date: '2026.11',
    members: ['all'],
    desc: '43rdシングル初回盤特典「真夏の全国ツアー2026 明治神宮野球場」公式ライブダイジェスト。'
  },
  {
    id: 'm-live-jingu2026-d1',
    title: '真夏の全国ツアー2026 DAY1 明治神宮野球場（2026.08.20 フル）',
    platform: 'bilibili',
    category: 'live',
    url: 'https://www.bilibili.com/video/BV1ro8A6dEtU/',
    duration: 'FULL LIVE',
    date: '2026.08.20',
    members: ['all', 'kaki', 'setoguchi', 'ichinose'],
    desc: '影ナレ：賀喜遥香・瀬戸口心月。明治神宮野球場DAY1ライブ映像。'
  },
  {
    id: 'm-live-jingu2026-d2',
    title: '真夏の全国ツアー2026 DAY2 明治神宮野球場（2026.08.21 フル）',
    platform: 'bilibili',
    category: 'live',
    url: 'https://www.bilibili.com/video/BV1ST8r6CEVP/',
    duration: 'FULL LIVE',
    date: '2026.08.21',
    members: ['all', 'inoue', 'sugawara', 'ichinose'],
    desc: '影ナレ：井上和・菅原咲月。夏の明治神宮野球場DAY2ライブ映像。'
  },
  {
    id: 'm-live-14th-bdl',
    title: '14th YEAR BIRTHDAY LIVE DAY1 東京ドーム（2026.05.19）',
    platform: 'bilibili',
    category: 'live',
    url: 'https://www.bilibili.com/video/BV1agLC6JE77/',
    duration: 'FULL LIVE',
    date: '2026.05.19',
    members: ['all', 'endo', 'kaki', 'inoue', 'nakanishi'],
    desc: '15thバスラの予習にも！東京ドーム開催14th YEAR BIRTHDAY LIVE DAY1。'
  },
  {
    id: 'm-live-vk-archive',
    title: '【VK Video】乃木坂46 ライブ・PV・音楽特番 アーカイブ',
    platform: 'vk',
    category: 'live',
    url: 'https://vk.com/videos-169725077',
    duration: 'アーカイブ',
    date: '2026',
    members: ['all'],
    desc: 'VKアプリ／ブラウザから視聴可能。歴代ライブ・アンダラ・バスラ映像まとめ。'
  },

  // ===== バラエティ番組（月日表記）=====
  {
    id: 'm-var-kojichu-1220',
    title: '【公式】『乃木坂工事中』2026年12月20日「恒例！爆笑B級ニュース大賞2026」',
    platform: 'youtube',
    category: 'variety',
    show: 'kojichu',
    youtubeId: 'oEIIzr6ZKxY',
    url: 'https://www.youtube.com/watch?v=oEIIzr6ZKxY',
    duration: '25:10',
    date: '2026.12.20',
    members: ['all'],
    desc: '乃木坂配信中・最新回！2026年にメンバーのプライベートで起きた爆笑B級ニュースを一挙公開。'
  },
  {
    id: 'm-var-kojichu-0412',
    title: '【公式】『乃木坂工事中』2026年4月12日「乃木坂46アート部」（池田瑛紗ほか）',
    platform: 'youtube',
    category: 'variety',
    show: 'kojichu',
    youtubeId: 'NzkWOUugFVM',
    url: 'https://www.youtube.com/watch?v=NzkWOUugFVM',
    duration: '25:05',
    date: '2026.04.12',
    members: ['ikeda', 'all'],
    desc: '美大生・池田瑛紗がメンバーのアートセンスを徹底調査！'
  },
  {
    id: 'm-var-asobudake-2026',
    title: '【公式・のぎ動画】『乃木坂あそぶだけ』2026シリーズ ＆ アーカイブ',
    platform: 'nogidoga',
    category: 'variety',
    show: 'asobudake',
    url: 'https://nogidoga.com/categories/983718546263506946?seriesId=1130742267263320066',
    duration: '公式オリジナル',
    date: '2026配信中',
    members: ['all', 'ogawa', 'hayashi'],
    desc: 'のぎ動画看板バラエティ！メンバーがやりたい遊びを全力で楽しむオリジナル番組。'
  },
  {
    id: 'm-var-encho-1018',
    title: '『乃木坂工事延長中』2026年10月18日 ＆ 乃木坂配信中アフタートーク',
    platform: 'bilibili',
    category: 'variety',
    show: 'haishinchu',
    url: 'https://www.bilibili.com/video/BV1QFnV6GEw8/',
    duration: '配信特番',
    date: '2026.10.18',
    members: ['all', 'ogawa', 'okuda'],
    desc: '本編未公開トークや真夏の全国ツアー2026裏側振り返り。Lemino公式特設ページでも配信中。'
  },
  {
    id: 'm-var-statan-bili-ch',
    title: '【Bilibili】乃木坂スター誕生！シリーズ（佑捺酱卡哇伊 チャンネル）',
    platform: 'bilibili',
    category: 'variety',
    show: 'statan',
    url: 'https://b23.tv/x0JIjby',
    duration: 'Channel',
    date: 'SIX / 超・ / 新・ / 1st&2nd',
    members: ['all', 'atago', 'okoshi', 'ozu', 'kaibe', 'kawabata', 'suzuki', 'setoguchi', 'nagashima', 'masuda', 'morihira', 'yada'],
    desc: '乃木坂スター誕生！シリーズ（1st&2nd・新・超・SIX）をBilibiliの「佑捺酱卡哇伊」チャンネルで直接チェック。'
  },
  {
    id: 'm-var-statan-six-vk',
    title: '【VK Video】『乃木坂スター誕生！SIX』6期生 最新回〜過去回検索',
    platform: 'vk',
    category: 'variety',
    show: 'statan',
    url: 'https://vkvideo.ru/?q=%E4%B9%83%E6%9C%A8%E5%9D%82%E3%82%B9%E3%82%BF%E3%83%BC%E8%AA%95%E7%94%9F+SIX',
    duration: '放送日検索',
    date: '2026',
    members: ['atago', 'okoshi', 'ozu', 'kaibe', 'kawabata', 'suzuki', 'setoguchi', 'nagashima', 'masuda', 'morihira', 'yada'],
    desc: '6期生×オズワルドの『乃木坂スター誕生！SIX』本編・歌唱コーナーを検索。'
  },
  {
    id: 'm-var-nogidoko-bili',
    title: '【Bilibili】『乃木坂って、どこ？』アーカイブ検索',
    platform: 'bilibili',
    category: 'variety',
    show: 'nogidoko',
    url: 'https://search.bilibili.com/all?keyword=%E4%B9%83%E6%9C%A8%E5%9D%82%E3%81%A3%E3%81%A6%E3%80%81%E3%81%A9%E3%81%93',
    duration: '2011-2015',
    date: '2011-2015',
    members: ['all'],
    desc: 'バナナマンとの原点「乃木どこ」名企画・ヒット祈願・頭NO王決定戦など。'
  }
];

// ミーグリ管理 初期サンプル（編集・追加・削除可能）
const DEFAULT_MEGURI = [
  {
    id: 'mg-sample-1',
    isSample: true,
    eventName: '43rd『君ロス』オンラインミーグリ',
    date: '2027-01-09',
    memberId: 'inoue',
    slot: '第2部',
    count: 3,
    status: '当選🎉',
    memo: '紅白・ANNの感想と15thバスラ楽しみって伝える！'
  },
  {
    id: 'mg-sample-2',
    isSample: true,
    eventName: '43rd『君ロス』オンラインミーグリ',
    date: '2027-01-31',
    memberId: 'suzuki',
    slot: '第3部',
    count: 2,
    status: '応募済',
    memo: '6期生曲『一度好きになった人』センターおめでとう！'
  }
];

// 生写真・グッズチェックリスト 初期サンプル
const DEFAULT_GOODS = [
  { id: 'gd-1', isSample: true, category: 'ペンライト', memberId: 'inoue', name: '推しメンマフラータオル＆サイリウム（赤×白）', owned: true },
  { id: 'gd-2', isSample: true, category: '生写真', memberId: 'endo', name: '43rd『君ロス』封入生写真 コンプ', owned: false },
  { id: 'gd-3', isSample: true, category: '生写真', memberId: 'suzuki', name: '6期生全国ツアー2026 会場生写真 3種コンプ', owned: false },
  { id: 'gd-4', isSample: true, category: 'CD・BD', memberId: 'all', name: '43rdシングル『君ロス』初回限定盤 Type-A〜D', owned: true }
];

// 推し活収支（チケット・遠征費・グッズ）初期サンプル
const DEFAULT_EXPENSES = [
  { id: 'ex-1', isSample: true, date: '2026-12-02', category: 'CD・ミーグリ', title: '43rd『君ロス』CD＋ミーグリ応募分', amount: 8800 },
  { id: 'ex-2', isSample: true, date: '2026-12-19', category: 'グッズ・生写真', title: '大感謝祭2026 推しメンタオル・生写真', amount: 5400 }
];
