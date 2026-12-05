// D3.js analytics dashboard inside the Parent Portal:
// Visualizes real recorded Emotion Matching and module mini-game progress & trends over time.
(function() {
    var activeFilter = 'all';

    var STR = {
        en: {
            title: 'Game Progress & Trends',
            sub: 'Track Emotion Matching and mini-game accuracy across sessions over time',
            allGames: 'All Games',
            emotionMatch: 'Emotion Matching',
            modShort: 'M{n}',
            modLabel: 'M{n} · {name}',
            kpiEmotion: 'Emotion Matching',
            kpiSessions: 'Sessions Logged',
            kpiAccuracy: 'Avg Accuracy',
            kpiMastered: 'Games Mastered',
            readyPlay: 'Ready to play',
            levelsOf3: '{n}/3 sets',
            runsCount: '{n} runs',
            prevPlays: '+{n} earlier runs',
            cleanRuns: '{n} clean runs',
            firstTryRate: 'First-try rate',
            trendUp: '+{n}% vs earlier',
            trendDown: '{n}% vs earlier',
            trendFlat: 'Steady pace',
            levelsFrac: '{done}/{total} sets',
            chartTrendTitle: 'Accuracy Trend Over Time',
            chartModTitle: 'Emotion Matching & Module Mastery',
            target80: '80% goal',
            legendEmotion: 'Emotion Matching',
            legendOther: 'Other games',
            singlePointNote: 'Play one more round to draw a trend line.',
            showingLast: 'Showing last {n} of {t} sessions',
            emptyTitle: 'No timed game sessions recorded yet',
            emptyDesc: 'Complete a round of Emotion Matching or any mini-game to plot performance trends over time.',
            emptyLegacy: 'Earlier plays recorded: {n}. Your next completed round adds the first trend point.',
            d3Missing: 'Chart library unavailable.',
            tipAcc: 'Accuracy',
            tipLevel: 'Set {n}',
            tipStage0: 'Stage 0 · Starter',
            tipClean: 'No mistakes',
            tipHints: '{n} hint(s)',
            tipIndep: 'Independent: {n}%',
            tipPrompted: '{n} prompted',
            indepRate: 'Independent {n}%',
            promptedSessions: '{n} guided',
            legendPrompted: 'Guided (with cues)',
            lvAbbr: 'sets',
            newLbl: 'New',
            filterHint: 'Tap a bar to filter the trend chart'
        },
        my: {
            title: 'Kemajuan & Trend Permainan',
            sub: 'Pantau Padanan Emosi dan ketepatan permainan mengikut sesi dari semasa ke semasa',
            allGames: 'Semua Permainan',
            emotionMatch: 'Padanan Emosi',
            modShort: 'M{n}',
            modLabel: 'M{n} · {name}',
            kpiEmotion: 'Padanan Emosi',
            kpiSessions: 'Sesi Direkod',
            kpiAccuracy: 'Purata Ketepatan',
            kpiMastered: 'Permainan Mahir',
            readyPlay: 'Sedia dimain',
            levelsOf3: '{n}/3 set',
            runsCount: '{n} pusingan',
            prevPlays: '+{n} pusingan terdahulu',
            cleanRuns: '{n} pusingan tepat',
            firstTryRate: 'Kadar cubaan pertama',
            trendUp: '+{n}% berbanding awal',
            trendDown: '{n}% berbanding awal',
            trendFlat: 'Rentak stabil',
            levelsFrac: '{done}/{total} set',
            chartTrendTitle: 'Trend Ketepatan Mengikut Masa',
            chartModTitle: 'Penguasaan Padanan Emosi & Modul',
            target80: 'Sasaran 80%',
            legendEmotion: 'Padanan Emosi',
            legendOther: 'Permainan lain',
            singlePointNote: 'Main satu pusingan lagi untuk melukis garis trend.',
            showingLast: 'Menunjukkan {n} daripada {t} sesi terkini',
            emptyTitle: 'Belum ada sesi permainan bermasa direkodkan',
            emptyDesc: 'Lengkapkan satu pusingan Padanan Emosi atau mana-mana permainan mini untuk melihat graf trend.',
            emptyLegacy: 'Pusingan terdahulu: {n}. Pusingan seterusnya akan menambah titik trend pertama.',
            d3Missing: 'Pustaka carta tidak tersedia.',
            tipAcc: 'Ketepatan',
            tipLevel: 'Set {n}',
            tipStage0: 'Tahap 0 · Permulaan',
            tipClean: 'Tiada kesilapan',
            tipHints: '{n} petunjuk',
            tipIndep: 'Kendiri: {n}%',
            tipPrompted: '{n} dibantu',
            indepRate: 'Kendiri {n}%',
            promptedSessions: '{n} dibimbing',
            legendPrompted: 'Dibimbing (dengan petunjuk)',
            lvAbbr: 'set',
            newLbl: 'Baru',
            filterHint: 'Sentuh bar untuk menapis graf trend'
        },
        zh: {
            title: '游戏进步与趋势',
            sub: '追踪“情绪配对”和各模块小游戏在不同时间段的正确率变化',
            allGames: '全部游戏',
            emotionMatch: '情绪配对',
            modShort: '第{n}章',
            modLabel: '第{n}章 · {name}',
            kpiEmotion: '情绪配对',
            kpiSessions: '已记录局数',
            kpiAccuracy: '平均正确率',
            kpiMastered: '已掌握游戏',
            readyPlay: '随时可玩',
            levelsOf3: '{n}/3 组',
            runsCount: '{n} 局',
            prevPlays: '另有 {n} 局早期记录',
            cleanRuns: '{n} 局全对',
            firstTryRate: '首次选对率',
            trendUp: '比早期提高 {n}%',
            trendDown: '比早期 {n}%',
            trendFlat: '表现稳定',
            levelsFrac: '{done}/{total} 组',
            chartTrendTitle: '正确率随时间变化趋势',
            chartModTitle: '情绪配对与各模块掌握度',
            target80: '80% 目标线',
            legendEmotion: '情绪配对',
            legendOther: '其他游戏',
            singlePointNote: '再完成一局即可连成趋势线。',
            showingLast: '显示最近 {n} / {t} 局记录',
            emptyTitle: '暂无带时间戳的游戏记录',
            emptyDesc: '完成一局“情绪配对”或任意小游戏后，这里就会画出成绩趋势图。',
            emptyLegacy: '已有 {n} 次早期游玩记录，下一次完成游戏将记入首个趋势点。',
            d3Missing: '图表库暂不可用。',
            tipAcc: '正确率',
            tipLevel: '第 {n} 组',
            tipStage0: '第 0 阶 · 入门',
            tipClean: '一次全对',
            tipHints: '{n} 次提示',
            tipIndep: '独立完成: {n}%',
            tipPrompted: '{n} 题有提示',
            indepRate: '独立 {n}%',
            promptedSessions: '{n} 局含提示',
            legendPrompted: '含视觉提示引导',
            lvAbbr: '组',
            newLbl: '未开始',
            filterHint: '点击进度条可筛选左侧趋势图'
        }
    };

    function tx() {
        var lang = window.currentLang || 'en';
        return STR[lang] || STR.en;
    }

    function fmt(s, o) {
        return String(s).replace(/\{(\w+)\}/g, function(m, k) {
            return o && o[k] != null ? o[k] : m;
        });
    }

    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function getModuleTitle(modId) {
        var lang = window.currentLang || 'en';
        var T = (window.translations && (window.translations[lang] || window.translations.en)) || {};
        var md = window.subModulesData && window.subModulesData[modId];
        if (!md) return 'Module ' + modId;
        return T[md.titleKey] || md.title || ('Module ' + modId);
    }

    function getGameTitle(gameId) {
        if (window.msiGames && typeof window.msiGames.title === 'function') {
            return window.msiGames.title(gameId, true);
        }
        return gameId;
    }

    function loadQuizFallback() {
        try {
            var p = JSON.parse(localStorage.getItem('msiProgress') || '{}');
            return (p && p.quiz) || {};
        } catch (e) {
            return {};
        }
    }

    function filterMatchesGame(g, filter) {
        if (filter === 'all') return true;
        if (filter === '3-1a-match') return g.id === '3-1a-match';
        return String(g.module) === String(filter);
    }

    function filterMatchesEntry(entry, filter) {
        if (filter === 'all') return true;
        if (filter === '3-1a-match') return entry.id === '3-1a-match';
        return String(entry.mod) === String(filter);
    }

    function fmtTickDate(ts, sameDay) {
        var d = new Date(ts);
        if (isNaN(d.getTime())) return '';
        if (sameDay) {
            return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        }
        return (d.getMonth() + 1) + '/' + d.getDate();
    }

    function fmtFullTime(ts) {
        var d = new Date(ts);
        if (isNaN(d.getTime())) return '';
        return d.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ' · ' +
            d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    function ensureCard() {
        var portal = document.getElementById('parentPortal');
        if (!portal) return null;
        var ws = document.getElementById('portalWorkspace');
        var host = ws || portal;
        var card = document.getElementById('portalAnalyticsCard');
        if (!card) {
            card = document.createElement('section');
            card.id = 'portalAnalyticsCard';
            card.className = 'pr-card pa-card';
            card.setAttribute('aria-labelledby', 'paTitle');
            if (ws) ws.insertBefore(card, ws.firstChild);
            else portal.appendChild(card);
        }
        return card;
    }

    function computeScopeStats(allGames, allHistory, quizMap, filter) {
        var scopeGames = allGames.filter(function(g) { return filterMatchesGame(g, filter); });
        var scopedHist = allHistory.filter(function(h) { return filterMatchesEntry(h, filter); });
        scopedHist.sort(function(a, b) { return (a.t || 0) - (b.t || 0); });

        var plays = 0, mastered = 0, tiersDone = 0, stage0Done = 0, qa = 0, qc = 0;
        scopeGames.forEach(function(g) {
            var st = window.msiGames.stat(g.id);
            plays += st.plays || 0;
            if ((st.clean || 0) >= 2) mastered++;
            if (st.tiers && st.tiers[0]) stage0Done++;
            [1, 2, 3].forEach(function(lv) {
                if (st.tiers && st.tiers[lv]) tiersDone++;
            });
            var q = quizMap['g:' + g.id];
            if (q && q.a) { qa += q.a; qc += q.c; }
        });

        var avgAcc = null;
        var indepAvgAcc = null;
        if (scopedHist.length) {
            var sum = scopedHist.reduce(function(acc, e) { return acc + (Number(e.acc) || 0); }, 0);
            avgAcc = Math.round(sum / scopedHist.length);
            var indepSum = scopedHist.reduce(function(acc, e) {
                return acc + (e.independentAcc != null ? (Number(e.independentAcc) || 0) : (Number(e.acc) || 0));
            }, 0);
            indepAvgAcc = Math.round(indepSum / scopedHist.length);
        } else if (qa > 0) {
            avgAcc = Math.round(qc / qa * 100);
        }

        var trendDelta = null;
        if (scopedHist.length >= 2) {
            var split = Math.max(1, Math.floor(scopedHist.length / 2));
            var early = scopedHist.slice(0, split);
            var recent = scopedHist.slice(-Math.min(3, scopedHist.length - split));
            var eAvg = early.reduce(function(s, x) { return s + (Number(x.acc) || 0); }, 0) / early.length;
            var rAvg = recent.reduce(function(s, x) { return s + (Number(x.acc) || 0); }, 0) / recent.length;
            trendDelta = Math.round(rAvg - eAvg);
        }

        return {
            games: scopeGames,
            history: scopedHist,
            plays: plays,
            mastered: mastered,
            tiersDone: tiersDone,
            tiersTotal: scopeGames.length * 3,
            stage0Done: stage0Done,
            avgAcc: avgAcc,
            indepAvgAcc: indepAvgAcc,
            trendDelta: trendDelta,
            cleanCount: scopedHist.filter(function(h) { return !!h.clean; }).length,
            promptedRuns: scopedHist.filter(function(h) { return (Number(h.prompted) || 0) > 0; }).length
        };
    }

    function renderTrendChart(container, scopedStats, T) {
        container.innerHTML = '';
        var d3 = window.d3;
        if (!d3) {
            container.innerHTML = '<div class="pa-empty">' + esc(T.d3Missing) + '</div>';
            return;
        }

        var allPts = scopedStats.history;
        if (!allPts.length) {
            var legacyNote = scopedStats.plays > 0
                ? '<div class="pa-empty-legacy">' + esc(fmt(T.emptyLegacy, { n: scopedStats.plays })) + '</div>'
                : '';
            container.innerHTML =
                '<div class="pa-empty">' +
                '<div class="pa-empty-ico" aria-hidden="true">📈</div>' +
                '<div class="pa-empty-t">' + esc(T.emptyTitle) + '</div>' +
                '<div class="pa-empty-d">' + esc(T.emptyDesc) + '</div>' +
                legacyNote +
                '</div>';
            return;
        }

        var maxPts = 30;
        var pts = allPts.length > maxPts ? allPts.slice(-maxPts) : allPts.slice();
        var W = chartWidth(container, 560, 300), H = 248, m = { top: 20, right: 20, bottom: 38, left: 44 };
        var innerW = W - m.left - m.right;
        var innerH = H - m.top - m.bottom;

        var svgWrap = document.createElement('div');
        svgWrap.className = 'pa-svg-wrap';
        var tip = document.createElement('div');
        tip.className = 'pa-tip';
        tip.setAttribute('role', 'status');
        tip.hidden = true;
        svgWrap.appendChild(tip);
        container.appendChild(svgWrap);

        var svg = d3.select(svgWrap).insert('svg', '.pa-tip')
            .attr('class', 'pa-trend-svg')
            .attr('viewBox', '0 0 ' + W + ' ' + H)
            .attr('role', 'img')
            .attr('aria-label', T.chartTrendTitle);

        var g = svg.append('g').attr('transform', 'translate(' + m.left + ',' + m.top + ')');

        var x = d3.scaleLinear()
            .domain([0, Math.max(1, pts.length - 1)])
            .range(pts.length === 1 ? [innerW / 2, innerW / 2] : [6, innerW - 6]);
        var y = d3.scaleLinear().domain([0, 100]).range([innerH, 0]);

        // Horizontal gridlines
        [0, 25, 50, 75, 100].forEach(function(tick) {
            g.append('line')
                .attr('class', 'pa-grid')
                .attr('x1', 0).attr('x2', innerW)
                .attr('y1', y(tick)).attr('y2', y(tick));
        });

        // 80% target threshold line
        g.append('line')
            .attr('class', 'pa-target-line')
            .attr('x1', 0).attr('x2', innerW)
            .attr('y1', y(80)).attr('y2', y(80));
        g.append('text')
            .attr('class', 'pa-target-lbl')
            .attr('x', innerW - 2)
            .attr('y', y(80) - 5)
            .attr('text-anchor', 'end')
            .text(T.target80);

        // Axes
        var yAxis = d3.axisLeft(y)
            .tickValues([0, 25, 50, 75, 100])
            .tickFormat(function(d) { return d + '%'; })
            .tickSize(0)
            .tickPadding(8);
        g.append('g').attr('class', 'pa-axis pa-axis-y').call(yAxis).select('.domain').remove();

        var firstDay = new Date(pts[0].t || 0).toDateString();
        var sameDay = pts.every(function(p) { return new Date(p.t || 0).toDateString() === firstDay; });
        var tickIdx = pts.length <= 5
            ? pts.map(function(_, i) { return i; })
            : d3.ticks(0, pts.length - 1, 5).map(function(v) { return Math.round(v); })
                .filter(function(v, i, arr) { return arr.indexOf(v) === i; });

        var xAxis = d3.axisBottom(x)
            .tickValues(tickIdx)
            .tickFormat(function(i) {
                var item = pts[Math.round(i)];
                if (!item) return '';
                var lbl = fmtTickDate(item.t, sameDay);
                return lbl || ('#' + (Math.round(i) + 1));
            })
            .tickSize(0)
            .tickPadding(10);
        g.append('g')
            .attr('class', 'pa-axis pa-axis-x')
            .attr('transform', 'translate(0,' + innerH + ')')
            .call(xAxis)
            .select('.domain').attr('stroke', 'var(--nu-line)');

        var isEmotionOnly = activeFilter === '3-1a-match';
        var lineColor = isEmotionOnly ? '#2E7D32' : 'var(--nu-green)';
        var areaColor = isEmotionOnly ? 'rgba(46,125,50,0.13)' : 'rgba(var(--nu-main-rgb),0.14)';

        if (pts.length >= 2) {
            var area = d3.area()
                .x(function(_, i) { return x(i); })
                .y0(innerH)
                .y1(function(d) { return y(Math.max(0, Math.min(100, Number(d.acc) || 0))); })
                .curve(d3.curveMonotoneX);

            var line = d3.line()
                .x(function(_, i) { return x(i); })
                .y(function(d) { return y(Math.max(0, Math.min(100, Number(d.acc) || 0))); })
                .curve(d3.curveMonotoneX);

            g.append('path')
                .datum(pts)
                .attr('class', 'pa-area')
                .attr('fill', areaColor)
                .attr('d', area);

            g.append('path')
                .datum(pts)
                .attr('class', 'pa-line')
                .attr('fill', 'none')
                .attr('stroke', lineColor)
                .attr('stroke-width', 2.8)
                .attr('stroke-linecap', 'round')
                .attr('d', line);
        }

        function tierLabel(d) {
            return d.tier === 0 ? T.tipStage0 : fmt(T.tipLevel, { n: d.tier || 1 });
        }

        function showTip(ev, d, idx) {
            var cx = x(idx) + m.left;
            var cy = y(Math.max(0, Math.min(100, Number(d.acc) || 0))) + m.top;
            var leftPct = Math.max(12, Math.min(88, (cx / W) * 100));
            var topPct = Math.max(12, (cy / H) * 100);
            var status = d.clean ? ('✓ ' + T.tipClean) : fmt(T.tipHints, { n: d.wrong || 1 });
            var indepVal = d.independentAcc != null ? d.independentAcc : d.acc;
            var guideHtml = (Number(d.prompted) || 0) > 0
                ? ('<div class="pa-tip-indep">' + esc(fmt(T.tipIndep, { n: indepVal })) + ' · ' + esc(fmt(T.tipPrompted, { n: d.prompted })) + '</div>')
                : '';
            tip.innerHTML =
                '<div class="pa-tip-title">' + esc(getGameTitle(d.id)) + '</div>' +
                '<div class="pa-tip-meta">' + esc(tierLabel(d)) + ' · <b>' + esc(d.acc) + '%</b> · ' + esc(status) + '</div>' +
                guideHtml +
                '<div class="pa-tip-time">' + esc(fmtFullTime(d.t)) + '</div>';
            tip.style.left = leftPct + '%';
            tip.style.top = topPct + '%';
            tip.hidden = false;
        }
        function hideTip() { tip.hidden = true; }

        var ptGroups = g.selectAll('.pa-pt-group')
            .data(pts)
            .enter()
            .append('g')
            .attr('class', 'pa-pt-group')
            .attr('transform', function(d, i) {
                return 'translate(' + x(i) + ',' + y(Math.max(0, Math.min(100, Number(d.acc) || 0))) + ')';
            });

        ptGroups.append('circle')
            .attr('class', function(d) {
                return 'pa-dot' + (d.id === '3-1a-match' ? ' is-emotion' : '') + ((Number(d.prompted) || 0) > 0 ? ' is-prompted' : '');
            })
            .attr('r', function(d) { return d.id === '3-1a-match' ? 6.5 : 5; })
            .attr('fill', function(d) {
                if ((Number(d.prompted) || 0) > 0) return 'var(--nu-surface)';
                return d.id === '3-1a-match' ? '#2E7D32' : 'var(--nu-green)';
            })
            .attr('stroke', function(d) {
                if ((Number(d.prompted) || 0) > 0) return d.id === '3-1a-match' ? '#2E7D32' : 'var(--nu-green)';
                return 'var(--nu-surface)';
            })
            .attr('stroke-width', function(d) { return (Number(d.prompted) || 0) > 0 ? 2.8 : 2; });

        ptGroups.append('circle')
            .attr('class', 'pa-hit')
            .attr('r', 15)
            .attr('fill', 'transparent')
            .attr('tabindex', '0')
            .attr('role', 'button')
            .attr('aria-label', function(d) {
                var base = getGameTitle(d.id) + ', ' + tierLabel(d) + ', ' + d.acc + '%';
                if ((Number(d.prompted) || 0) > 0) {
                    var iv = d.independentAcc != null ? d.independentAcc : d.acc;
                    base += ', ' + fmt(T.tipIndep, { n: iv });
                }
                return base + ', ' + fmtFullTime(d.t);
            })
            .on('mouseenter', function(ev, d) {
                var idx = pts.indexOf(d);
                showTip(ev, d, idx);
            })
            .on('focus', function(ev, d) {
                var idx = pts.indexOf(d);
                showTip(ev, d, idx);
            })
            .on('click', function(ev, d) {
                var idx = pts.indexOf(d);
                showTip(ev, d, idx);
            })
            .on('mouseleave', hideTip)
            .on('blur', hideTip);

        // Footer note / legend
        var foot = document.createElement('div');
        foot.className = 'pa-chart-foot';
        if (activeFilter === 'all' || activeFilter === '3') {
            foot.innerHTML =
                '<span class="pa-leg"><i style="background:#2E7D32"></i>' + esc(T.legendEmotion) + '</span>' +
                '<span class="pa-leg"><i style="background:var(--nu-green)"></i>' + esc(T.legendOther) + '</span>';
        }
        if (pts.some(function(p) { return (Number(p.prompted) || 0) > 0; })) {
            foot.innerHTML += '<span class="pa-leg"><i class="is-ring"></i>' + esc(T.legendPrompted) + '</span>';
        }
        if (pts.length === 1) {
            foot.innerHTML += '<span class="pa-foot-note">' + esc(T.singlePointNote) + '</span>';
        } else if (allPts.length > maxPts) {
            foot.innerHTML += '<span class="pa-foot-note">' + esc(fmt(T.showingLast, { n: maxPts, t: allPts.length })) + '</span>';
        }
        if (foot.innerHTML) container.appendChild(foot);
    }

    function renderModuleBars(container, allGames, allHistory, quizMap, T) {
        container.innerHTML = '';
        var d3 = window.d3;
        if (!d3) return;

        var rows = [];
        var emStats = computeScopeStats(allGames, allHistory, quizMap, '3-1a-match');
        rows.push({
            filter: '3-1a-match',
            label: '😊 ' + T.emotionMatch,
            isEmotion: true,
            pct: emStats.tiersTotal ? Math.round(emStats.tiersDone / emStats.tiersTotal * 100) : 0,
            tiersDone: emStats.tiersDone,
            tiersTotal: emStats.tiersTotal,
            avgAcc: emStats.avgAcc,
            plays: emStats.plays
        });

        var narrowMod = chartWidth(container, 430, 300) < 390;
        [1, 2, 3, 4, 5].forEach(function(mId) {
            var ms = computeScopeStats(allGames, allHistory, quizMap, String(mId));
            var full = getModuleTitle(mId);
            var shortLen = narrowMod ? 9 : 17;
            var shortName = full.length > shortLen + 1 ? full.slice(0, shortLen).trim() + '…' : full;
            rows.push({
                filter: String(mId),
                label: fmt(T.modShort, { n: mId }) + ' · ' + shortName,
                fullLabel: fmt(T.modLabel, { n: mId, name: full }),
                isEmotion: false,
                pct: ms.tiersTotal ? Math.round(ms.tiersDone / ms.tiersTotal * 100) : 0,
                tiersDone: ms.tiersDone,
                tiersTotal: ms.tiersTotal,
                avgAcc: ms.avgAcc,
                plays: ms.plays
            });
        });

        var W = chartWidth(container, 430, 300), H = 248, m = narrowMod ? { top: 8, right: 66, bottom: 10, left: 106 } : { top: 8, right: 98, bottom: 10, left: 146 };
        var innerW = W - m.left - m.right;
        var innerH = H - m.top - m.bottom;

        var svg = d3.select(container).append('svg')
            .attr('class', 'pa-mod-svg')
            .attr('viewBox', '0 0 ' + W + ' ' + H)
            .attr('role', 'img')
            .attr('aria-label', T.chartModTitle);

        var g = svg.append('g').attr('transform', 'translate(' + m.left + ',' + m.top + ')');

        var y = d3.scaleBand()
            .domain(rows.map(function(r) { return r.filter; }))
            .range([0, innerH])
            .padding(0.28);

        var x = d3.scaleLinear().domain([0, 100]).range([0, innerW]);

        var rowGroups = g.selectAll('.pa-mod-row')
            .data(rows)
            .enter()
            .append('g')
            .attr('class', function(d) {
                return 'pa-mod-row' + (activeFilter === d.filter ? ' is-selected' : '') + (d.isEmotion ? ' is-emotion' : '');
            })
            .attr('transform', function(d) { return 'translate(0,' + y(d.filter) + ')'; })
            .attr('tabindex', '0')
            .attr('role', 'button')
            .attr('aria-label', function(d) {
                return (d.fullLabel || d.label) + ': ' + d.tiersDone + '/' + d.tiersTotal + ' ' + T.lvAbbr +
                    (d.avgAcc !== null ? ', ' + d.avgAcc + '%' : '');
            })
            .style('cursor', 'pointer')
            .on('click', function(_, d) {
                activeFilter = (activeFilter === d.filter) ? 'all' : d.filter;
                renderPortalAnalytics();
            })
            .on('keydown', function(ev, d) {
                if (ev.key === 'Enter' || ev.key === ' ') {
                    ev.preventDefault();
                    activeFilter = (activeFilter === d.filter) ? 'all' : d.filter;
                    renderPortalAnalytics();
                }
            });

        // Row label on left
        rowGroups.append('text')
            .attr('class', 'pa-mod-lbl')
            .attr('x', -10)
            .attr('y', y.bandwidth() / 2)
            .attr('dy', '0.35em')
            .attr('text-anchor', 'end')
            .text(function(d) { return d.label; });

        // Track background
        rowGroups.append('rect')
            .attr('class', 'pa-bar-track')
            .attr('x', 0)
            .attr('y', 0)
            .attr('width', innerW)
            .attr('height', y.bandwidth())
            .attr('rx', 7)
            .attr('fill', function(d) { return activeFilter === d.filter ? 'var(--nu-accent)' : 'var(--nu-soft)'; })
            .attr('stroke', function(d) { return activeFilter === d.filter ? 'var(--nu-green)' : 'var(--nu-line)'; })
            .attr('stroke-width', function(d) { return activeFilter === d.filter ? 1.8 : 1; });

        // Filled bar
        rowGroups.append('rect')
            .attr('class', 'pa-bar')
            .attr('x', 0)
            .attr('y', 0)
            .attr('width', function(d) {
                if (d.pct > 0) return Math.max(8, x(d.pct));
                return d.plays > 0 ? 5 : 0;
            })
            .attr('height', y.bandwidth())
            .attr('rx', 7)
            .attr('fill', function(d) { return d.isEmotion ? '#2E7D32' : 'var(--nu-green)'; });

        // Right-side summary value
        rowGroups.append('text')
            .attr('class', 'pa-mod-val')
            .attr('x', innerW + 8)
            .attr('y', y.bandwidth() / 2)
            .attr('dy', '0.35em')
            .text(function(d) {
                if (!d.plays && d.avgAcc === null) return T.newLbl;
                var txt = d.tiersDone + '/' + d.tiersTotal + ' ' + T.lvAbbr;
                if (d.avgAcc !== null) txt += ' · ' + d.avgAcc + '%';
                return txt;
            });

        var hint = document.createElement('div');
        hint.className = 'pa-chart-foot';
        hint.innerHTML = '<span class="pa-foot-note">' + esc(T.filterHint) + '</span>';
        container.appendChild(hint);
    }

    // Draw charts at the width they are shown, so labels keep their real size on phones
    function chartWidth(el, maxW, minW) {
        var cw = 0;
        try { cw = el.getBoundingClientRect().width || el.clientWidth || 0; } catch (e) {}
        if (!cw) cw = maxW;
        return Math.round(Math.max(minW, Math.min(maxW, cw)));
    }
    var lastCardW = 0, roTimer = null, ro = null;
    function watchCardWidth(card) {
        if (ro || typeof ResizeObserver !== 'function') return;
        ro = new ResizeObserver(function() {
            var w = card.getBoundingClientRect().width;
            if (!w || Math.abs(w - lastCardW) < 24) return;
            clearTimeout(roTimer);
            roTimer = setTimeout(function() { renderPortalAnalytics(); }, 180);
        });
        ro.observe(card);
    }

    function renderPortalAnalytics() {
        var card = ensureCard();
        if (!card) return;
        lastCardW = card.getBoundingClientRect().width;
        watchCardWidth(card);
        var T = tx();
        var gamesApi = window.msiGames;
        var allGames = (gamesApi && gamesApi.games) ? gamesApi.games : [];
        var allHistory = (gamesApi && typeof gamesApi.history === 'function') ? gamesApi.history() : [];
        var quizMap = loadQuizFallback();

        var emStats = computeScopeStats(allGames, allHistory, quizMap, '3-1a-match');
        var scopeStats = computeScopeStats(allGames, allHistory, quizMap, activeFilter);

        var tabs = [
            { id: 'all', label: T.allGames, aria: T.allGames },
            { id: '3-1a-match', label: '😊 ' + T.emotionMatch, aria: T.emotionMatch }
        ];
        [1, 2, 3, 4, 5].forEach(function(mId) {
            tabs.push({
                id: String(mId),
                label: fmt(T.modShort, { n: mId }),
                aria: fmt(T.modLabel, { n: mId, name: getModuleTitle(mId) })
            });
        });

        var tabsHtml = tabs.map(function(tb) {
            var pressed = activeFilter === tb.id ? 'true' : 'false';
            return '<button type="button" class="pa-tab" data-filter="' + esc(tb.id) + '" aria-pressed="' + pressed + '" title="' + esc(tb.aria) + '" aria-label="' + esc(tb.aria) + '">' + esc(tb.label) + '</button>';
        }).join('');

        var emSub = emStats.history.length
            ? (emStats.avgAcc + '% · ' + fmt(T.runsCount, { n: emStats.history.length }))
            : (emStats.plays > 0 ? fmt(T.runsCount, { n: emStats.plays }) : T.readyPlay);

        var extraLegacy = Math.max(0, scopeStats.plays - scopeStats.history.length);
        var sessSub = extraLegacy > 0
            ? fmt(T.prevPlays, { n: extraLegacy })
            : fmt(T.cleanRuns, { n: scopeStats.cleanCount });
        if (scopeStats.promptedRuns > 0) {
            sessSub += ' · ' + fmt(T.promptedSessions, { n: scopeStats.promptedRuns });
        }

        var accVal = scopeStats.avgAcc === null ? '—' : (scopeStats.avgAcc + '%');
        var accSub = T.firstTryRate;
        var accCls = '';
        if (scopeStats.trendDelta !== null) {
            if (scopeStats.trendDelta > 0) { accSub = fmt(T.trendUp, { n: scopeStats.trendDelta }); accCls = ' is-up'; }
            else if (scopeStats.trendDelta < 0) { accSub = fmt(T.trendDown, { n: scopeStats.trendDelta }); accCls = ' is-down'; }
            else { accSub = T.trendFlat; }
        }
        var indepBadge = (scopeStats.indepAvgAcc !== null && scopeStats.promptedRuns > 0)
            ? (' <span class="pa-indep-pill">' + esc(fmt(T.indepRate, { n: scopeStats.indepAvgAcc })) + '</span>')
            : '';

        var masteredSub = fmt(T.levelsFrac, { done: scopeStats.tiersDone, total: scopeStats.tiersTotal });
        if (scopeStats.stage0Done > 0) {
            masteredSub += ' · +' + scopeStats.stage0Done + ' ' + T.tipStage0;
        }

        card.innerHTML =
            '<div class="pa-head">' +
            '  <div><h2 id="paTitle" class="pr-h2">📈 ' + esc(T.title) + '</h2><p class="pa-sub">' + esc(T.sub) + '</p></div>' +
            '  <div class="pa-tabs" role="group" aria-label="' + esc(T.title) + '">' + tabsHtml + '</div>' +
            '</div>' +
            '<div class="pa-kpis">' +
            '  <div class="pa-kpi is-em"><div class="pa-kpi-l">' + esc(T.kpiEmotion) + '</div><div class="pa-kpi-v">' + esc(fmt(T.levelsOf3, { n: emStats.tiersDone })) + '</div><div class="pa-kpi-s">' + esc(emSub) + '</div></div>' +
            '  <div class="pa-kpi"><div class="pa-kpi-l">' + esc(T.kpiSessions) + '</div><div class="pa-kpi-v">' + esc(scopeStats.history.length) + '</div><div class="pa-kpi-s">' + esc(sessSub) + '</div></div>' +
            '  <div class="pa-kpi"><div class="pa-kpi-l">' + esc(T.kpiAccuracy) + '</div><div class="pa-kpi-v">' + esc(accVal) + indepBadge + '</div><div class="pa-kpi-s' + accCls + '">' + esc(accSub) + '</div></div>' +
            '  <div class="pa-kpi"><div class="pa-kpi-l">' + esc(T.kpiMastered) + '</div><div class="pa-kpi-v">' + esc(scopeStats.mastered + ' / ' + scopeStats.games.length) + '</div><div class="pa-kpi-s">' + esc(masteredSub) + '</div></div>' +
            '</div>' +
            '<div class="pa-charts">' +
            '  <div class="pa-panel"><h3 class="pa-panel-h">' + esc(T.chartTrendTitle) + '</h3><div id="paTrendHost" class="pa-chart-host"></div></div>' +
            '  <div class="pa-panel"><h3 class="pa-panel-h">' + esc(T.chartModTitle) + '</h3><div id="paModHost" class="pa-chart-host"></div></div>' +
            '</div>';

        card.querySelectorAll('.pa-tab').forEach(function(btn) {
            btn.onclick = function() {
                activeFilter = btn.getAttribute('data-filter') || 'all';
                renderPortalAnalytics();
            };
        });

        renderTrendChart(document.getElementById('paTrendHost'), scopeStats, T);
        renderModuleBars(document.getElementById('paModHost'), allGames, allHistory, quizMap, T);
    }

    window.msiRenderPortalAnalytics = renderPortalAnalytics;

    var origShow = window.showPage;
    if (typeof origShow === 'function') {
        window.showPage = function(pageId) {
            var res = origShow.apply(this, arguments);
            if (pageId === 'parentPortal') renderPortalAnalytics();
            return res;
        };
    }

    var origLang = window.updateLanguage;
    if (typeof origLang === 'function') {
        window.updateLanguage = function() {
            var res = origLang.apply(this, arguments);
            var portal = document.getElementById('parentPortal');
            if ((portal && portal.style.display && portal.style.display !== 'none') || document.getElementById('portalAnalyticsCard')) {
                renderPortalAnalytics();
            }
            return res;
        };
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', renderPortalAnalytics);
    } else {
        renderPortalAnalytics();
    }
})();
