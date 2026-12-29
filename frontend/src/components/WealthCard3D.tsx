import { Wifi, ShieldCheck, TrendingUp } from 'lucide-react';
import { TiltCard3D } from './TiltCard3D';
import { formatMoney } from '../utils/format';

interface WealthCard3DProps {
  holderName: string;
  balance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  savingsRate: number;
  currency: string;
}

export function WealthCard3D({
  holderName,
  balance,
  monthlyIncome,
  monthlyExpenses,
  savingsRate,
  currency,
}: WealthCard3DProps) {
  return (
    <TiltCard3D intensity={9} glareColor="rgba(110, 231, 183, 0.24)" className="rounded-[1.6rem]">
      <div
        className="relative overflow-hidden rounded-[1.6rem] p-6 sm:p-7 text-white border border-emerald-400/35 shadow-[0_30px_70px_-20px_rgba(0,0,0,0.85),0_0_45px_-12px_rgba(16,185,129,0.45)]"
        style={{
          background:
            'radial-gradient(circle at 85% 15%, rgba(16, 185, 129, 0.42), transparent 48%), radial-gradient(circle at 12% 90%, rgba(34, 211, 238, 0.22), transparent 50%), linear-gradient(135deg, #0c1b36 0%, #071225 55%, #062120 100%)',
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Subtle metallic diagonal lines */}
        <div
          className="pointer-events-none absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              'repeating-linear-gradient(125deg, rgba(255,255,255,0.22) 0px, rgba(255,255,255,0.22) 1px, transparent 1px, transparent 18px)',
          }}
        />

        <div className="relative flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* EMV 3D chip */}
            <div className="w-11 h-8 rounded-lg bg-gradient-to-br from-emerald-200 via-amber-200/80 to-emerald-400/80 border border-white/40 shadow-inner relative overflow-hidden">
              <div className="absolute inset-x-0 top-1/2 h-px bg-slate-900/30" />
              <div className="absolute inset-y-0 left-1/3 w-px bg-slate-900/30" />
              <div className="absolute inset-y-0 right-1/3 w-px bg-slate-900/30" />
            </div>
            <div>
              <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-emerald-300/90">
                FinTrack Vault
              </p>
              <p className="text-[11px] text-slate-300/75 flex items-center gap-1 mt-0.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Live Balance
              </p>
            </div>
          </div>
          <Wifi className="w-5 h-5 text-emerald-300/80 rotate-90" />
        </div>

        <div className="relative mt-7">
          <p className="text-xs uppercase tracking-widest text-slate-300/70 font-semibold">
            Available Net Balance
          </p>
          <p className="font-money text-3xl sm:text-4xl font-bold mt-1.5 tracking-tight text-white drop-shadow-sm">
            {formatMoney(balance, currency)}
          </p>
        </div>

        <div className="relative mt-7 pt-4 border-t border-white/10 grid grid-cols-3 gap-3 text-xs">
          <div>
            <p className="text-slate-400 uppercase tracking-wider text-[10px]">Holder</p>
            <p className="font-semibold text-slate-100 truncate mt-0.5">{holderName}</p>
          </div>
          <div>
            <p className="text-slate-400 uppercase tracking-wider text-[10px]">Month In</p>
            <p className="font-money font-semibold text-emerald-300 mt-0.5">
              {formatMoney(monthlyIncome, currency)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-slate-400 uppercase tracking-wider text-[10px]">Savings Rate</p>
            <p className="font-money font-semibold text-cyan-300 inline-flex items-center justify-end gap-1 mt-0.5">
              <TrendingUp className="w-3.5 h-3.5" />
              {savingsRate.toFixed(1)}%
            </p>
          </div>
        </div>

        <div className="relative mt-3 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-300 transition-all duration-700"
            style={{ width: `${Math.min(100, Math.max(4, monthlyIncome > 0 ? ((monthlyIncome - monthlyExpenses) / monthlyIncome) * 100 : 0))}%` }}
          />
        </div>
      </div>
    </TiltCard3D>
  );
}
