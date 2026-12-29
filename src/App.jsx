import React, { useState, useRef } from 'react';
import {
  Instagram,
  Sparkles,
  Copy,
  Check,
  Gift,
  Phone,
  Mail,
  User,
  Utensils,
  X,
  RotateCcw,
  Download,
} from 'lucide-react';

// ==========================================
// EASY CONFIGURATION
// ==========================================
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwUpFPUTsX5fRMmWvocb9ns1DhHRuC7Oce4P7A57qJtA8PAopX0-mTjyBn4dFkO1gj2/exec'; // Paste your Google Apps Script Web App URL
const MIN_ORDER = 250; // Minimum order value in ₹ (changeable anytime)
const CHAAT_LOGO = '/962744311_17914185642329467_955127383667623130_n.webp';
const INSTA_HANDLE = 'chaat.junction10';
// ==========================================

const SEGMENTS = [
  { label: '₹50 OFF', value: 50, bg1: '#D97706', bg2: '#F59E0B', text: '#1A0D07' },
  { label: '₹10 OFF', value: 10, bg1: '#B91C1C', bg2: '#991B1B', text: '#FEF3C7' },
  { label: 'TRY AGAIN', value: 0, bg1: '#291711', bg2: '#1C0E0A', text: '#FBBF24' },
  { label: '₹20 OFF', value: 20, bg1: '#0F766E', bg2: '#0D9488', text: '#ECFDF5' },
  { label: '₹50 OFF', value: 50, bg1: '#D97706', bg2: '#F59E0B', text: '#1A0D07' },
  { label: '₹10 OFF', value: 10, bg1: '#B91C1C', bg2: '#991B1B', text: '#FEF3C7' },
  { label: 'TRY AGAIN', value: 0, bg1: '#291711', bg2: '#1C0E0A', text: '#FBBF24' },
  { label: '₹20 OFF', value: 20, bg1: '#0F766E', bg2: '#0D9488', text: '#ECFDF5' },
];

const CHAAT_OPTIONS = [
  'Pani Puri',
  'Dahi Papdi Chaat',
  'Aloo Tikki Chaat',
  'Sev Puri',
  'Bhel Puri',
];

