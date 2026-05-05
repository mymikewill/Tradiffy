import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Activity,
  ArrowDown,
  ArrowUp,
  ChartColumnIncreasing,
  Copy,
  CreditCard,
  History,
  LayoutGrid,
  Moon,
  Plus,
  Settings,
  Share2,
  ShieldCheck,
  Sun,
  TrendingUp,
  User,
  X,
  Zap,
} from 'lucide-react'

const TRADING_MODES = [
  { id: 'normal',   name: 'Normal Trading', desc: 'Steady returns, low risk',     meta: '+30% wkly', icon: TrendingUp },
  { id: 'copy',     name: 'Copy Trading',   desc: 'Mirror top traders live',      meta: '+22.8%',    icon: Copy },
  { id: 'arb',      name: 'Arbitrage',      desc: 'Cross-exchange spread plays',  meta: 'Spread',    icon: Share2 },
  { id: 'highrisk', name: 'High Risk',      desc: 'High octane, high reward',     meta: '+190%+',    icon: Activity },
]

const TICKER = [
  { sym: 'BTC/USD', price: 67842,  chg: 4.2 },
  { sym: 'ETH/USD', price: 3241,   chg: 2.7 },
  { sym: 'SOL/USD', price: 142.6,  chg: 1.3 },
  { sym: 'AAPL',    price: 192.4,  chg: -0.8 },
  { sym: 'NVDA',    price: 875.2,  chg: 1.9 },
]

const SYMBOLS = ['BTC/USD', 'ETH/USD', 'SOL/USD', 'XRP/USD', 'NVDA', 'AAPL', 'SPX', 'TSLA']

function StatCard({ title, value, subValue, icon: Icon, colorClass = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-bg-card border border-line rounded-xl p-4 transition-all hover:border-line-bright"
    >
      <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
        <Icon size={14} className={colorClass} />
        {title}
      </div>
      <div className={`text-xl font-extrabold mt-1.5 font-mono ${colorClass}`}>{value}</div>
      <div className="text-[11px] text-slate-400 mt-0.5">{subValue}</div>
    </motion.div>
  )
}

