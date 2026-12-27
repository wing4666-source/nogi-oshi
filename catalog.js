// 乃木坂46 LIVE一覧 & バラエティ・ラジオ 放送日（月日）カタログ（継続番組は現在日まで自動延長）

const ALL_LIVES = [
  // ===== YEAR BIRTHDAY LIVE (1st 〜 15th) =====
  { id: 'lv-bdl-15', year: 2027, cat: 'バスラ', title: '15th YEAR BIRTHDAY LIVE', date: '2027.02.17〜22 / 05.01〜02', venue: '有明アリーナ(8公演) & 東京ドーム(2公演)', note: '15周年8Days全10公演！Team EFFORT / SMILE制', query: '乃木坂46 15th YEAR BIRTHDAY LIVE', direct: { yt: 'https://www.nogizaka46.com/s/n46/page/15th_anniversary' } },
  { id: 'lv-bdl-14', year: 2026, cat: 'バスラ', title: '14th YEAR BIRTHDAY LIVE（DAY3: 梅澤美波卒コン）', date: '2026.05.19〜21', venue: '東京ドーム（3Days）', note: '東京ドーム3日間開催。DAY3は梅澤美波卒業コンサート', query: '乃木坂46 14th YEAR BIRTHDAY LIVE', direct: { bili: 'https://www.bilibili.com/video/BV1agLC6JE77/', nogi: 'https://nogidoga.com/search-result?q=14th&genreId=live' } },
  { id: 'lv-bdl-13', year: 2025, cat: 'バスラ', title: '13th YEAR BIRTHDAY LIVE', date: '2025.05.17〜18', venue: '味の素スタジアム（2Days）', note: '6期生初合流の味の素スタジアム野外バスラ', query: '乃木坂46 13th YEAR BIRTHDAY LIVE', direct: { nogi: 'https://nogidoga.com/search-result?q=13th&genreId=live' } },
  { id: 'lv-bdl-12', year: 2024, cat: 'バスラ', title: '12th YEAR BIRTHDAY LIVE', date: '2024.03.07〜10', venue: 'さいたまスーパーアリーナ（4Days）', note: '2011-2024の年代別セットリスト4日間', query: '乃木坂46 12th YEAR BIRTHDAY LIVE', direct: { nogi: 'https://nogidoga.com/search-result?q=12th&genreId=live' } },
  { id: 'lv-bdl-11', year: 2023, cat: 'バスラ', title: '11th YEAR BIRTHDAY LIVE（期別＆秋元真夏卒コン）', date: '2023.02.22〜26', venue: '横浜アリーナ（5Days）', note: '全体・5期・4期・3期ライブ＋秋元真夏卒業コンサート', query: '乃木坂46 11th YEAR BIRTHDAY LIVE', direct: { nogi: 'https://nogidoga.com/search-result?q=11th&genreId=live' } },
  { id: 'lv-bdl-10', year: 2022, cat: 'バスラ', title: '10th YEAR BIRTHDAY LIVE', date: '2022.05.14〜15', venue: '日産スタジアム（2Days）', note: 'OGサプライズ出演＆14万人動員の10周年記念ライブ', query: '乃木坂46 10th YEAR BIRTHDAY LIVE', direct: { nogi: 'https://nogidoga.com/search-result?q=10th&genreId=live' } },
  { id: 'lv-bdl-9', year: 2021, cat: 'バスラ', title: '9th YEAR BIRTHDAY LIVE（全体＆1〜4期生別）', date: '2021.02.22〜05.09', venue: '幕張メッセ（配信開催）', note: '前夜祭・全体・各期別ライブで構成', query: '乃木坂46 9th YEAR BIRTHDAY LIVE', direct: { nogi: 'https://nogidoga.com/search-result?q=9th&genreId=live' } },
  { id: 'lv-bdl-8', year: 2020, cat: 'バスラ', title: '8th YEAR BIRTHDAY LIVE', date: '2020.02.21〜24', venue: 'ナゴヤドーム（4Days）', note: '当時全199曲を4日間で披露したバスラ', query: '乃木坂46 8th YEAR BIRTHDAY LIVE', direct: { nogi: 'https://nogidoga.com/search-result?q=8th&genreId=live' } },
  { id: 'lv-bdl-7', year: 2019, cat: 'バスラ', title: '7th YEAR BIRTHDAY LIVE（DAY4: 西野七瀬卒コン）', date: '2019.02.21〜24', venue: '京セラドーム大阪（4Days）', note: '全177曲披露＆西野七瀬卒業コンサート', query: '乃木坂46 7th YEAR BIRTHDAY LIVE', direct: { nogi: 'https://nogidoga.com/search-result?q=7th&genreId=live' } },
  { id: 'lv-bdl-6', year: 2018, cat: 'バスラ', title: '6th YEAR BIRTHDAY LIVE（シンクロニシティ・ライブ）', date: '2018.07.06〜08', venue: '明治神宮野球場 & 秩父宮ラグビー場', note: '史上初の2会場同時開催ライブ', query: '乃木坂46 6th YEAR BIRTHDAY LIVE', direct: { nogi: 'https://nogidoga.com/search-result?q=6th&genreId=live' } },
  { id: 'lv-bdl-5', year: 2017, cat: 'バスラ', title: '5th YEAR BIRTHDAY LIVE（DAY1: 橋本奈々未卒コン）', date: '2017.02.20〜22', venue: 'さいたまスーパーアリーナ（3Days）', note: 'DAY1橋本奈々未卒業コンサート＆3期生バスラ初参加', query: '乃木坂46 5th YEAR BIRTHDAY LIVE', direct: { nogi: 'https://nogidoga.com/search-result?q=5th&genreId=live' } },
  { id: 'lv-bdl-4', year: 2016, cat: 'バスラ', title: '4th YEAR BIRTHDAY LIVE', date: '2016.08.28〜30', venue: '明治神宮野球場（3Days）', note: '台風直撃の伝説の雨中神宮ライブ', query: '乃木坂46 4th YEAR BIRTHDAY LIVE', direct: { nogi: 'https://nogidoga.com/search-result?q=4th&genreId=live' } },
  { id: 'lv-bdl-3', year: 2015, cat: 'バスラ', title: '3rd YEAR BIRTHDAY LIVE', date: '2015.02.22', venue: '西武ドーム', note: '極寒の中で全68曲・7時間半に及んだ公演', query: '乃木坂46 3rd YEAR BIRTHDAY LIVE', direct: { nogi: 'https://nogidoga.com/search-result?q=3rd&genreId=live' } },
  { id: 'lv-bdl-2', year: 2014, cat: 'バスラ', title: '2nd YEAR BIRTHDAY LIVE', date: '2014.02.22', venue: '横浜アリーナ', note: 'デビュー2周年記念、1st〜7thシングル全曲披露', query: '乃木坂46 2nd YEAR BIRTHDAY LIVE', direct: { nogi: 'https://nogidoga.com/search-result?q=2nd&genreId=live' } },
  { id: 'lv-bdl-1', year: 2013, cat: 'バスラ', title: '1st YEAR BIRTHDAY LIVE', date: '2013.02.22', venue: '幕張メッセ イベントホール', note: '記念すべき第1回バースデーライブ', query: '乃木坂46 1st YEAR BIRTHDAY LIVE', direct: { nogi: 'https://nogidoga.com/search-result?q=1st&genreId=live' } },

  // ===== 真夏の全国ツアー (2013 〜 2027) =====
  { id: 'lv-sum-2027', year: 2027, cat: '全国ツアー', title: '真夏の全国ツアー2027（開催決定）', date: '2027年夏', venue: '全国アリーナ＆スタジアム予定', note: '15周年イヤーの真夏の全国ツアー開催決定', query: '乃木坂46 真夏の全国ツアー2027', direct: { yt: 'https://www.nogizaka46.com/s/n46/news/detail/102520' } },
  { id: 'lv-sum-2026', year: 2026, cat: '全国ツアー', title: '真夏の全国ツアー2026（福井・広島ほか〜明治神宮野球場）', date: '2026.06.13〜08.22', venue: 'サンドーム福井・明治神宮野球場ほか', note: 'Bilibiliフル映像(DAY1/DAY2)＆43rd『君ロス』特典ダイジェストあり', query: '乃木坂46 真夏の全国ツアー2026', direct: { yt: 'https://www.youtube.com/watch?v=RjKcMVGvorU', bili: 'https://www.bilibili.com/video/BV1ro8A6dEtU/' } },
  { id: 'lv-sum-2025', year: 2025, cat: '全国ツアー', title: '真夏の全国ツアー2025（香川・全国〜明治神宮野球場4Days）', date: '2025.07〜09', venue: '香川ほか〜明治神宮野球場', note: '『Same numbers』披露の神宮FINAL DAY4収録', query: '乃木坂46 真夏の全国ツアー2025' },
  { id: 'lv-sum-2024', year: 2024, cat: '全国ツアー', title: '真夏の全国ツアー2024（京セラ・バンテリン・明治神宮）', date: '2024.07.20〜09.04', venue: '大阪・愛知・明治神宮野球場', note: '5年ぶりのドーム＆スタジアムツアー、プリンセス演出', query: '乃木坂46 真夏の全国ツアー2024' },
  { id: 'lv-sum-2023', year: 2023, cat: '全国ツアー', title: '真夏の全国ツアー2023（全国7都市〜明治神宮4Days）', date: '2023.07.01〜08.28', venue: '沖縄初上陸〜明治神宮野球場', note: '井上和初座長『おひとりさま天国』初披露の夏', query: '乃木坂46 真夏の全国ツアー2023' },
  { id: 'lv-sum-2022', year: 2022, cat: '全国ツアー', title: '真夏の全国ツアー2022（全国7都市〜明治神宮3Days）', date: '2022.07.19〜08.31', venue: '大阪・広島・福岡・北海道・宮城・愛知・神宮', note: '賀喜遥香座長『好きというのはロックだぜ！』、3年ぶりの神宮帰還', query: '乃木坂46 真夏の全国ツアー2022' },
  { id: 'lv-sum-2021', year: 2021, cat: '全国ツアー', title: '真夏の全国ツアー2021 FINAL!（東京ドーム・高山一実卒コン）', date: '2021.07〜11.21', venue: '大阪・宮城・愛知・福岡・東京ドーム', note: '4年ぶりの東京ドームFINAL＆高山一実ラストステージ', query: '乃木坂46 真夏の全国ツアー2021 FINAL' },
  { id: 'lv-sum-2019', year: 2019, cat: '全国ツアー', title: '真夏の全国ツアー2019（桜井玲香 卒業公演）', date: '2019.07.03〜09.01', venue: 'ナゴヤ・ヤフオク・京セラ・明治神宮野球場', note: '初代キャプテン桜井玲香ラスト神宮公演', query: '乃木坂46 真夏の全国ツアー2019' },
  { id: 'lv-sum-2018', year: 2018, cat: '全国ツアー', title: '真夏の全国ツアー2018（ジコチュープロデュース企画）', date: '2018.07〜09.02', venue: '神宮＆秩父宮・福岡・大阪・愛知・宮城', note: 'メンバーセルフプロデュースの「ジコチューで行こう！」企画', query: '乃木坂46 真夏の全国ツアー2018' },
  { id: 'lv-sum-2017', year: 2017, cat: '全国ツアー', title: '真夏の全国ツアー2017 FINAL! IN TOKYO DOME', date: '2017.07〜11.08', venue: '神宮〜全国〜初の東京ドーム2Days', note: '念願の初東京ドーム公演！伊藤万理華・中元日芽香ラスト', query: '乃木坂46 真夏の全国ツアー2017 東京ドーム' },
  { id: 'lv-sum-2016', year: 2016, cat: '全国ツアー', title: '真夏の全国ツアー2016', date: '2016.06.15〜08.30', venue: '静岡(深川麻衣卒コン)・大阪・愛知・宮城・福岡・神宮', note: '4thバスラと連動した夏の全国ツアー', query: '乃木坂46 真夏の全国ツアー2016' },
  { id: 'lv-sum-2015', year: 2015, cat: '全国ツアー', title: '真夏の全国ツアー2015', date: '2015.08.05〜08.31', venue: '宮城・愛知・広島・福岡・大阪・明治神宮野球場', note: '『太陽ノック』＆『悲しみの忘れ方』の熱い夏', query: '乃木坂46 真夏の全国ツアー2015' },
  { id: 'lv-sum-2014', year: 2014, cat: '全国ツアー', title: '真夏の全国ツアー2014（初の明治神宮野球場！）', date: '2014.08.16〜08.30', venue: '大阪・福岡・仙台・愛知・明治神宮野球場', note: '聖地・明治神宮野球場ライブの歴史がスタート', query: '乃木坂46 真夏の全国ツアー2014' },
  { id: 'lv-sum-2013', year: 2013, cat: '全国ツアー', title: '真夏の全国ツアー2013 & FINAL!（代々木第一体育館）', date: '2013.08.19〜10.06', venue: '全国5大Zepp & 国立代々木競技場第一体育館', note: '記念すべき第1回全国ツアー', query: '乃木坂46 真夏の全国ツアー2013' },

  // ===== 歴代卒業コンサート =====
  { id: 'lv-grad-ito', year: 2026, cat: '卒コン', title: '伊藤理々杏 卒業セレモニー（43rdSGアンダーライブ）', date: '2026.12.18', venue: '日本武道館', note: '3期生・伊藤理々杏 卒業セレモニー', query: '乃木坂46 伊藤理々杏 卒業セレモニー' },
  { id: 'lv-grad-ume', year: 2026, cat: '卒コン', title: '梅澤美波 卒業コンサート（14th BDL DAY3）', date: '2026.05.21', venue: '東京ドーム', note: '3代目キャプテン梅澤美波、東京ドームでの集大成ステージ', query: '乃木坂46 梅澤美波 卒業コンサート' },
  { id: 'lv-grad-kubo', year: 2025, cat: '卒コン', title: '久保史緒里 卒業コンサート', date: '2025.11.26〜27', venue: '横浜アリーナ（2Days）', note: '3期生・久保史緒里の2日間', query: '乃木坂46 久保史緒里 卒業コンサート' },
  { id: 'lv-grad-yoda', year: 2025, cat: '卒コン', title: '与田祐希 卒業コンサート', date: '2025.02.22〜23', venue: 'みずほPayPayドーム福岡（2Days）', note: '地元福岡ドーム凱旋2日間', query: '乃木坂46 与田祐希 卒業コンサート' },
  { id: 'lv-grad-yamashita', year: 2024, cat: '卒コン', title: '山下美月 卒業コンサート', date: '2024.05.11〜12', venue: '東京ドーム（2Days）', note: '3期生エース山下美月、東京ドーム2Days', query: '乃木坂46 山下美月 卒業コンサート' },
  { id: 'lv-grad-asuka', year: 2023, cat: '卒コン', title: '齋藤飛鳥 卒業コンサート', date: '2023.05.17〜18', venue: '東京ドーム（2Days）', note: '1期生最後の卒業コンサート', query: '乃木坂46 齋藤飛鳥 卒業コンサート' },
  { id: 'lv-grad-manatsu', year: 2023, cat: '卒コン', title: '秋元真夏 卒業コンサート（11th BDL DAY5）', date: '2023.02.26', venue: '横浜アリーナ', note: '2代目キャプテン秋元真夏ラストライブ', query: '乃木坂46 秋元真夏 卒業コンサート' },
  { id: 'lv-grad-ikuta', year: 2021, cat: '卒コン', title: '生田絵梨花 卒業コンサート', date: '2021.12.14〜15', venue: '横浜アリーナ（2Days）', note: 'ピアノ弾き語り＆ミュージカルテイストの名公演', query: '乃木坂46 生田絵梨花 卒業コンサート', direct: { nogi: 'https://nogidoga.com/categories/983718526986485762' } },
  { id: 'lv-grad-matsumura', year: 2021, cat: '卒コン', title: '松村沙友理 卒業コンサート（さ〜ゆ〜Ready?）', date: '2021.06.22〜23', venue: '横浜アリーナ（2Days）', note: 'からあげ姉妹＆さゆりんご軍団が大集結', query: '乃木坂46 松村沙友理 卒業コンサート', direct: { nogi: 'https://nogidoga.com/categories/983718526986485762' } },
  { id: 'lv-grad-mai', year: 2020, cat: '卒コン', title: '白石麻衣 卒業コンサート 〜Always beside you〜', date: '2020.10.28', venue: '配信ライブ（約69万人視聴）', note: '絶対的エース白石麻衣のラストステージ', query: '乃木坂46 白石麻衣 卒業コンサート', direct: { nogi: 'https://nogidoga.com/categories/983718526986485762' } },
  { id: 'lv-grad-ikoma', year: 2018, cat: '卒コン', title: '生駒里奈 卒業コンサート', date: '2018.04.22', venue: '日本武道館', note: '初代センター生駒里奈、魂の『制服のマネキン』', query: '乃木坂46 生駒里奈 卒業コンサート', direct: { nogi: 'https://nogidoga.com/categories/983718526986485762' } },
  { id: 'lv-grad-fukagawa', year: 2016, cat: '卒コン', title: '深川麻衣 卒業コンサート', date: '2016.06.15〜16', venue: '静岡エコパアリーナ（2Days）', note: '『ハルジオンが咲く頃』深川麻衣卒業コンサート', query: '乃木坂46 深川麻衣 卒業コンサート', direct: { nogi: 'https://nogidoga.com/categories/983718526986485762' } },

  // ===== アンダーライブ =====
  { id: 'lv-ul-43', year: 2026, cat: 'アンダラ', title: '43rdSGアンダーライブ（日本武道館2Days）', date: '2026.12.17〜18', venue: '日本武道館', note: '最新アンダーライブ！DAY2本編後に伊藤理々杏卒業セレモニー', query: '乃木坂46 43rdSGアンダーライブ' },
  { id: 'lv-ul-3842', year: 2025, cat: 'アンダラ', title: '38th〜42ndSG アンダーライブ シリーズ', date: '2025〜2026', venue: 'ぴあアリーナMM / 日本武道館ほか', note: '5期生＆6期生も躍動するアンダーライブ', query: '乃木坂46 アンダーライブ 2025 2026' },
  { id: 'lv-ul-3537', year: 2024, cat: 'アンダラ', title: '35th〜37thSG アンダーライブ（有明・全国ツアー・幕張）', date: '2024.06〜2025.01', venue: '有明アリーナ / 全国5都市 / 幕張メッセ', note: '筒井あやめ・奥田いろは・冨里奈央ら座長公演', query: '乃木坂46 アンダーライブ 2024' },
  { id: 'lv-ul-3234', year: 2023, cat: 'アンダラ', title: '32nd〜34thSG アンダーライブ（横アリ・ぴあアリーナ）', date: '2023.04〜2024.01', venue: '横浜アリーナ / ぴあアリーナMM', note: '5期生初参戦＆声出し解禁シリーズ', query: '乃木坂46 アンダーライブ 2023' },
  { id: 'lv-ul-2631', year: 2021, cat: 'アンダラ', title: '26th〜31stSG アンダーライブ（武道館・Zepp・KT Zepp）', date: '2020.12〜2022.12', venue: '日本武道館 / ぴあアリーナMM / 全国Zepp', note: '阪口珠美・和田まあや・林瑠奈ら座長回', query: '乃木坂46 アンダーライブ 2021 2022' },
  { id: 'lv-ul-tour1618', year: 2018, cat: 'アンダラ', title: 'アンダーライブ全国ツアー2016〜2018（東北・中国・九州・中部・北海道・関東）', date: '2016〜2018.12', venue: '全国各都市・武蔵野の森総合スポーツプラザ', note: '武道館＆全国ツアー期アンダラまとめ', query: '乃木坂46 アンダーライブ全国ツアー' },
  { id: 'lv-ul-early', year: 2015, cat: 'アンダラ', title: '初期アンダーライブ 1st〜4th & 武道館2Days', date: '2014〜2015.12', venue: '六本木ブルーシアター / 日本武道館', note: '全員センター企画や武道館満員の原点', query: '乃木坂46 アンダーライブ 日本武道館 2015' },

  // ===== 期別・特別LIVE・フェス =====
  { id: 'lv-sp-statan6', year: 2027, cat: '期別・特別', title: '乃木坂スター誕生！SIX LIVE', date: '2027.01.16〜17', venue: '有明アリーナ（3公演）', note: '6期生×オズワルド！1/16先輩ゲスト中西アルノ', query: '乃木坂スター誕生 SIX LIVE', direct: { bili: 'https://b23.tv/x0JIjby' } },
  { id: 'lv-sp-central27', year: 2027, cat: '期別・特別', title: 'CENTRAL MUSIC & ENTERTAINMENT FESTIVAL 2027', date: '2027.04.03', venue: '横浜みなとみらい5会場', note: 'Curated by THE FIRST TAKE 乃木坂46出演（1/11まで先行受付中）', query: '乃木坂46 CENTRAL 2027' },
  { id: 'lv-sp-kansha26', year: 2026, cat: '期別・特別', title: '乃木坂46 大感謝祭2026', date: '2026.12.19', venue: '日本武道館', note: '15thバスラ＆全ツ2027を発表した年末大感謝祭', query: '乃木坂46 大感謝祭2026' },
  { id: 'lv-sp-6thtour', year: 2026, cat: '期別・特別', title: '乃木坂46 6期生全国ツアー2026 & FINAL!（日本武道館）', date: '2026.11〜12.16', venue: '全国各都市 & 日本武道館', note: '6期生初の単独全国ツアー＆武道館ファイナル（Lemino配信あり）', query: '乃木坂46 6期生全国ツアー2026' },
  { id: 'lv-sp-myrespect', year: 2026, cat: '期別・特別', title: '5th ALBUM MEMORIAL LIVE「My respect」', date: '2026.02', venue: '有明アリーナほか', note: '5thアルバム『My respect』記念ライブ（Bilibili 4Kあり）', query: '乃木坂46 My respect LIVE 2026', direct: { bili: 'https://www.bilibili.com/video/BV1YofWBBES2/' } },
  { id: 'lv-sp-statan-all', year: 2024, cat: '期別・特別', title: '新・超・乃木坂スター誕生！LIVE（5期生単独シリーズ）', date: '2022〜2024', venue: 'ぴあアリーナMM / 代々木第一体育館 / 横浜アリーナ', note: '5期生スター誕生ライブシリーズ', query: '超・乃木坂スター誕生 LIVE', direct: { bili: 'https://b23.tv/x0JIjby' } },
  { id: 'lv-sp-shinsanmono', year: 2023, cat: '期別・特別', title: '新参者 LIVE at THEATER MILANO-Za（5期生全10公演）', date: '2023.11〜12', venue: '東急歌舞伎町タワー THEATER MILANO-Za', note: '5期生による全10公演', query: '乃木坂46 新参者 5期生 LIVE' },
  { id: 'lv-sp-gen34', year: 2019, cat: '期別・特別', title: '3期生・4期生 単独＆合同ライブ（2017〜2020）', date: '2017〜2020', venue: 'AiiAシアター / 横浜アリーナ / 代々木第一体育館', note: '3期生見立て会〜3・4期生合同ライブ', query: '乃木坂46 3期生 4期生 ライブ' },
  { id: 'lv-sp-xmas', year: 2016, cat: '期別・特別', title: 'Merry X\'mas Show（2013〜2016 歴代クリスマスライブ）', date: '2013〜2016.12', venue: '日本武道館 / 有明コロシアム', note: '選抜・アンダー単独のクリスマスライブ', query: '乃木坂46 Merry Xmas Show' },
  { id: 'lv-sp-46tv', year: 2022, cat: '期別・特別', title: '乃木坂46時間TV（2016〜2022 電視台＆ライブ全集）', date: '2016〜2022', venue: '幕張メッセほか生配信', note: 'メンバー全員の電視台・スペシャルライブ', query: '乃木坂46時間TV' }
];

