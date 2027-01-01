(() => {
  'use strict';

  const DAY = 86_400_000;
  const LIVE_REFRESH_MS = 60_000;
  const BTC_PRICE_COLOR = '#f6f7ff';
  const API = 'https://data-api.binance.vision/api/v3';
  const STABLE = new Set(('USDT USDC FDUSD USD1 U RLUSD USDS TUSD USDP BUSD DAI USDE USDD ' +
    'USDG USDH PYUSD XUSD BFUSD RWUSD USTC GUSD FRAX USDF USD0 USDY LUSD SUSD GHO VAI ' +
    'USDX USDTB USDR EURC EURI AEUR EURT EURS EURCV KGST IDRT BIDR JPYC A7A5 ' +
    'SUSDE SUSDS USDJ FDUSDY USAT').split(' '));
  const FIAT = new Set(('EUR USD TRY IDR JPY BRL THB MXN ARS AED COP KZT ZAR AUD GBP ' +
    'CAD CHF NOK SEK PLN CZK DKK UAH RON RUB NGN INR NZD SGD HKD CNY CNH KRW TWD ' +
    'VND PHP MYR BHD OMR QAR SAR PEN CLP BOB UYU ILS').split(' '));
  const BRIDGES = new Set([...STABLE, 'BTC', 'ETH', 'BNB', 'SOL']);
  const NATIVE_INTERVALS = new Set(['1m', '5m', '15m', '1h', '4h', '12h', '1d', '3d', '1w', '1M']);
  const COMPOSITE_INTERVALS = {
    '4d': { source: '1d', factor: 4, duration: 4 * DAY, anchor: 0 },
    '2w': { source: '1w', factor: 2, duration: 14 * DAY, anchor: Date.UTC(1970, 0, 5) }
  };
  const SERIES = [
    { key: 'btc', label: 'BTC / stablecoin & fiat', line: '#ffd078', fill: 'rgba(239,165,47,.65)' },
    { key: 'alt', label: 'Alt / stablecoin & fiat', line: '#62d9bd', fill: 'rgba(39,180,146,.64)' },
    { key: 'cross', label: 'Coin / coin', line: '#a5b9ff', fill: 'rgba(103,132,229,.63)' }
  ];
  const isMoney = asset => STABLE.has(asset) || FIAT.has(asset);
  const formatNumber = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 });
  const formatPrice = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 });
  const formatPercent = new Intl.NumberFormat('vi-VN', { style: 'percent', maximumFractionDigits: 2 });
  const formatShort = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 2 });
  const dayText = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit' });
  const fullDayText = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const clockText = new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

  function formatTimeRange(start, end) {
    const startDay = fullDayText.format(start), endDay = fullDayText.format(end);
    const startClock = clockText.format(start), endClock = clockText.format(end);
    return startDay === endDay ? startClock + ' – ' + endClock + ' ' + startDay :
      startClock + ' ' + startDay + ' – ' + endClock + ' ' + endDay;
  }

  function classifyPair(base, quote) {
    const baseMoney = isMoney(base), quoteMoney = isMoney(quote);
    if (baseMoney && quoteMoney) return 'excluded';
    if (!baseMoney && !quoteMoney) return 'cross';
    return (baseMoney ? quote : base) === 'BTC' ? 'btc' : 'alt';
  }

  // Use exchange-reported closes for the same candle, including unchanged
  // closes on candles with no trades. Missing closes provide no price edge.
  function makeRates(markets) {
    const graph = new Map();
    function add(from, to, price, direct) {
      if (!graph.has(from)) graph.set(from, new Map());
      const edges = graph.get(from);
      if (!edges.has(to) || direct) edges.set(to, price);
    }
    for (const row of markets) {
      if (!(row.close > 0)) continue;
      add(row.base, row.quote, row.close, true);
      add(row.quote, row.base, 1 / row.close, false);
    }
    const memo = new Map([['USDT', 1]]);
    return asset => {
      if (memo.has(asset)) return memo.get(asset);
      const queue = [{ asset, value: 1, hops: 0 }], seen = new Set([asset]);
      for (let i = 0; i < queue.length; i++) {
        const current = queue[i], edges = graph.get(current.asset);
        if (edges?.has('USDT')) {
          const rate = current.value * edges.get('USDT');
          memo.set(asset, rate);
          return rate;
        }
        if (!edges || current.hops >= 2) continue;
        for (const [next, value] of [...edges].sort(([a], [b]) => a.localeCompare(b))) {
          if (!BRIDGES.has(next) || seen.has(next)) continue;
          seen.add(next);
          queue.push({ asset: next, value: current.value * value, hops: current.hops + 1 });
        }
      }
      memo.set(asset, null);
      return null;
    };
  }

  function summarizeCandle(slot, bucket) {
    const rateOf = makeRates(bucket.prices);
    const row = { time: slot.time, end: slot.end, btc: 0, alt: 0, cross: 0, excluded: 0, pairs: 0, missingRates: {}, excludedUnpriced: 0 };
    for (const [group, quotes] of Object.entries(bucket.volume)) {
      for (const [quote, { amount, pairs }] of quotes) {
        const rate = rateOf(quote);
        if (rate === null) {
          if (group === 'excluded') row.excludedUnpriced += pairs;
          else row.missingRates[quote] = (row.missingRates[quote] || 0) + pairs;
          continue;
        }
        row[group] += amount * rate;
        if (group !== 'excluded') row.pairs += pairs;
      }
    }
    row.total = row.btc + row.alt + row.cross;
    return row;
  }

  async function request(path, signal, params) {
    const url = API + path + (params ? '?' + new URLSearchParams(params) : '');
    const deadline = AbortSignal.any([signal, AbortSignal.timeout(18000)]);
    const result = await fetch(url, { credentials: 'omit', signal: deadline });
    if (result.status === 429 || result.status === 418) {
      const raw = result.headers.get('retry-after');
      const seconds = raw === null ? NaN : Number(raw);
      const date = Date.parse(raw);
      const duration = Number.isFinite(seconds) ? seconds * 1000 : Number.isFinite(date) ? date - Date.now() : 60000;
      const error = new Error('Binance đang giới hạn lượt gọi. Thử lại sau khi hết thời gian chờ.');
      error.retryAt = Date.now() + Math.max(1000, duration);
      throw error;
    }
    if (!result.ok) throw new Error('Binance HTTP ' + result.status);
    return result.json();
  }

  function parseCandles(raw) {
    if (!Array.isArray(raw)) throw new Error('Dữ liệu nến không hợp lệ.');
    let previous = -1;
    return raw.map(candle => {
      const time = Number(candle[0]), end = Number(candle[6]), close = Number(candle[4]), volume = Number(candle[7]);
      if (!Number.isSafeInteger(time) || !Number.isSafeInteger(end) || end < time ||
          !Number.isFinite(close) || close < 0 || !Number.isFinite(volume) || volume < 0 ||
          time <= previous) throw new Error('Dữ liệu nến không hợp lệ.');
      previous = time;
      return { time, end, close, volume };
    });
  }

  function buildPlan(interval, count, candles, start, end, includeOpen = false) {
    const spec = COMPOSITE_INTERVALS[interval] || { source: interval, factor: 1 };
    const candidates = [];
    let current;
    for (const candle of candles) {
      if (candle.time >= end || (start !== undefined && candle.time < start)) continue;
      const time = spec.factor === 1 ? candle.time :
        spec.anchor + Math.floor((candle.time - spec.anchor) / spec.duration) * spec.duration;
      if (current?.time !== time) {
        current = { time, end: spec.factor === 1 ? candle.end : time + spec.duration - 1, children: [] };
        candidates.push(current);
      }
      current.children.push(candle);
    }
    const contiguous = candidates.filter(({ time, children }) => children[0].time === time &&
      children.every((child, index) => index === 0 || children[index - 1].end + 1 === child.time));
    const complete = contiguous.filter(({ end: close, children }) =>
      close < end && children.length === spec.factor && children.at(-1).end === close);
    const slots = start === undefined ? complete.slice(-count) : complete.slice(0, count);
    const running = includeOpen ? contiguous.find(slot => slot.end >= end && slot.children.at(-1).end >= end) : null;
    if (!slots.length && !includeOpen) throw new Error('Khoảng đã chọn không có nến đóng trọn vẹn.');
    return { interval, source: spec.source, slots, openSlot: running ? { ...running, open: true } : null };
  }

  function makeBatches(slots) {
    const batches = [];
    let batch;
    slots.forEach((slot, index) => {
      if (!batch || batch.lookup.size + slot.children.length > 1000 || batch.endTime + 1 !== slot.time) {
        batch = { startTime: slot.time, endTime: slot.end, lookup: new Map(), limit: 0 };
        batches.push(batch);
      }
      slot.children.forEach((child, childIndex) => batch.lookup.set(child.time, {
        index, end: child.end, last: childIndex === slot.children.length - 1
      }));
      batch.endTime = slot.children.at(-1).end;
      batch.limit = batch.lookup.size;
    });
    return batches;
  }

  function canReuseRow(row) {
    return !row.open && row.total > 0;
  }

  function hasBtcPrice(row) {
    return Number.isFinite(row.btcClose) && row.btcClose > 0;
  }

  function withBtcClose(row, slot) {
    const btcClose = slot.children.at(-1)?.close;
    return row.time === slot.time && row.end === slot.end && btcClose > 0 && row.btcClose !== btcClose ?
      { ...row, btcClose } : row;
  }

  function splitPlan(plan, datasets) {
    const reused = new Map();
    for (const data of datasets) {
      if (!data || data.interval !== plan.interval || data.failed.length) continue;
      for (const row of data.rows) {
        if (canReuseRow(row) && !reused.has(row.time)) reused.set(row.time, row);
      }
    }
    const slots = plan.slots.filter(slot => reused.get(slot.time)?.end !== slot.end);
    return { reused, slots };
  }

  async function referencePlan({ interval, count, range, includeOpen = false, prior = [] }, signal, fetchData = request) {
    if (!NATIVE_INTERVALS.has(interval) && !Object.hasOwn(COMPOSITE_INTERVALS, interval))
      throw new Error('Khung nến Spot không hợp lệ.');
    if (!Number.isInteger(count) || count < 1 || count > 1000) throw new Error('Số nến Spot không hợp lệ.');
    const { serverTime } = await fetchData('/time', signal);
    if (!Number.isSafeInteger(serverTime)) throw new Error('Không đọc được giờ Binance.');
    const start = range.startTime, end = Math.min(serverTime, range.endTime ?? Infinity);
    const spec = COMPOSITE_INTERVALS[interval] || { source: interval, factor: 1 };
    const required = count * spec.factor + spec.factor;
    let since;
    const last = prior.at(-1);
    if (includeOpen && last) {
      const next = last.end + 1;
      const minimumDuration = interval === '1M' ? 28 * DAY : next - last.time;
      if (end > next && end < next + count * minimumDuration) since = next;
    }
    async function read(referenceStart) {
      let cursor = referenceStart, until = end - 1, candles = [];
      while (candles.length < required && (cursor === undefined || cursor <= until)) {
        const limit = Math.min(1000, required - candles.length);
        const params = { symbol: 'BTCUSDT', interval: spec.source, limit, endTime: until };
        if (cursor !== undefined) params.startTime = cursor;
        const page = parseCandles(await fetchData('/klines', signal, params));
        if (!page.length) break;
        if (cursor !== undefined) {
          candles.push(...page);
          cursor = page.at(-1).time + 1;
        } else {
          candles = page.concat(candles);
          until = page[0].time - 1;
        }
        if (page.length < limit) break;
      }
      return buildPlan(interval, count, candles, start, end, includeOpen);
    }
    let plan = await read(since ?? start), baseline = [];
    if (since !== undefined) {
      const forward = plan.openSlot ? [...plan.slots, plan.openSlot] : plan.slots;
      if (forward.every((slot, index) => slot.time === (index === 0 ? since : forward[index - 1].end + 1))) {
        baseline = prior;
      } else {
        plan = await read(start);
      }
    }
    if (includeOpen && !plan.openSlot) throw new Error('Binance chưa trả dữ liệu nến đang chạy. Sẽ thử lại.');
    return { ...plan, baseline };
  }

  function addPairCandles(raw, lookup, totals) {
    for (const candle of parseCandles(raw)) {
      const slot = lookup.get(candle.time);
      if (!slot || candle.end !== slot.end) continue;
      if (!totals.has(slot.index)) totals.set(slot.index, { volume: 0, close: 0 });
      const row = totals.get(slot.index);
      row.volume += candle.volume;
      if (slot.last) row.close = candle.close;
    }
  }

  async function collect(plan, signal, onProgress, fetchData = request) {
    const batches = makeBatches(plan.slots);
    const { symbols } = await fetchData('/exchangeInfo', signal);
    if (!Array.isArray(symbols)) throw new Error('Không đọc được danh sách cặp Spot.');
    const pairs = [...new Map(symbols.filter(pair => pair.status === 'TRADING' && pair.isSpotTradingAllowed)
      .map(pair => [pair.symbol, pair])).values()].sort((a, b) => a.symbol.localeCompare(b.symbol));
    if (!pairs.some(pair => pair.symbol === 'BTCUSDT')) throw new Error('Danh sách Spot thiếu BTC/USDT.');
    const pricingAssets = new Set([...pairs.map(pair => pair.quoteAsset), ...BRIDGES]);
    const buckets = plan.slots.map(() => ({
      prices: [], volume: { btc: new Map(), alt: new Map(), cross: new Map(), excluded: new Map() }
    }));
    const failed = [], openIndex = plan.slots.findIndex(slot => slot.open);
    let cursor = 0, done = 0, nextRequest = 0, halted;
    onProgress(done, pairs.length);
    async function worker() {
      while (!signal.aborted && !halted && cursor < pairs.length) {
        const pair = pairs[cursor++];
        const totals = new Map();
        try {
          for (const batch of batches) {
            const scheduled = Math.max(nextRequest, Date.now());
            nextRequest = scheduled + 32;
            await new Promise(resolve => setTimeout(resolve, Math.max(0, scheduled - Date.now())));
            if (signal.aborted || halted) return;
            const raw = await fetchData('/klines', signal, {
              symbol: pair.symbol, interval: plan.source, startTime: batch.startTime, endTime: batch.endTime, limit: batch.limit
            });
            addPairCandles(raw, batch.lookup, totals);
          }
          if (pair.symbol === 'BTCUSDT' && openIndex !== -1 && !totals.has(openIndex))
            throw new Error('Thiếu dữ liệu nến đang chạy của BTC/USDT.');
          const base = pair.baseAsset, quote = pair.quoteAsset;
          const group = classifyPair(base, quote);
          const useForPrice = pricingAssets.has(base) && pricingAssets.has(quote);
          for (const [index, { volume, close }] of totals) {
            const bucket = buckets[index];
            if (useForPrice && close > 0) bucket.prices.push({ base, quote, close });
            if (!(volume > 0)) continue;
            const quotes = bucket.volume[group];
            if (!quotes.has(quote)) quotes.set(quote, { amount: 0, pairs: 0 });
            const aggregate = quotes.get(quote);
            aggregate.amount += volume;
            aggregate.pairs++;
          }
        } catch (error) {
          if (signal.aborted) return;
          if (error.retryAt) halted = error;
          failed.push(pair.symbol);
        }
        done++;
        if (done % 25 === 0 || done === pairs.length) onProgress(done, pairs.length);
      }
    }
    await Promise.all(Array.from({ length: 12 }, worker));
    signal.throwIfAborted();
    if (halted) throw halted;
    if (failed.length === pairs.length) throw new Error('Không tải được dữ liệu nến từ Binance.');
    return {
      interval: plan.interval, totalPairs: pairs.length, failed: failed.sort(), savedAt: Date.now(),
      rows: buckets.map((bucket, i) => {
        const slot = plan.slots[i], row = summarizeCandle(slot, bucket);
        return slot.open ? { ...row, open: true } : row;
      })
    };
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { classifyPair, makeRates, buildPlan, makeBatches, splitPlan, referencePlan, collect, formatTimeRange, withBtcClose };
    return;
  }

  const byId = id => document.getElementById(id);
  const panel = byId('spotVolume'), canvas = byId('spotVolumeCanvas');
  const button = byId('spotVolumeLoad'), cancel = byId('spotVolumeCancel');
  const timeframe = byId('intervalSelect'), limit = byId('limitSelect'), rangeMode = byId('rangeMode');
  const liveToggle = byId('liveToggle');
  const mode = byId('spotVolumeMode');
  const priceValue = byId('spotVolumeBtcPrice'), priceKind = byId('spotVolumeBtcPriceKind');
  const volumeAxis = byId('spotVolumeVolumeAxis');
  const status = byId('spotVolumeStatus'), detail = byId('spotVolumeDetail');
  const chart = byId('spotVolumePlot');
  const navigation = byId('spotVolumeNavigation');
  const zoomIn = byId('spotVolumeZoomIn'), zoomOut = byId('spotVolumeZoomOut');
  const zoomReset = byId('spotVolumeZoomReset');
  let current, controller, selected = 0, retryAt = 0, nextCheckAt = 0, plot, drag;
  let guideY = null, hoverFrame = 0;
  let view = { count: 0, end: 0 };

  function intervalLabel(value) {
    return [...timeframe.options].find(option => option.value === value)?.textContent || value;
  }
  function selectionText() {
    const history = rangeMode.value === 'history';
    byId('spotVolumeSelection').textContent = intervalLabel(timeframe.value) +
      ' · tối đa ' + formatNumber.format(Number(limit.value)) + ' nến đã đóng · ' +
      (history ? 'Khoảng lịch sử ở trên' :
        liveToggle.checked ? 'Mới nhất · Cập nhật nến đang chạy khoảng mỗi phút' : 'Mới nhất');
  }

  // A completed aggregate is small enough to persist without storing thousands of candles.
  const cachePrefix = 'flowLensSpotVolume:v2:';
  const cacheKey = plan => cachePrefix + [
    plan.interval, plan.slots[0].time, plan.slots.at(-1).end, plan.slots.length
  ].join(':');
  const latestKey = interval => cachePrefix + interval + ':latest';
  function readCache(key, maxAge = 12 * 3600000) {
    try {
      const cached = JSON.parse(localStorage.getItem(key));
      if (cached?.rows.length && Date.now() - cached.savedAt < maxAge) return cached;
    } catch {}
    return null;
  }
  function readLatest(interval) {
    return readCache(latestKey(interval), Infinity);
  }
  function readRecent(interval) {
    try {
      const prefix = cachePrefix + interval + ':';
      return Object.keys(localStorage).filter(key => key.startsWith(prefix) && key !== latestKey(interval))
        .map(key => readCache(key)).filter(Boolean).sort((a, b) => b.savedAt - a.savedAt);
    } catch { return []; }
  }
  function saveCache(key, data) {
    try {
      const entries = Object.keys(localStorage).filter(item => item.startsWith(cachePrefix) && item !== key)
        .sort((a, b) => (readCache(a, Infinity)?.savedAt || 0) - (readCache(b, Infinity)?.savedAt || 0));
      entries.slice(0, Math.max(0, entries.length - 5)).forEach(item => localStorage.removeItem(item));
      localStorage.setItem(key, JSON.stringify(data));
    } catch {}
  }

  function refreshDetail() {
    const row = current.rows[selected];
    byId('spotVolumeDate').textContent = formatTimeRange(row.time, row.end + 1) + (row.open ? ' · Tạm tính' : '');
    priceValue.textContent = hasBtcPrice(row) ? formatPrice.format(row.btcClose) + ' USDT' : '—';
    priceKind.textContent = row.open ? 'Giá tạm tính' : 'Giá đóng nến';
    for (const { key } of SERIES) {
      byId('spotVolume-' + key).textContent = row.pairs ? formatNumber.format(row[key]) + ' USDT' : '—';
      byId('spotVolume-' + key + '-share').textContent = row.total ? formatPercent.format(row[key] / row.total) : '—';
    }
    byId('spotVolumeTotal').textContent = row.pairs ? formatNumber.format(row.total) + ' USDT' : '—';
    const gaps = Object.entries(row.missingRates).map(([asset, count]) => asset + ' (' + count + ')');
    let note = row.pairs + ' cặp có giao dịch đã quy đổi';
    if (row.excluded) note += ' · ' + formatNumber.format(row.excluded) + ' USDT từ stablecoin/fiat bị loại';
    if (row.excludedUnpriced) note += ' · ' + row.excludedUnpriced + ' cặp stablecoin/fiat bị loại thiếu giá quy đổi';
    if (gaps.length) note += ' · Thiếu giá quy đổi cho ' + gaps.join(', ');
    byId('spotVolumeDayNote').textContent = note;
  }

  function drawBtcPrice(ctx, rows, active, x, y) {
    ctx.beginPath();
    let connected = false;
    rows.forEach((row, index) => {
      const priced = hasBtcPrice(row);
      if (priced) {
        if (connected) ctx.lineTo(x(index), y(row.btcClose));
        else ctx.moveTo(x(index), y(row.btcClose));
      }
      connected = priced;
    });
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.strokeStyle = '#091518';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.strokeStyle = BTC_PRICE_COLOR;
    ctx.lineWidth = 1.7;
    ctx.stroke();
    ctx.lineWidth = 1;
    if (hasBtcPrice(rows[active])) {
      ctx.fillStyle = BTC_PRICE_COLOR;
      ctx.beginPath();
      ctx.arc(x(active), y(rows[active].btcClose), 3, 0, 2 * Math.PI);
      ctx.fill();
    }
  }

  function draw() {
    if (!current || panel.hidden) return;
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const w = box.width, h = box.height, dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const start = view.end - view.count;
    const percent = mode.value === 'share', rows = current.rows.slice(start, view.end);
    const max = percent ? 100 : Math.max(1, ...rows.map(row => row.total)) * 1.06;
    const prices = rows.filter(hasBtcPrice).map(row => row.btcClose);
    const low = prices.length ? Math.min(...prices) : 0, high = prices.length ? Math.max(...prices) : 0;
    const padding = high > low ? Math.max(.02, (high - low) * .1) : Math.max(.02, high * .0005);
    const minPrice = Math.max(0, low - padding), maxPrice = high + padding;
    const priceTickFormat = maxPrice - minPrice < 8 ? formatPrice : formatNumber;
    const priceTicks = Array.from({ length: 5 }, (_, i) => priceTickFormat.format(minPrice + i * (maxPrice - minPrice) / 4));
    ctx.font = '12px system-ui, sans-serif';
    const priceLabelWidth = prices.length ? Math.max(...priceTicks.map(tick => ctx.measureText(tick).width)) : 0;
    const left = Math.ceil(priceLabelWidth) + 14, right = w - 63, top = 16, bottom = h - 28;
    const x = i => left + i * (right - left) / Math.max(1, rows.length - 1);
    const y = value => bottom - value * (bottom - top) / max;
    plot = { left, right, top, bottom };
    for (let i = 0; i <= 4; i++) {
      const level = i * max / 4, yy = y(level);
      ctx.strokeStyle = '#26383e';
      ctx.beginPath(); ctx.moveTo(left, yy); ctx.lineTo(right, yy); ctx.stroke();
      ctx.fillStyle = '#f5f8fa';
      ctx.fillText(percent ? level + '%' : formatShort.format(level), right + 7, yy + 4);
      if (prices.length) {
        ctx.fillStyle = BTC_PRICE_COLOR;
        ctx.textAlign = 'right';
        ctx.fillText(priceTicks[i], left - 7, yy + 4);
        ctx.textAlign = 'left';
      }
    }
    const chunks = [];
    rows.forEach((row, index) => {
      if (row.total && (!index || !rows[index - 1].total)) chunks.push([]);
      if (row.total) chunks.at(-1).push(index);
    });
    const lower = rows.map(() => 0);
    for (const series of SERIES) {
      const upper = rows.map((row, i) => lower[i] + (percent ? (row.total ? 100 * row[series.key] / row.total : 0) : row[series.key]));
      ctx.fillStyle = series.fill;
      ctx.strokeStyle = series.line;
      for (const indices of chunks) {
        if (indices.length === 1) {
          const i = indices[0];
          ctx.fillRect(x(i) - 3, y(upper[i]), 6, y(lower[i]) - y(upper[i]));
          continue;
        }
        ctx.beginPath();
        indices.forEach((i, j) => j ? ctx.lineTo(x(i), y(upper[i])) : ctx.moveTo(x(i), y(upper[i])));
        for (let j = indices.length - 1; j >= 0; j--) {
          const i = indices[j];
          ctx.lineTo(x(i), y(lower[i]));
        }
        ctx.closePath(); ctx.fill();
        ctx.beginPath();
        indices.forEach((i, j) => j ? ctx.lineTo(x(i), y(upper[i])) : ctx.moveTo(x(i), y(upper[i])));
        ctx.stroke();
      }
      lower.splice(0, lower.length, ...upper);
    }
    if (rows.at(-1).open) {
      const last = x(rows.length - 1);
      const band = rows.length === 1 ? left : (last + x(rows.length - 2)) / 2;
      ctx.fillStyle = 'rgba(255,208,120,.14)';
      ctx.fillRect(band, top, Math.max(3, last - band), bottom - top);
      ctx.strokeStyle = '#ffd078';
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(last, top); ctx.lineTo(last, bottom); ctx.stroke();
      ctx.setLineDash([]);
    }
    const intraday = rows[0].end - rows[0].time < DAY - 1;
    const firstTime = rows[0].time, lastTime = rows.at(-1).time;
    const sameDay = fullDayText.format(firstTime) === fullDayText.format(lastTime);
    const sameYear = new Date(firstTime).getFullYear() === new Date(lastTime).getFullYear();
    const dateFormat = sameYear ? dayText : fullDayText;
    const label = time => {
      if (!intraday) return dateFormat.format(time);
      return sameDay ? clockText.format(time) : clockText.format(time) + ' ' + dateFormat.format(time);
    };
    const labelWidth = Math.max(ctx.measureText(label(firstTime)).width, ctx.measureText(label(lastTime)).width);
    const ticks = Math.min(rows.length, 8, Math.max(2, Math.floor((right - left) / (labelWidth + 16))));
    ctx.fillStyle = '#f5f8fa';
    for (let j = 0; j < ticks; j++) {
      const i = Math.round(j * (rows.length - 1) / Math.max(1, ticks - 1));
      ctx.textAlign = !j ? 'left' : j === ticks - 1 ? 'right' : 'center';
      ctx.fillText(label(rows[i].time), x(i), h - 8);
    }
    ctx.strokeStyle = 'rgba(255,255,255,.8)';
    ctx.setLineDash([4, 4]);
    const guide = x(selected - start);
    ctx.beginPath(); ctx.moveTo(guide, top); ctx.lineTo(guide, bottom); ctx.stroke();
    ctx.setLineDash([]);
    if (prices.length) {
      const priceY = price => bottom - (price - minPrice) * (bottom - top) / (maxPrice - minPrice);
      drawBtcPrice(ctx, rows, selected - start, x, priceY);
    }
    if (guideY !== null && guideY >= top && guideY <= bottom) {
      const pane = { top, bottom, min: 0, max,
        label: percent ? value => value.toFixed(1) + '%' : value => formatShort.format(value) };
      drawHorizontalGuide(ctx, guideY, pane, left, right, w - right);
      if (prices.length) {
        const price = minPrice + (maxPrice - minPrice) * (bottom - guideY) / (bottom - top);
        drawGuideAxisTag(ctx, priceTickFormat.format(price), left - 1, guideY, left - 1, 'right');
      }
    }
  }

  function refreshNavigation() {
    const total = current.rows.length;
    byId('spotVolumeVisible').textContent = 'Đang xem ' + formatNumber.format(view.count) +
      '/' + formatNumber.format(total) + ' nến';
    zoomIn.disabled = view.count <= Math.min(25, total);
    zoomOut.disabled = zoomReset.disabled = view.count === total;
  }

  function setView(next, index = selected) {
    view = next;
    selected = Math.max(view.end - view.count, Math.min(index, view.end - 1));
    refreshNavigation();
    refreshDetail();
    draw();
  }

  function pointerFraction(clientX) {
    const x = clientX - canvas.getBoundingClientRect().left;
    return (x - plot.left) / (plot.right - plot.left);
  }

  function indexAt(fraction) {
    return view.end - view.count + Math.round((view.count - 1) * fraction);
  }

  function zoom(factor, center = .5, followPointer = false) {
    if (!current) return;
    const next = timeZoomWindow(current.rows.length, view.count, view.end, factor, center);
    if (next.count !== view.count) setView(next, followPointer ? indexAt(center) : selected);
  }

  function select(index) {
    if (!current) return;
    const next = Math.max(view.end - view.count, Math.min(index, view.end - 1));
    if (next !== selected) {
      selected = next;
      refreshDetail();
      draw();
      return true;
    }
    return false;
  }

  function clearGuide() {
    cancelAnimationFrame(hoverFrame);
    if (guideY === null) return;
    guideY = null;
    draw();
  }

  function show(data, cached, keepView = false, openRow) {
    if (openRow) data = { ...data, rows: [...data.rows, openRow] };
    const total = data.rows.length;
    let count = total, end = total, index = total - 1;
    if (keepView && current) {
      const oldTotal = current.rows.length;
      count = view.count === oldTotal ? total : Math.min(view.count, total);
      if (view.end !== oldTotal) {
        const oldRight = current.rows[view.end - 1].time;
        const afterRight = data.rows.findIndex(row => row.time > oldRight);
        if (afterRight !== -1) end = Math.max(count, afterRight);
      }
      if (selected !== oldTotal - 1) {
        const previous = data.rows.findIndex(row => row.time >= current.rows[selected].time);
        index = previous === -1 ? end - 1 : previous;
      }
      if (drag) drag.end += end - view.end;
    }
    current = data;
    const warnings = [];
    if (data.failed.length) warnings.push(data.failed.length + ' cặp tải lỗi');
    const unpriced = data.rows.filter(row => Object.keys(row.missingRates).length).length;
    if (unpriced) warnings.push(unpriced + ' nến thiếu giá quy đổi');
    status.textContent = (warnings.length ? 'Dữ liệu một phần · ' + warnings.join(' · ') + ' · ' : '') +
      (cached ? 'Đã dùng dữ liệu lưu trên trình duyệt' : 'Đã đọc ' + (data.totalPairs - data.failed.length) + '/' + data.totalPairs + ' cặp');
    status.title = data.failed.length ? 'Cặp tải lỗi: ' + data.failed.join(', ') : '';
    const closedCount = total - Number(Boolean(openRow));
    const last = data.rows[closedCount - 1];
    const closedRange = last ? ' · ' + formatTimeRange(data.rows[0].time, last.end + 1) : '';
    byId('spotVolumeLoaded').textContent = intervalLabel(data.interval) + ' · ' +
      formatNumber.format(closedCount) + ' nến đã đóng' + closedRange;
    byId('spotVolumeOpen').textContent = openRow ?
      'Nến đang chạy (tạm tính) · Cập nhật lúc ' + clockText.format(data.savedAt) + ' ' + fullDayText.format(data.savedAt) : '';
    byId('spotVolumeOpen').hidden = !openRow;
    navigation.hidden = chart.hidden = detail.hidden = false;
    setView({ count, end }, index);
  }

  function matchingLatest(data, interval = timeframe.value, count = Number(limit.value)) {
    return data?.rangeMode === 'latest' && data.interval === interval && data.requestedCount === count;
  }

  function restoreLatest() {
    if (controller || panel.hidden || rangeMode.value !== 'latest' || matchingLatest(current)) return;
    const saved = readLatest(timeframe.value);
    if (matchingLatest(saved)) show(saved, true);
  }

  async function loadVolume(automatic = false) {
    if (controller) return;
    const startedAt = Date.now();
    if (startedAt < retryAt) {
      status.textContent = 'Binance giới hạn lượt gọi. Thử lại sau ' + Math.ceil((retryAt - Date.now()) / 1000) + ' giây.';
      return;
    }
    controller = new AbortController();
    const signal = controller.signal;
    button.disabled = true;
    cancel.hidden = false;
    status.textContent = 'Đang xác định khoảng nến Spot…';
    const interval = timeframe.value, count = Number(limit.value), selectedMode = rangeMode.value;
    const latest = selectedMode === 'latest', keepView = latest && matchingLatest(current, interval, count);
    const prior = keepView && !current.failed.length ? current.rows.filter(row => !row.open) : [];
    const needsPriorPrices = prior.some(row => !hasBtcPrice(row));
    try {
      const plan = await referencePlan({
        interval, count, range: selectedTimeRange(), includeOpen: latest,
        prior: !needsPriorPrices && prior.every(canReuseRow) ? prior : []
      }, signal);
      if (needsPriorPrices) {
        const references = new Map(plan.slots.map(slot => [slot.time, slot]));
        current.rows = current.rows.map(row => {
          const slot = references.get(row.time);
          return slot && !row.open ? withBtcClose(row, slot) : row;
        });
        refreshDetail();
        draw();
      }
      const exact = plan.slots.length ? readCache(cacheKey(plan)) : null;
      const saved = latest ? readLatest(interval) : null;
      const sources = latest ? [current, saved, exact] : [exact];
      let { reused, slots } = splitPlan(plan, sources);
      if (latest && slots.length && !keepView) {
        sources.push(...readRecent(interval));
        ({ reused, slots } = splitPlan(plan, sources));
      }
      const targets = plan.openSlot ? [...slots, plan.openSlot] : slots;
      const updating = plan.baseline.length || slots.length < plan.slots.length;
      const progressText = slots.length ?
        (updating ? 'Đang bổ sung ' : 'Đang tải ') + slots.length + ' nến đã đóng' +
          (plan.openSlot ? ' và nến đang chạy' : '') : 'Đang cập nhật nến đang chạy';
      const result = targets.length ? await collect({ ...plan, slots: targets }, signal, (done, total) => {
        status.textContent = progressText + ' · ' + done + '/' + total + ' cặp';
      }) : sources.find(source => source?.interval === interval && !source.failed.length);
      signal.throwIfAborted();
      if (automatic && result.failed.length) throw new Error(result.failed.length + ' cặp tải lỗi. Sẽ thử lại.');
      if (automatic && result.rows.some(row => !row.open && !canReuseRow(row))) {
        throw new Error('Binance chưa trả đủ nến đã đóng. Sẽ thử lại.');
      }
      const fresh = new Map(targets.length ? result.rows.map(row => [row.time, row]) : []);
      const data = {
        ...result, rangeMode: selectedMode, requestedCount: count,
        rows: [...plan.baseline, ...plan.slots.map(slot =>
          withBtcClose(fresh.get(slot.time) || reused.get(slot.time), slot))].slice(-count)
      };
      if (latest) {
        if ((slots.length || !matchingLatest(saved, interval, count) || saved.rows.some(row => !hasBtcPrice(row))) && !data.failed.length &&
          data.rows.length && data.rows.every(canReuseRow)) saveCache(latestKey(interval), data);
      } else if ((slots.length || exact?.rows.some(row => !hasBtcPrice(row))) && !data.failed.length &&
        data.rows.every(row => canReuseRow(row) && !Object.keys(row.missingRates).length)) {
        saveCache(cacheKey(plan), data);
      }
      if (rangeMode.value === selectedMode && timeframe.value === interval && Number(limit.value) === count) {
        const openRow = plan.openSlot ? withBtcClose(fresh.get(plan.openSlot.time), plan.openSlot) : undefined;
        show(data, !targets.length, keepView, openRow);
      }
      nextCheckAt = startedAt + LIVE_REFRESH_MS;
    } catch (error) {
      if (error.retryAt) retryAt = error.retryAt;
      status.textContent = signal.aborted ? 'Đã dừng tải.' : error.message;
      nextCheckAt = Date.now() + 60000;
    } finally {
      controller = null;
      button.disabled = false;
      cancel.hidden = true;
    }
  }

  function checkLatest() {
    if (controller || panel.closest('[hidden]') || rangeMode.value !== 'latest' || document.visibilityState !== 'visible') return;
    restoreLatest();
    if (!liveToggle.checked || !matchingLatest(current) || drag) return;
    if (Date.now() >= Math.max(nextCheckAt, retryAt)) void loadVolume(true);
  }

  button.addEventListener('click', () => loadVolume());
  cancel.addEventListener('click', () => controller?.abort());
  mode.addEventListener('change', () => {
    volumeAxis.textContent = mode.value === 'share' ? 'Tỷ trọng % · Trục phải' : 'Volume USDT · Trục phải';
    draw();
  });
  for (const control of [timeframe, limit, rangeMode, byId('startTimeInput'), byId('endTimeInput')]) {
    control.addEventListener('change', () => {
      controller?.abort();
      selectionText();
      checkLatest();
    });
  }
  liveToggle.addEventListener('change', () => {
    selectionText();
    checkLatest();
  });
  document.addEventListener('visibilitychange', checkLatest);
  selectionText();
  checkLatest();
  setInterval(checkLatest, 5000);
  zoomIn.addEventListener('click', () => zoom(timeZoomFactors.buttonIn));
  zoomOut.addEventListener('click', () => zoom(timeZoomFactors.buttonOut));
  zoomReset.addEventListener('click', () => {
    const total = current.rows.length;
    setView({ count: total, end: total });
  });
  canvas.addEventListener('wheel', event => {
    if (!plot || drag || !event.deltaY) return;
    const center = pointerFraction(event.clientX);
    if (center < 0 || center > 1) return;
    event.preventDefault();
    const factor = event.deltaY > 0 ? timeZoomFactors.wheelOut : timeZoomFactors.wheelIn;
    zoom(factor, center, true);
  }, { passive: false });
  canvas.addEventListener('pointerdown', event => {
    if (!plot || !event.isPrimary || event.button !== 0) return;
    const fraction = pointerFraction(event.clientX);
    if (fraction < 0 || fraction > 1) return;
    clearGuide();
    select(indexAt(fraction));
    if (view.count === current.rows.length) return;
    drag = { pointerId: event.pointerId, x: event.clientX, end: view.end };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    if (!plot) return;
    const fraction = pointerFraction(event.clientX);
    if (!drag) {
      if (fraction < 0 || fraction > 1) { clearGuide(); return; }
      const y = event.clientY - canvas.getBoundingClientRect().top;
      cancelAnimationFrame(hoverFrame);
      hoverFrame = requestAnimationFrame(() => {
        const previousY = guideY;
        guideY = y >= plot.top && y <= plot.bottom ? y : null;
        if (!select(indexAt(fraction)) && guideY !== previousY) draw();
      });
      return;
    }
    if (event.pointerId !== drag.pointerId) return;
    const distance = drag.x - event.clientX;
    if (Math.abs(distance) <= 3 && !drag.moving) return;
    drag.moving = true;
    chart.classList.add('spot-volume-dragging');
    const pixelsPerCandle = Math.max(2, (plot.right - plot.left) / view.count);
    const end = Math.max(view.count, Math.min(current.rows.length, drag.end + Math.round(distance / pixelsPerCandle)));
    if (end !== view.end) setView({ count: view.count, end }, indexAt(fraction) + end - view.end);
  });
  function stopDrag(event) {
    if (drag?.pointerId !== event.pointerId) return;
    drag = null;
    chart.classList.remove('spot-volume-dragging');
  }
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(event, stopDrag);
  canvas.addEventListener('pointerleave', clearGuide);
  canvas.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    clearGuide();
    select(selected + (event.key === 'ArrowRight' ? 1 : -1));
  });
  new ResizeObserver(draw).observe(chart);
})();