function Modal({ isOpen, onClose, title, children }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="relative bg-bg-panel border-t sm:border border-line-bright w-full max-w-lg rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
          >
            <div className="flex items-center justify-between p-5 border-b border-line">
              <h3 className="text-lg font-bold flex items-center gap-2">{title}</h3>
              <button
                onClick={onClose}
                className="p-2 hover:bg-bg-accent rounded-lg text-slate-400 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-6 overflow-y-auto">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

export default function App() {
  const [theme, setTheme] = useState('dark')
  const [pnl, setPnl] = useState(18492.4)
  const [trades, setTrades] = useState(1204)
  const [winRate] = useState(87.3)
  const [wl, setWl] = useState({ w: 204, l: 30 })
  const [activeTraders, setActiveTraders] = useState(142381)
  const [feed, setFeed] = useState([])
  const [engineOn, setEngineOn] = useState(true)
  const [clock, setClock] = useState('')
  const [mode, setMode] = useState('Normal Trading')
  const [modals, setModals] = useState({ deposit: false, profile: false })
  const [balance, setBalance] = useState(58824.6)
  const [tab, setTab] = useState('results')

  // Track viewport so we can do conditional rendering (more reliable than
  // CSS hide/show via Tailwind responsive variants for tab-switched content).
  const [isDesktop, setIsDesktop] = useState(
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  )
  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 1024)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // On desktop everything is visible; on mobile only the active tab's section is.
  const showOn = (sectionTab) => isDesktop || tab === sectionTab

  // Wrapper visibility: hide entire columns/inner-grids when none of their
  // children would render on mobile, so empty wrappers don't leave gap-6 holes.
  const showLeftCol  = isDesktop || tab === 'results' || tab === 'feed' || tab === 'arb'
  const showRightCol = isDesktop || tab === 'mode'
  const showInner2Col = isDesktop || tab === 'results' || tab === 'feed'

  // Clock + simulated trade ticker
  useEffect(() => {
    const clockTimer = setInterval(() => {
      setClock(new Date().toUTCString().split(' ')[4] + ' UTC')
    }, 1000)

    const tradeTimer = setInterval(() => {
      if (!engineOn) return

      if (Math.random() < 0.3) {
        const isWin = Math.random() < winRate / 100
        const pnlDelta = isWin
          ? Math.random() * 200 + 10
          : -(Math.random() * 100 + 5)
        const sym = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]
        const side = Math.random() > 0.5 ? 'Long' : 'Short'

        const trade = {
          id: Math.random().toString(36).slice(2, 11),
          symbol: `${sym} ${side}`,
          pnl: pnlDelta,
          mode,
          timestamp: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false,
          }),
        }

        setFeed((f) => [trade, ...f].slice(0, 20))
        setPnl((p) => p + pnlDelta)
        setBalance((b) => b + pnlDelta)
        setTrades((t) => t + 1)
        setWl((s) => ({
          w: isWin ? s.w + 1 : s.w,
          l: isWin ? s.l : s.l + 1,
        }))
      }

      if (Math.random() < 0.15) {
        setActiveTraders((n) => n + (Math.random() > 0.5 ? 1 : -1) * Math.floor(Math.random() * 5))
      }
    }, 2000)

    return () => {
      clearInterval(clockTimer)
      clearInterval(tradeTimer)
    }
  }, [engineOn, winRate, mode])

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    document.body.classList.toggle('light', next === 'light')
  }

  const arbs = useMemo(
    () => [
      { id: '1', pair: 'BTC/USDT',      exchanges: 'Binance vs Kraken',     spread: 5.82, hot: true },
      { id: '2', pair: 'ETH/USDT',      exchanges: 'Coinbase vs Binance',   spread: 2.31, hot: false },
      { id: '3', pair: 'SOL/USDT',      exchanges: 'OKX vs Binance',        spread: 1.94, hot: false },
      { id: '4', pair: 'BTC Perp/Spot', exchanges: 'Futures vs Spot',       spread: 0.82, hot: false },
    ],
    []
  )

  const mobileTabs = [
    { id: 'results', label: 'Results', icon: ChartColumnIncreasing },
    { id: 'feed',    label: 'Feed',    icon: Activity },
    { id: 'arb',     label: 'Arb',     icon: Zap },
    { id: 'mode',    label: 'Mode',    icon: LayoutGrid },
  ]

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-300 ${theme === 'light' ? 'bg-bg text-slate-900' : 'bg-bg text-white'}`}>
      {/* TOP NAV */}
      <nav className="h-14 bg-bg-panel border-b border-line flex items-center px-4 gap-4 sticky top-0 z-50 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-2 font-bold text-base shrink-0">
          <div className="w-8 h-8 rounded-lg bg-brand flex items-center justify-center text-white brand-glow">
            <Zap size={18} fill="white" />
          </div>
          <span>TradeX</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[10px] font-bold px-2 py-1 bg-brand/10 border border-brand/30 text-brand rounded font-mono">
            TERMINAL
          </span>
          <div className="flex items-center gap-2 px-2 py-1 bg-up/10 border border-up/30 text-up rounded text-[10px] font-bold">
            <div className="w-1.5 h-1.5 rounded-full bg-up shadow-[0_0_8px_rgba(109,171,83,0.8)] animate-pulse" />
            LIVE
          </div>
        </div>

        <div className="hidden lg:flex items-center gap-6 px-4 border-l border-r border-line mx-2 flex-1 overflow-hidden pointer-events-none">
          {TICKER.map((t) => (
            <div key={t.sym} className="flex items-center gap-2 font-mono text-[11px] whitespace-nowrap">
              <span className="text-slate-500 font-semibold">{t.sym}</span>
              <span className="font-bold">${t.price.toLocaleString()}</span>
              <span className={t.chg >= 0 ? 'text-up' : 'text-down'}>
                {t.chg >= 0 ? '+' : ''}
                {t.chg}%
              </span>
            </div>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg border border-line bg-bg-card hover:bg-bg-accent transition-colors"
          >
            {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
          </button>
          <button
            onClick={() => setModals((m) => ({ ...m, deposit: true }))}
            className="flex items-center gap-2 px-4 py-1.5 bg-brand text-white text-xs font-bold rounded-lg brand-glow hover:opacity-90 active:scale-95 transition-all shrink-0"
          >
            <Plus size={16} strokeWidth={3} />
            <span>Deposit</span>
          </button>
          <button
            onClick={() => setModals((m) => ({ ...m, profile: true }))}
            className="flex items-center gap-2 p-1 pl-3 bg-bg-accent border border-line rounded-full hover:border-line-bright transition-colors group shrink-0"
          >
            <span className="text-[11px] font-bold text-slate-300">Trader</span>
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand to-rose-600 flex items-center justify-center text-[10px] font-bold text-white uppercase">
              TX
            </div>
          </button>
        </div>
      </nav>

      {/* MAIN */}
      <main className="flex-1 p-4 lg:p-6 flex flex-col gap-6 max-w-[1600px] mx-auto w-full pb-24 lg:pb-16">
        {/* STAT GRID */}
        {showOn('results') && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 lg:gap-4">
          <StatCard title="Today's P&L"     value={`+$${Math.floor(pnl).toLocaleString()}`}      subValue="+31.4% ROI"           icon={TrendingUp}            colorClass="text-up" />
          <StatCard title="Win Rate"        value={`${winRate.toFixed(1)}%`}                      subValue={`${wl.w}W / ${wl.l}L`} icon={ShieldCheck}           colorClass="text-blue" />
          <StatCard title="Trades Today"    value={trades.toLocaleString()}                       subValue="Avg $15.37/trade"      icon={ChartColumnIncreasing} colorClass="text-gold" />
          <StatCard title="Active Traders"  value={activeTraders.toLocaleString()}                subValue="+241 online now"       icon={User}                  colorClass="text-brand" />
          <StatCard title="Session Balance" value={`$${Math.floor(balance).toLocaleString()}`}    subValue="+$2.4k since start"    icon={CreditCard}            colorClass="text-up" />
          <StatCard title="System Health"   value="99.97%"                                        subValue="All systems operational" icon={Zap}                 colorClass="text-blue" />
        </div>
        )}

        {/* 12-COL LAYOUT */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT 8 */}
          {showLeftCol && (
          <div className="lg:col-span-8 flex flex-col gap-6">
            <div className={`gap-6 ${
  isDesktop 
    ? 'grid grid-cols-1 md:grid-cols-2' 
    : (tab === 'results' || tab === 'feed') 
      ? 'flex flex-col' 
      : 'hidden'
}`}>
              {/* PERFORMANCE */}
              {showOn('results') && (
              <div className="bg-bg-panel border border-line rounded-2xl p-5">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2 font-bold">
                    <History size={18} className="text-blue" />
                    Today's Performance
                  </div>
                  <div className="flex bg-bg-accent rounded-lg p-1 text-[10px] font-bold font-mono">
                    <button className="px-3 py-1.5 bg-brand text-white rounded-md">LIVE</button>
                    <button className="px-3 py-1.5 text-slate-500">HISTORY</button>
                  </div>
                </div>

                <div className="text-center py-6">
                  <div className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-1">
                    Total P&amp;L Percentage
                  </div>
                  <div className="text-6xl font-black font-mono text-up tracking-tighter">+31.42%</div>
                  <div className="flex justify-center gap-2 mt-4">
                    {['NVDA', 'GE', 'AAPL'].map((sym) => (
                      <span key={sym} className="px-3 py-1 bg-up/10 text-up rounded text-[10px] font-bold border border-up/20">
                        {sym}
                      </span>
                    ))}
                    <span className="px-3 py-1 bg-bg-accent text-slate-500 rounded text-[10px] font-bold border border-line">
                      [+12]
                    </span>
                  </div>
                </div>

                <div className="mt-6 border-t border-line pt-4 space-y-3">
                  {TICKER.slice(0, 3).map((t) => (
                    <div key={t.sym} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`p-1 rounded ${t.chg >= 0 ? 'bg-up/20 text-up' : 'bg-down/20 text-down'}`}>
                          {t.chg >= 0 ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
                        </div>
                        <span className="text-xs font-bold">{t.sym} Strategy</span>
                      </div>
                      <span className={`text-xs font-mono font-bold ${t.chg >= 0 ? 'text-up' : 'text-down'}`}>
                        {t.chg >= 0 ? '+' : ''}
                        {t.chg.toFixed(2)}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              )}

              {/* LIVE FEED */}
              {showOn('feed') && (
              <div className="bg-bg-panel border border-line rounded-2xl p-5 flex flex-col h-[400px]">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2 font-bold">
                    <ChartColumnIncreasing size={18} className="text-brand" />
                    Live Trade Feed
                  </div>
                  <div className="text-[10px] font-bold text-slate-500 bg-bg-accent px-2 py-1 rounded">
                    {feed.length} EVENTS TODAY
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                  <AnimatePresence initial={false}>
                    {feed.map((trade) => (
                      <motion.div
                        key={trade.id}
                        layout
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-4 py-2 border-b border-line last:border-0"
                      >
                        <div
                          className={`w-8 h-8 shrink-0 rounded flex items-center justify-center ${
                            trade.pnl >= 0
                              ? 'bg-up/10 text-up border border-up/20'
                              : 'bg-down/10 text-down border border-down/20'
                          }`}
                        >
                          {trade.pnl >= 0 ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-bold truncate">{trade.symbol}</div>
                          <div className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter">
                            {trade.mode}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className={`text-xs font-mono font-bold ${trade.pnl >= 0 ? 'text-up' : 'text-down'}`}>
                            {trade.pnl >= 0 ? '+' : ''}${Math.abs(trade.pnl).toFixed(2)}
                          </div>
                          <div className="text-[9px] text-slate-500 font-mono italic">{trade.timestamp}</div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>

                  {feed.length === 0 && (
                    <div className="h-full flex items-center justify-center text-slate-500 text-xs italic">
                      Waiting for executions...
                    </div>
                  )}
                </div>
              </div>
              )}
            </div>

            {/* ARBITRAGE SCANNER */}
            {showOn('arb') && (
            <div className="bg-bg-panel border border-line rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 font-bold">
                  <Zap size={18} className="text-gold" />
                  Arbitrage Scanner
                </div>
                <div className="flex gap-2">
                  <span className="text-[10px] font-bold text-slate-500 bg-bg-accent px-2 py-1 rounded">
                    2,481 SCANNED
                  </span>
                  <span className="text-[10px] font-bold text-brand bg-brand/10 px-2 py-1 rounded border border-brand/20">
                    3 HOT SPREADS
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {arbs.map((arb) => (
                  <div
                    key={arb.id}
                    className="p-4 bg-bg-card border border-line rounded-xl flex items-center justify-between group hover:border-line-bright transition-colors"
                  >
                    <div>
                      <div className="text-sm font-bold flex items-center gap-2">
                        {arb.pair}
                        {arb.hot && (
                          <span className="bg-brand/20 text-brand text-[9px] px-1.5 py-0.5 rounded animate-pulse">
                            HOT
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 font-mono">{arb.exchanges}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-black font-mono text-up">+{arb.spread}%</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 p-3 bg-bg-accent/50 rounded-lg border border-line border-dashed flex items-center justify-between">
                <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400">
                  <div className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse" />
                  ANALYZING SPREADS... GATE.IO / KRAKEN / BINANCE / OKX
                </div>
                <button className="text-[10px] font-bold text-blue hover:underline">VIEW MAP</button>
              </div>
            </div>
            )}
          </div>
          )}

          {/* RIGHT 4 */}
          {showRightCol && (
          <div className="lg:col-span-4 flex flex-col gap-6">
            {/* TRADING MODE */}
            {showOn('mode') && (
            <div className="bg-bg-panel border border-line rounded-2xl p-5">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2 font-bold">
                  <LayoutGrid size={18} className="text-brand" />
                  Trading Mode
                </div>
                <div className="text-[10px] font-bold text-slate-500 flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-up" />
                  {mode.split(' ')[0].toUpperCase()} ACTIVE
                </div>
              </div>

              <div className="space-y-2">
                {TRADING_MODES.map((m) => {
                  const Icon = m.icon
                  const active = mode === m.name
                  return (
                    <button
                      key={m.id}
                      onClick={() => setMode(m.name)}
                      className={`w-full flex items-center gap-4 p-3.5 rounded-xl border transition-all text-left group relative overflow-hidden ${
                        active
                          ? 'bg-bg-accent border-brand shadow-[inset_4px_0_0_#e85d2f]'
                          : 'bg-bg-card border-line hover:border-line-bright'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                          active ? 'bg-brand/10 text-brand' : 'bg-bg-accent text-slate-500'
                        }`}
                      >
                        <Icon size={20} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-bold">{m.name}</div>
                        <div className="text-[11px] text-slate-500 truncate">{m.desc}</div>
                      </div>
                      <div
                        className={`text-[11px] font-bold font-mono shrink-0 ${
                          active ? 'text-brand' : 'text-slate-600'
                        }`}
                      >
                        {m.meta}
                      </div>
                      {active && (
                        <motion.div layoutId="active-pill" className="absolute right-2 top-2">
                          <div className="w-1 h-1 rounded-full bg-brand animate-ping" />
                        </motion.div>
                      )}
                    </button>
                  )
                })}
              </div>

              <div className="mt-6 flex flex-col gap-4">
                <div className="flex items-center justify-between px-2">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Engine Status</span>
                  <button
                    onClick={() => setEngineOn(!engineOn)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-all text-[10px] font-bold border ${
                      engineOn
                        ? 'bg-up/10 text-up border-up/30 hover:bg-up/20'
                        : 'bg-down/10 text-down border-down/30 hover:bg-down/20'
                    }`}
                  >
                    <div className={`w-1.5 h-1.5 rounded-full ${engineOn ? 'bg-up' : 'bg-down'}`} />
                    {engineOn ? 'ENGINE RUNNING' : 'ENGINE PAUSED'}
                  </button>
                </div>
                <div className="p-4 bg-bg-accent/40 rounded-xl border border-line text-xs italic text-slate-500 leading-relaxed">
                  <span className="font-bold text-brand not-italic">Pro Tip: </span>
                  Enable <span className="font-bold text-blue not-italic">Arbitrage Mode</span> during high volatility for
                  lower-risk hedging against major market moves.
                </div>
              </div>
            </div>
            )}

            {/* REFERRAL CARD */}
            {showOn('mode') && (
            <div className="bg-gradient-to-br from-indigo-900 to-violet-900 rounded-2xl p-5 relative overflow-hidden group cursor-pointer">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                <Share2 size={80} />
              </div>
              <div className="relative z-10">
                <div className="text-[10px] font-bold text-indigo-300 uppercase tracking-widest mb-1">
                  Referral Program
                </div>
                <div className="text-xl font-bold text-white mb-2 leading-tight">
                  Refer Friends &amp; Earn
                  <br />
                  50% of Trade Fees
                </div>
                <button className="text-xs font-bold text-white bg-white/20 px-4 py-2 rounded-lg hover:bg-white/30 transition-colors">
                  Invite Now →
                </button>
              </div>
            </div>
            )}
          </div>
          )}
        </div>
      </main>

      {/* DESKTOP FOOTER */}
      <footer className="h-8 bg-bg-panel border-t border-line fixed bottom-0 left-0 right-0 hidden lg:flex items-center px-4 gap-6 font-mono text-[10px] text-slate-500 z-50">
        <div className="flex items-center gap-1.5 text-slate-400">
          <div className={`w-2 h-2 rounded-full ${engineOn ? 'bg-up' : 'bg-down'}`} />
          <span className="font-bold">ENGINE: {engineOn ? 'ON' : 'OFF'}</span>
        </div>
        <div className="flex gap-1.5">
          LATENCY: <span className="text-slate-300 font-bold">4ms</span>
        </div>
        <div className="flex gap-1.5">
          FEEDS: <span className="text-brand font-bold">BINANCE · COINBASE · KALSHI · NYSE</span>
        </div>
        <div className="flex gap-1.5">
          SESSION: <span className="text-slate-300 font-bold">1h 24m</span>
        </div>
        <div className="flex gap-1.5">
          LAST TRADE: <span className="text-up font-bold">BTC/USD Long +$142.80</span>
        </div>
        <div className="ml-auto flex items-center gap-2 text-brand font-bold">{clock}</div>
      </footer>

      {/* MOBILE BOTTOM NAV */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-bg-panel border-t border-line grid grid-cols-4 z-50 px-2">
        {mobileTabs.map((t) => {
          const Icon = t.icon
          const active = tab === t.id
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`relative flex flex-col items-center justify-center gap-1 transition-colors ${
                active ? 'text-brand' : 'text-slate-500'
              }`}
            >
              <Icon size={20} />
              <span className="text-[10px] font-bold">{t.label}</span>
              {active && (
                <div className="absolute top-0 w-8 h-1 bg-brand rounded-b-full shadow-[0_2px_4px_rgba(232,93,47,0.5)]" />
              )}
            </button>
          )
        })}
      </div>

      {/* DEPOSIT MODAL */}
      <Modal
        isOpen={modals.deposit}
        onClose={() => setModals((m) => ({ ...m, deposit: false }))}
        title="＋ Deposit Funds"
      >
        <div className="space-y-6">
          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-3 block">
              Select Coin
            </label>
            <div className="grid grid-cols-3 gap-2">
              {['BTC', 'ETH', 'USDT', 'SOL', 'USDC', 'BNB'].map((c) => (
                <button
                  key={c}
                  className="p-3 border border-line bg-bg-card rounded-xl flex flex-col items-center gap-1 hover:border-brand transition-colors group"
                >
                  <div className="bg-bg-accent w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs group-hover:text-brand transition-colors">
                    {c[0]}
                  </div>
                  <span className="text-[11px] font-bold">{c}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-3 block">
              Quick Amount
            </label>
            <div className="flex flex-wrap gap-2">
              {['$50', '$100', '$500', '$1,000', '$5,000'].map((a) => (
                <button
                  key={a}
                  className="px-4 py-2 bg-bg-accent rounded-full border border-line text-xs font-bold hover:border-brand hover:text-brand transition-all"
                >
                  {a}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 bg-bg-accent border border-line rounded-2xl">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center mb-3">
              Deposit Address (BTC)
            </div>
            <div className="flex items-center gap-3">
              <code className="bg-bg-card p-3 rounded-lg text-[10px] font-mono break-all flex-1 border border-line">
                bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh
              </code>
              <button className="p-3 bg-brand text-white rounded-lg">
                <Copy size={16} />
              </button>
            </div>
          </div>

          <button className="w-full py-4 bg-brand text-white font-bold rounded-xl brand-glow hover:opacity-90 active:scale-95 transition-all">
            Continue to Payment
          </button>
        </div>
      </Modal>

      {/* PROFILE MODAL */}
      <Modal
        isOpen={modals.profile}
        onClose={() => setModals((m) => ({ ...m, profile: false }))}
        title="My Account"
      >
        <div className="space-y-6">
          <div className="flex items-center gap-4 p-4 bg-bg-accent/50 rounded-2xl border border-line">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand to-rose-600 flex items-center justify-center text-2xl font-bold text-white shadow-lg">
              TX
            </div>
            <div>
              <div className="text-lg font-bold">Trader #4282</div>
              <div className="text-xs text-slate-500 font-mono">trader@tradex.com</div>
              <div className="mt-1 px-2 py-0.5 bg-brand/10 border border-brand/30 text-brand text-[8px] font-bold rounded-full inline-block">
                PRO ACCOUNT
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {[
              { label: 'Display Name',       value: 'Trader' },
              { label: 'Email Address',      value: 'trader@tradex.com' },
              { label: 'Withdrawal Wallet',  value: '0x742d...a2B5' },
            ].map((row) => (
              <div key={row.label}>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 block">
                  {row.label}
                </label>
                <div className="p-3 bg-bg-accent border border-line rounded-xl text-sm font-semibold flex justify-between items-center group">
                  {row.value}
                  <Settings
                    size={14}
                    className="text-slate-600 group-hover:text-brand transition-colors cursor-pointer"
                  />
                </div>
              </div>
            ))}
          </div>

          <button className="w-full py-4 text-down font-bold border border-down/30 hover:bg-down/10 transition-colors rounded-xl">
            Disconnect Wallet
          </button>
        </div>
      </Modal>
    </div>
  )
}