// ===== バラエティ番組 放送日（月日）マスターカタログ =====
const STATAN_BILI_CHANNEL = {
  name: '佑捺酱卡哇伊',
  shortUrl: 'https://b23.tv/x0JIjby',
  spaceUrl: 'https://space.bilibili.com/ja/3493131016211048',
  mobileUrl: 'https://m.bilibili.com/space/3493131016211048',
  appUrl: 'bilibili://space/3493131016211048',
  uid: '3493131016211048'
};

const VARIETY_CATALOG = [
  {
    id: 'kojichu',
    name: '乃木坂工事中',
    airSlot: '毎週日曜 24:15',
    weekday: 0,
    startDate: '2015-04-19',
    endDate: '2026-12-20',
    ongoing: true,
    officialFeedUrl: 'https://www.youtube.com/playlist?list=PL-tVKL3zVywYxyhm2uXmweN2ykt1HjwCQ',
    tverUrl: 'https://tver.jp/talents/t035663',
    leminoUrl: 'https://lemino.docomo.ne.jp/ft/0000046/',
    searchBase: '乃木坂工事中'
  },
  {
    id: 'statan-six',
    name: '乃木坂スター誕生！SIX',
    airSlot: '毎週月曜 25:29',
    weekday: 1,
    startDate: '2025-04-28',
    endDate: '2026-12-21',
    ongoing: true,
    officialFeedUrl: 'https://www.ntv.co.jp/nogistar6/',
    tverUrl: 'https://tver.jp/search?keyword=%E4%B9%83%E6%9C%A8%E5%9D%82%E3%82%B9%E3%82%BF%E3%83%BC%E8%AA%95%E7%94%9F',
    biliChannelUrl: STATAN_BILI_CHANNEL.shortUrl,
    biliChannelName: STATAN_BILI_CHANNEL.name,
    searchBase: '乃木坂スター誕生 SIX'
  },
  {
    id: 'statan-cho',
    name: '超・乃木坂スター誕生！',
    airSlot: '毎週月曜 25:29',
    weekday: 1,
    startDate: '2023-04-24',
    endDate: '2025-03-10',
    biliChannelUrl: STATAN_BILI_CHANNEL.shortUrl,
    biliChannelName: STATAN_BILI_CHANNEL.name,
    searchBase: '超・乃木坂スター誕生'
  },
  {
    id: 'statan-shin',
    name: '新・乃木坂スター誕生！',
    airSlot: '毎週月曜 25:29',
    weekday: 1,
    startDate: '2022-04-25',
    endDate: '2023-02-06',
    biliChannelUrl: STATAN_BILI_CHANNEL.shortUrl,
    biliChannelName: STATAN_BILI_CHANNEL.name,
    searchBase: '新・乃木坂スター誕生'
  },
  {
    id: 'statan-12',
    name: '乃木坂スター誕生！（1st & 2nd）',
    airSlot: '毎週月曜 25:29',
    weekday: 1,
    startDate: '2021-05-10',
    endDate: '2022-03-07',
    biliChannelUrl: STATAN_BILI_CHANNEL.shortUrl,
    biliChannelName: STATAN_BILI_CHANNEL.name,
    searchBase: '乃木坂スター誕生 4期生'
  },
  {
    id: 'nogidoko',
    name: '乃木坂って、どこ？',
    airSlot: '毎週日曜 24:00',
    weekday: 0,
    startDate: '2011-10-02',
    endDate: '2015-04-12',
    searchBase: '乃木坂って、どこ？'
  },
  {
    id: 'dokoe',
    name: '乃木坂どこへ',
    airSlot: '毎週月曜 25:29',
    weekday: 1,
    startDate: '2019-10-21',
    endDate: '2020-03-16',
    searchBase: '乃木坂どこへ'
  },
  {
    id: 'skits',
    name: 'ノギザカスキッツ（ACT1 & ACT2）',
    airSlot: '毎週月曜 25:29',
    weekday: 1,
    startDate: '2020-06-15',
    endDate: '2021-04-05',
    searchBase: 'ノギザカスキッツ'
  },
  {
    id: 'nogibingo',
    name: 'NOGIBINGO!（1〜10全シリーズ）',
    airSlot: '毎週月曜 25:29',
    weekday: 1,
    startDate: '2013-07-02',
    endDate: '2018-12-17',
    searchBase: 'NOGIBINGO 乃木坂46'
  },
  {
    id: 'asobudake',
    name: '乃木坂あそぶだけ（のぎ動画公式）',
    airSlot: '金曜中心・不定期配信',
    weekday: 5,
    startDate: '2021-01-29',
    endDate: '2026-12-25',
    ongoing: true,
    officialFeedUrl: 'https://nogidoga.com/categories/983718546263506946',
    searchBase: '乃木坂あそぶだけ'
  }
];