const STALL_FAVORITES = [
  {
    name: 'Pani Puri',
    tag: 'Mint & Tamarind',
    accent: '#10B981',
    desc: 'Crispy puris loaded with spiced potato and chilled teekha-meetha pani.',
  },
  {
    name: 'Dahi Papdi',
    tag: 'Signature',
    accent: '#F59E0B',
    desc: 'Crunchy papdi topped with creamy curd, sweet tamarind & green chutney.',
  },
  {
    name: 'Aloo Tikki',
    tag: 'Crispy Hot',
    accent: '#EF4444',
    desc: 'Golden griddled spiced potato patties drizzled with tangy masala chutneys.',
  },
];

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180.0;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArc(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

export default function App() {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    favorite: 'Pani Puri',
  });
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const [tryAgainMsg, setTryAgainMsg] = useState(false);
  const wheelRef = useRef(null);

  const handleInputChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrorMsg('');
  };

  const generateLocalCode = (prize) => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let rand = '';
    for (let i = 0; i < 4; i++) {
      rand += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return `CJ-${prize}-${rand}`;
  };

  const handleSpin = async (e) => {
    e.preventDefault();
    if (isSpinning) return;
    setErrorMsg('');
    setTryAgainMsg(false);

    if (!formData.name.trim() || !/^[0-9]{10}$/.test(formData.phone.trim()) || !formData.email.trim()) {
      setErrorMsg('Please enter a valid name, 10-digit phone number, and email address.');
      return;
    }

    setIsSpinning(true);

    // Weighted probabilities: ₹10 (40%), ₹20 (25%), ₹50 (10%), Try Again (25%)
    const rand = Math.random();
    let winIndex = 0;
    if (rand < 0.25) winIndex = [2, 6][Math.floor(Math.random() * 2)]; // Try Again
    else if (rand < 0.65) winIndex = [1, 5][Math.floor(Math.random() * 2)]; // ₹10
    else if (rand < 0.90) winIndex = [3, 7][Math.floor(Math.random() * 2)]; // ₹20
    else winIndex = [0, 4][Math.floor(Math.random() * 2)]; // ₹50

    const prize = SEGMENTS[winIndex].value;
    const segAngle = 360 / SEGMENTS.length;
    const extraSpins = 5 * 360;
    const targetOffset = 360 - (winIndex * segAngle + segAngle / 2);
    const nextRotation = rotation + extraSpins + ((targetOffset - (rotation % 360) + 360) % 360);
    setRotation(nextRotation);

    let backendResponse = null;
    if (prize > 0 && SCRIPT_URL && SCRIPT_URL !== 'YOUR_APPS_SCRIPT_URL_HERE') {
      try {
        const res = await fetch(SCRIPT_URL, {
          method: 'POST',
          body: JSON.stringify({
            name: formData.name.trim(),
            phone: formData.phone.trim(),
            email: formData.email.trim(),
            favorite: formData.favorite,
            prize,
            minOrder: MIN_ORDER,
          }),
        });
        backendResponse = await res.json();
      } catch (err) {
        backendResponse = null;
      }
    }

    setTimeout(() => {
      setIsSpinning(false);

      if (prize === 0) {
        setTryAgainMsg(true);
        return;
      }

      if (backendResponse && backendResponse.status === 'duplicate') {
        setErrorMsg(backendResponse.message || 'You have already claimed a coupon with this phone or email!');
        return;
      }

      const code =
        backendResponse && backendResponse.code
          ? backendResponse.code
          : generateLocalCode(prize);

      setResult({
        prize,
        code,
        name: formData.name.trim(),
        minOrder: MIN_ORDER,
      });
    }, 4500);
  };

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard?.writeText(result.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!result) return;

    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 460;
    const ctx = canvas.getContext('2d');

    // Background gradient (Indian street food dark theme)
    const bgGrad = ctx.createLinearGradient(0, 0, 800, 460);
    bgGrad.addColorStop(0, '#2B140C');
    bgGrad.addColorStop(1, '#160B07');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 800, 460);

    // Outer gold border
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 8;
    ctx.strokeRect(20, 20, 760, 420);

    // Inner dashed border
    ctx.save();
    ctx.setLineDash([10, 8]);
    ctx.strokeStyle = '#FDE68A';
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 36, 728, 388);
    ctx.restore();

    // Header text
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FBBF24';
    ctx.font = 'bold 28px Raleway, sans-serif';
    ctx.fillText('CHAAT JUNCTION', 400, 95);

    ctx.fillStyle = '#10B981';
    ctx.font = 'bold 16px Raleway, sans-serif';
    ctx.fillText('INNOVISION SPECIAL • 9–10 JAN', 400, 125);

    // Customer name
    ctx.fillStyle = '#FED7AA';
    ctx.font = '600 18px Raleway, sans-serif';
    ctx.fillText(`Awarded to: ${result.name}`, 400, 170);

    // Discount value
    ctx.fillStyle = '#FBBF24';
    ctx.font = '900 72px Raleway, sans-serif';
    ctx.fillText(`₹${result.prize} OFF`, 400, 250);

    // Coupon code box
    ctx.fillStyle = '#120804';
    ctx.fillRect(220, 280, 360, 68);
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 2;
    ctx.strokeRect(220, 280, 360, 68);

    ctx.fillStyle = '#FFF7ED';
    ctx.font = '900 34px Raleway, sans-serif';
    ctx.fillText(result.code, 400, 326);

    // Footer T&C
    ctx.fillStyle = '#FED7AA';
    ctx.font = '500 16px Raleway, sans-serif';
    ctx.fillText(
      `Show this coupon at the stall counter. Valid on orders above ₹${result.minOrder}.`,
      400,
      395
    );

    // Trigger download
    const link = document.createElement('a');
    link.download = `Chaat-Junction-Coupon-${result.code}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const bulbs = Array.from({ length: 20 }, (_, i) => {
    const angle = (i * 360) / 20;
    const pos = polarToCartesian(160, 160, 149, angle);
    return { ...pos, isEven: i % 2 === 0, key: i };
  });

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,#3D1A0E_0%,#1C0D08_45%,#110704_100%)] text-[#FFF7ED] selection:bg-[#F59E0B] selection:text-[#1A0D07]">
      {/* Header — Chaat Junction logo only at top-left */}
      <header className="sticky top-0 z-40 border-b border-[#F59E0B]/20 bg-[#140905]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            {!logoError ? (
              <img
                src={CHAAT_LOGO}
                alt="Chaat Junction"
                onError={() => setLogoError(true)}
                className="h-16 w-16 rounded-full border-2 border-[#F59E0B]/80 object-cover shadow-lg shadow-[#F59E0B]/20"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#F59E0B] bg-[#3B180C] text-sm font-black text-[#FBBF24]">
                CJ
              </div>
            )}
            <div className="leading-tight">
              <div className="text-lg font-extrabold tracking-wide text-[#FBBF24]">
                Chaat Junction
              </div>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#FDE68A]/80 uppercase">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#10B981]" />
                9–10 Jan
              </div>
            </div>
          </div>

          <a
            href={`https://instagram.com/${INSTA_HANDLE}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 rounded-full border border-[#F59E0B]/30 bg-[#2A130B]/80 px-3.5 py-1.5 text-xs font-semibold text-[#FDE68A] transition hover:border-[#F59E0B] hover:bg-[#3B1A0F]"
          >
            <Instagram className="h-3.5 w-3.5 text-[#F59E0B]" />
            @{INSTA_HANDLE}
          </a>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        {/* Hero */}
        <div className="mb-12 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#10B981]/30 bg-[#10B981]/10 px-4 py-1 text-xs font-bold tracking-widest text-[#6EE7B7] uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            Innovision Special • 9–10 Jan
          </div>
          <h1 className="mx-auto max-w-3xl text-4xl font-black leading-tight tracking-tight sm:text-5xl md:text-6xl">
            Spice Up Your Luck at{' '}
            <span className="bg-gradient-to-r from-[#FBBF24] via-[#F97316] to-[#EF4444] bg-clip-text text-transparent">
              Chaat Junction
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm text-[#FED7AA]/80 sm:text-base">
            Enter your details, spin the masala wheel, and unlock instant discounts of{' '}
            <strong className="text-[#FBBF24]">₹10, ₹20, or ₹50 OFF</strong> on your next plate of chaat!
          </p>
        </div>

        {/* Spin Zone */}
        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Wheel Column */}
          <div className="flex flex-col items-center lg:col-span-6">
            <div className="relative h-[320px] w-[320px] sm:h-[360px] sm:w-[360px]">
              {/* Top 3D Metallic Pointer */}
              <div className="pointer-events-none absolute -top-4 left-1/2 z-20 -translate-x-1/2 drop-shadow-[0_4px_10px_rgba(0,0,0,0.8)]">
                <svg width="36" height="44" viewBox="0 0 36 44">
                  <defs>
                    <linearGradient id="pointerGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#FDE68A" />
                      <stop offset="50%" stopColor="#D97706" />
                      <stop offset="100%" stopColor="#7C2D12" />
                    </linearGradient>
                  </defs>
                  <path d="M18 42 L3 8 Q18 0 33 8 Z" fill="url(#pointerGrad)" stroke="#FFFBEB" strokeWidth="1.5" />
                  <circle cx="18" cy="11" r="4" fill="#7C2D12" stroke="#FDE68A" strokeWidth="1" />
                </svg>
              </div>

              {/* Rotating Wheel SVG */}
              <div
                ref={wheelRef}
                className="h-full w-full rounded-full shadow-[0_0_50px_rgba(245,158,11,0.28)]"
                style={{
                  transform: `rotate(${rotation}deg)`,
                  transition: isSpinning
                    ? 'transform 4.5s cubic-bezier(0.16, 0.88, 0.14, 1)'
                    : 'none',
                }}
              >
                <svg viewBox="0 0 320 320" className="h-full w-full">
                  <defs>
                    {SEGMENTS.map((seg, i) => (
                      <linearGradient key={i} id={`segGrad-${i}`} x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor={seg.bg1} />
                        <stop offset="100%" stopColor={seg.bg2} />
                      </linearGradient>
                    ))}
                    <radialGradient id="rimGrad" cx="50%" cy="50%" r="50%">
                      <stop offset="86%" stopColor="#7C2D12" />
                      <stop offset="93%" stopColor="#F59E0B" />
                      <stop offset="100%" stopColor="#92400E" />
                    </radialGradient>
                  </defs>

                  {/* Outer Marquee Rim */}
                  <circle cx="160" cy="160" r="158" fill="url(#rimGrad)" stroke="#FDE68A" strokeWidth="2" />
                  <circle cx="160" cy="160" r="139" fill="#1C0D08" stroke="#F59E0B" strokeWidth="2" />

                  {/* Segments */}
                  {SEGMENTS.map((seg, i) => {
                    const startAngle = i * 45;
                    const endAngle = startAngle + 45;
                    const midAngle = startAngle + 22.5;
                    const textPos = polarToCartesian(160, 160, 96, midAngle);
                    return (
                      <g key={i}>
                        <path
                          d={describeArc(160, 160, 136, startAngle, endAngle)}
                          fill={`url(#segGrad-${i})`}
                          stroke="#FDE68A"
                          strokeWidth="1.5"
                          strokeOpacity="0.4"
                        />
                        <text
                          x={textPos.x}
                          y={textPos.y}
                          fill={seg.text}
                          fontSize="13"
                          fontWeight="900"
                          textAnchor="middle"
                          dominantBaseline="middle"
                          transform={`rotate(${midAngle - 90}, ${textPos.x}, ${textPos.y})`}
                        >
                          {seg.label}
                        </text>
                      </g>
                    );
                  })}

                  {/* Twinkling Marquee Bulbs */}
                  {bulbs.map((b) => (
                    <circle
                      key={b.key}
                      cx={b.x}
                      cy={b.y}
                      r="4"
                      fill={b.isEven ? '#FEF08A' : '#FDE68A'}
                      className={b.isEven ? 'animate-marquee-even' : 'animate-marquee-odd'}
                    />
                  ))}
                </svg>
              </div>

              {/* Stationary Center Hub */}
              <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-[#FBBF24] bg-[#1C0D08] p-1 shadow-[0_0_25px_rgba(0,0,0,0.9)]">
                {!logoError ? (
                  <img
                    src={CHAAT_LOGO}
                    alt="Chaat Junction Hub"
                    className="h-full w-full rounded-full object-cover"
                  />
                ) : (
                  <span className="text-sm font-black text-[#FBBF24]">CJ</span>
                )}
              </div>
            </div>
          </div>

          {/* Form Column */}
          <div className="lg:col-span-6">
            <div className="rounded-3xl border border-[#F59E0B]/25 bg-[#24110A]/90 p-6 shadow-2xl shadow-black/50 backdrop-blur-sm sm:p-8">
              <div className="mb-5">
                <h2 className="text-2xl font-extrabold text-[#FDE68A]">
                  Claim Your Spin
                </h2>
                <p className="mt-1 text-xs text-[#FED7AA]/70">
                  Fill in your details below to unlock your spin and receive a unique coupon code.
                </p>
              </div>

              <form onSubmit={handleSpin} className="space-y-4">
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#F59E0B]" />
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Full Name"
                    required
                    className="w-full rounded-xl border border-[#F59E0B]/25 bg-[#160B07] py-3 pl-10 pr-4 text-sm text-[#FFF7ED] placeholder-[#FED7AA]/40 outline-none transition focus:border-[#F59E0B] focus:ring-2 focus:ring-[#F59E0B]/20"
                  />
                </div>

                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#F59E0B]" />
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="Phone Number (10 digits)"
                    pattern="[0-9]{10}"
                    required
                    className="w-full rounded-xl border border-[#F59E0B]/25 bg-[#160B07] py-3 pl-10 pr-4 text-sm text-[#FFF7ED] placeholder-[#FED7AA]/40 outline-none transition focus:border-[#F59E0B] focus:ring-2 focus:ring-[#F59E0B]/20"
                  />
                </div>

                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#F59E0B]" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="Email Address"
                    required
                    className="w-full rounded-xl border border-[#F59E0B]/25 bg-[#160B07] py-3 pl-10 pr-4 text-sm text-[#FFF7ED] placeholder-[#FED7AA]/40 outline-none transition focus:border-[#F59E0B] focus:ring-2 focus:ring-[#F59E0B]/20"
                  />
                </div>

                <div className="relative">
                  <Utensils className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#10B981]" />
                  <select
                    name="favorite"
                    value={formData.favorite}
                    onChange={handleInputChange}
                    className="w-full rounded-xl border border-[#F59E0B]/25 bg-[#160B07] py-3 pl-10 pr-4 text-sm text-[#FFF7ED] outline-none transition focus:border-[#F59E0B] focus:ring-2 focus:ring-[#F59E0B]/20"
                  >
                    {CHAAT_OPTIONS.map((item) => (
                      <option key={item} value={item} className="bg-[#160B07]">
                        Favorite Chaat: {item}
                      </option>
                    ))}
                  </select>
                </div>

                {errorMsg && (
                  <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-300">
                    {errorMsg}
                  </p>
                )}

                {tryAgainMsg && (
                  <div className="flex items-center gap-2 rounded-lg border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-3 py-2.5 text-xs font-semibold text-[#FDE68A]">
                    <RotateCcw className="h-4 w-4 shrink-0 text-[#F59E0B]" />
                    So close! You landed on Try Again — spin once more!
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSpinning}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F59E0B] via-[#EA580C] to-[#DC2626] py-3.5 text-sm font-black tracking-wider text-white uppercase shadow-lg shadow-[#EA580C]/30 transition hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Gift className="h-4 w-4" />
                  {isSpinning ? 'Spinning...' : 'Spin & Win Coupon'}
                </button>
              </form>

              <p className="mt-4 text-center text-[11px] leading-relaxed text-[#FED7AA]/60">
                T&amp;C: Unique coupon codes are valid only on orders above{' '}
                <strong className="text-[#FDE68A]">₹{MIN_ORDER}</strong> at the Chaat Junction stall
                (Innovision, 9–10 Jan). Up to 3 winning coupons per person per day.
              </p>
            </div>
          </div>
        </div>

        {/* Stall Favorites Strip */}
        <section className="mt-16">
          <div className="mb-6 text-center">
            <h3 className="text-xl font-extrabold text-[#FDE68A]">Stall Favorites</h3>
            <p className="text-xs text-[#FED7AA]/60">Freshly prepared at Innovision • 9–10 Jan</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {STALL_FAVORITES.map((item) => (
              <div
                key={item.name}
                className="rounded-2xl border border-[#F59E0B]/15 bg-[#200F09]/80 p-5 transition hover:border-[#F59E0B]/40"
              >
                <span
                  className="mb-2 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white"
                  style={{ backgroundColor: item.accent }}
                >
                  {item.tag}
                </span>
                <h4 className="text-lg font-extrabold text-[#FFF7ED]">{item.name}</h4>
                <p className="mt-1 text-xs leading-relaxed text-[#FED7AA]/70">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-12 border-t border-[#F59E0B]/15 py-6 text-center text-xs text-[#FED7AA]/50">
        Chaat Junction • Innovision 9–10 Jan
      </footer>

      {/* Coupon Ticket Modal */}
      {result && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-sm rounded-3xl border-2 border-[#F59E0B] bg-gradient-to-b from-[#2B140C] to-[#160B07] p-6 text-center shadow-2xl shadow-[#F59E0B]/20">
            <button
              onClick={() => setResult(null)}
              className="absolute right-4 top-4 rounded-full p-1 text-[#FED7AA]/60 hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#F59E0B]/20 text-[#FBBF24]">
              <Gift className="h-6 w-6" />
            </div>
            <p className="text-xs font-bold tracking-widest text-[#10B981] uppercase">
              Congratulations, {result.name}!
            </p>
            <h3 className="mt-1 text-3xl font-black text-[#FBBF24]">
              ₹{result.prize} OFF
            </h3>
            <p className="mt-1 text-xs text-[#FED7AA]/70">
              Your unique Chaat Junction coupon code:
            </p>

            <div className="my-5 flex items-center justify-between rounded-xl border border-dashed border-[#F59E0B] bg-[#120804] px-4 py-3">
              <span className="text-xl font-black tracking-widest text-[#FFF7ED]">
                {result.code}
              </span>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 rounded-lg bg-[#F59E0B]/20 px-2.5 py-1.5 text-xs font-bold text-[#FBBF24] transition hover:bg-[#F59E0B]/30"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>

            <button
              onClick={handleDownload}
              className="mb-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F59E0B] via-[#EA580C] to-[#DC2626] py-3 text-sm font-black tracking-wider text-white uppercase shadow-lg shadow-[#EA580C]/30 transition hover:brightness-110 active:scale-[0.98]"
            >
              <Download className="h-4 w-4" />
              Download Coupon
            </button>

            <p className="text-[11px] text-[#FED7AA]/70">
              Download or screenshot and show this code at the counter. Valid on orders above{' '}
              <strong className="text-[#FDE68A]">₹{result.minOrder}</strong>.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}