// ===== ラジオ番組 放送日（月日）＆ YouTube Music 優先カタログ =====
const RADIO_CHANNEL_YTM = {
  name: '46 ラジオ fanclubs',
  handle: '@46ラジオfanclubs',
  channelId: 'UC1JgZ5wSYnGbPQByacYuW4g',
  ytmUrl: 'https://music.youtube.com/channel/UC1JgZ5wSYnGbPQByacYuW4g',
  ytUrl: 'https://www.youtube.com/channel/UC1JgZ5wSYnGbPQByacYuW4g'
};

const RADIO_CHANNEL_NOGINONO = {
  name: '乃木坂 ラジオ',
  handle: '@nogi_joqr24hfan',
  channelId: 'UCXhUP__XfYcEVliGNOlPmqg',
  playlistId: 'PLbRcj6zsCeVL-01O2AGFOv02mQGEbAUSL',
  ytmUrl: 'https://music.youtube.com/channel/UCXhUP__XfYcEVliGNOlPmqg',
  ytmPlaylistUrl: 'https://music.youtube.com/playlist?list=PLbRcj6zsCeVL-01O2AGFOv02mQGEbAUSL',
  ytUrl: 'https://www.youtube.com/channel/UCXhUP__XfYcEVliGNOlPmqg'
};

const RADIO_CHANNEL_BILI = {
  name: 'みずき天',
  uid: '6282921',
  url: 'https://b23.tv/rNxwbzZ',
  webUrl: 'https://m.bilibili.com/space/6282921'
};

const RADIO_CATALOG = [
  {
    id: 'rad-ann',
    name: '乃木坂46のオールナイトニッポン',
    airSlot: '毎週水曜 25:00',
    weekday: 3,
    startDate: '2019-04-03',
    endDate: '2026-12-23',
    ongoing: true,
    ytmUrl: 'https://music.youtube.com/playlist?list=PLNZ90PlH5ph0',
    ytmLabel: '46ラジオfanclubs（YT Music）',
    onFanclubs: true,
    dateFormat: 'dot',
    directEpisodes: {
      '2026-12-23': '83j913Oymn4',
      '2026-12-24': '83j913Oymn4',
      '2026-12-09': 'E3MBUVJd_N0',
      '2026-12-10': 'E3MBUVJd_N0'
    },
    episodeTitles: {
      '2026-12-23': '井上和×岩本蓮加×伊藤理々杏',
      '2026-12-24': '井上和×岩本蓮加×伊藤理々杏',
      '2026-12-09': '井上和×LiSA',
      '2026-12-10': '井上和×LiSA'
    },
    officialFeedUrl: 'https://www.allnightnippon.com/nogizaka46/',
    searchBase: '乃木坂46のオールナイトニッポン'
  },
  {
    id: 'rad-noginono',
    name: '乃木坂46の「の」（乃木のの）',
    airSlot: '毎週日曜 18:00',
    weekday: 0,
    startDate: '2013-04-07',
    endDate: '2026-12-20',
    ongoing: true,
    ytmUrl: 'https://music.youtube.com/playlist?list=PLbRcj6zsCeVL-01O2AGFOv02mQGEbAUSL',
    ytmLabel: '乃木坂ラジオ（YT Music）',
    ytmChannelName: '乃木坂 ラジオ',
    ytmChannelUrl: 'https://music.youtube.com/channel/UCXhUP__XfYcEVliGNOlPmqg',
    ytmSearchSuffix: '乃木坂ラジオ',
    onFanclubs: false,
    dateFormat: 'ja',
    directEpisodes: {
      '2026-12-20': 'YNcsqoWg2kg',
      '2026-12-13': 'y4mwNa4Qm-s',
      '2026-12-06': 'N2i-IZ3BSUQ',
      '2026-11-29': '3ZgR3tnGQaY',
      '2026-11-22': 'AjpgJXrpd9w',
      '2026-11-15': 'VHT7_u570jk',
      '2026-11-08': 'ucRxvIRlTyQ'
    },
    episodeTitles: {
      '2026-12-20': '大越ひなの×遠藤さくら×金川紗耶',
      '2026-12-13': '大越ひなの×伊藤理々杏',
      '2026-12-06': '大越ひなの×菅原咲月',
      '2026-11-29': '海邉朱莉×弓木奈於',
      '2026-11-22': '海邉朱莉×冨里奈央',
      '2026-11-15': '海邉朱莉×柴田柚菜',
      '2026-11-08': '海邉朱莉×中西アルノ'
    },
    officialFeedUrl: 'https://www.joqr.co.jp/qr/program/nogizaka/',
    searchBase: '乃木坂46の「の」'
  },
  {
    id: 'rad-nogidan',
    name: '乃木坂46の乃木坂に相談だ！（乃木談）',
    airSlot: '毎週金曜 20:30',
    weekday: 5,
    startDate: '2021-04-02',
    endDate: '2026-12-25',
    ongoing: true,
    ytmUrl: 'https://music.youtube.com/playlist?list=PLL6in3o9R2os',
    ytmLabel: '46ラジオfanclubs（YT Music）',
    onFanclubs: true,
    dateFormat: 'dot',
    directEpisodes: {
      '2026-12-25': 'myXu7ucyBhI',
      '2026-12-18': 'mQtxuwSFvzY',
      '2026-12-11': 'mL56v6pL9Fc'
    },
    episodeTitles: {
      '2026-12-25': '#300 放送回',
      '2026-12-18': '#299 放送回',
      '2026-12-11': '#298 放送回'
    },
    officialFeedUrl: 'https://audee.jp/program/show/54270',
    searchBase: '乃木坂46の乃木坂に相談だ！'
  },
  {
    id: 'rad-recomen',
    name: '乃木坂46 長嶋凛桜・矢田萌華のレコメン！',
    airSlot: '毎週月曜 22:00〜',
    weekday: 1,
    startDate: '2026-04-06',
    endDate: '2026-12-21',
    ongoing: true,
    ytmUrl: 'https://music.youtube.com/playlist?list=PLA0a2Rpe99y4',
    ytmLabel: '46ラジオfanclubs（YT Music）',
    onFanclubs: true,
    dateFormat: 'dot',
    directEpisodes: {
      '2026-12-21': 'WV85AzUWJBw',
      '2026-12-14': 'ZVfQ5zkrze8',
      '2026-12-07': 'bcSOhtMD61w'
    },
    episodeTitles: {
      '2026-12-21': '長嶋凛桜・矢田萌華',
      '2026-12-14': '長嶋・矢田×大越ひなの',
      '2026-12-07': '長嶋・矢田×瀬戸口心月'
    },
    officialFeedUrl: 'https://www.joqr.co.jp/qr/program/reco/',
    searchBase: '乃木坂46 長嶋凛桜・矢田萌華のレコメン！'
  },
  {
    id: 'rad-radirer',
    name: 'らじらー！サンデー',
    airSlot: '毎週日曜 20:05',
    weekday: 0,
    startDate: '2015-04-05',
    endDate: '2026-12-20',
    ongoing: true,
    ytmUrl: 'https://music.youtube.com/search?q=%E3%82%89%E3%81%98%E3%82%89%E3%83%BC+%E3%82%B5%E3%83%B3%E3%83%87%E3%83%BC+%E4%B9%83%E6%9C%A8%E5%9D%8246',
    ytmLabel: 'YT Music で聴く',
    officialFeedUrl: 'https://www.nhk.jp/p/radirer/rs/88W859PYQ9/',
    searchBase: 'らじらー！サンデー 乃木坂46'
  },
  {
    id: 'rad-locks',
    name: 'SCHOOL OF LOCK! 乃木坂LOCKS!',
    airSlot: '毎週木曜 23:05',
    weekday: 4,
    startDate: '2021-04-08',
    endDate: '2026-12-24',
    ongoing: true,
    ytmUrl: 'https://music.youtube.com/watch?v=8EVY5QwV0LY',
    ytmLabel: 'YT Music 音源を再生',
    directEpisodes: {
      '2026-12-24': '8EVY5QwV0LY'
    },
    officialFeedUrl: 'https://www.tfm.co.jp/lock/nogizaka/',
    searchBase: '乃木坂LOCKS!'
  },
  {
    id: 'rad-chinkin',
    name: '沈黙の金曜日（沈金）',
    airSlot: '毎週金曜 21:00',
    weekday: 5,
    startDate: '2020-10-23',
    endDate: '2026-12-25',
    ongoing: true,
    ytmUrl: 'https://music.youtube.com/search?q=%E6%B2%88%E9%BB%99%E3%81%AE%E9%87%91%E6%9B%9C%E6%97%A5+%E4%B9%83%E6%9C%A8%E5%9D%8246',
    ytmLabel: 'YT Music で聴く',
    officialFeedUrl: 'https://www.fmfuji.jp/',
    searchBase: '沈黙の金曜日 乃木坂46'
  },
  {
    id: 'rad-yuna',
    name: '柴田柚菜のDreaming time',
    airSlot: '毎週火曜 23:00',
    weekday: 2,
    startDate: '2022-04-05',
    endDate: '2026-12-22',
    ongoing: true,
    ytmUrl: 'https://music.youtube.com/search?q=%E6%9F%B4%E7%94%B0%E6%9F%9A%E8%8F%9C+Dreaming+time',
    ytmLabel: 'YT Music で聴く',
    officialFeedUrl: 'https://program.bayfm.co.jp/yuna/',
    searchBase: '柴田柚菜のDreaming time'
  },
  {
    id: 'rad-imareko',
    name: '金川紗耶のイマレコ！（IMAREAL）',
    airSlot: '毎週金曜 20:00頃',
    weekday: 5,
    startDate: '2020-04-03',
    endDate: '2026-12-25',
    ongoing: true,
    ytmUrl: 'https://music.youtube.com/search?q=%E9%87%91%E5%B7%9D%E7%B4%97%E8%80%B6+%E3%82%A4%E3%83%9E%E3%83%AC%E3%82%B3',
    ytmLabel: 'YT Music で聴く',
    officialFeedUrl: 'https://www.air-g.co.jp/ima/',
    searchBase: '金川紗耶 イマレコ'
  }
];
