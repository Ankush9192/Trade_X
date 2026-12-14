import React, { useState } from 'react';
import { ShoppingCart, ArrowDownLeft, AlertCircle } from 'lucide-react';
import { useTrading } from '../../context/TradingContext';
import { formatINR } from '../../utils/formatters';

export const BuySellPanel = ({ stock, defaultMode = 'BUY', onTradeSuccess }) => {
  const [mode, setMode] = useState(defaultMode); // 'BUY' or 'SELL'
  const [quantity, setQuantity] = useState(1);
  const { cashBalance, holdings, buyStock, sellStock, isTrading } = useTrading();

  if (!stock) return null;

  const currentPrice = stock.price || 0;
  const parsedQty = parseInt(quantity, 10) || 0;
  const estimatedTotal = Number((parsedQty * currentPrice).toFixed(2));

  // Current holding for this stock
  const currentHolding = holdings[stock.symbol];
  const ownedShares = currentHolding ? currentHolding.shares : 0;

  // Max affordable shares for BUY
  const maxBuyShares = currentPrice > 0 ? Math.floor(cashBalance / currentPrice) : 0;
  // Max sellable shares for SELL
  const maxSellShares = ownedShares;

  // Real-time validations
  const isInvalidQty = parsedQty <= 0;
  const isInsufficientCash = mode === 'BUY' && estimatedTotal > cashBalance;
  const isInsufficientShares = mode === 'SELL' && parsedQty > ownedShares;

  const canExecute = !isInvalidQty && !isInsufficientCash && !isInsufficientShares;

  const handleQuantityChange = (e) => {
    const val = e.target.value.replace(/[^0-9]/g, '');
    setQuantity(val === '' ? '' : Math.max(0, parseInt(val, 10)));
  };

  const handleSetMax = () => {
    if (mode === 'BUY') {
      setQuantity(Math.max(1, maxBuyShares));
    } else {
      setQuantity(Math.max(1, maxSellShares));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canExecute || isTrading) return;

    if (mode === 'BUY') {
      const result = await buyStock({
        symbol: stock.symbol,
        name: stock.name,
        price: stock.price,
        quantity: parsedQty,
      });
      if (result && result.success) {
        setQuantity(1);
        if (onTradeSuccess) onTradeSuccess(result);
      }
    } else {
      const result = await sellStock({
        symbol: stock.symbol,
        name: stock.name,
        price: stock.price,
        quantity: parsedQty,
      });
      if (result && result.success) {
        setQuantity(1);
        if (onTradeSuccess) onTradeSuccess(result);
      }
    }
  };

  return (
    <div className="bg-surface rounded-2xl border border-border p-5 shadow-lg">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-base font-semibold text-white">Order Execution</h3>
        <span className="text-xs font-mono text-slate-400 bg-slate-900 px-2 py-1 rounded-md border border-slate-800">
          Market Order
        </span>
      </div>

      {/* Buy/Sell Mode Switcher */}
      <div className="grid grid-cols-2 gap-2 p-1 bg-slate-900/90 rounded-xl border border-border mb-5">
        <button
          type="button"
          onClick={() => {
            setMode('BUY');
            setQuantity(1);
          }}
          className={`py-2 text-sm font-semibold rounded-lg transition-all ${
            mode === 'BUY'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Buy {stock.symbol}
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('SELL');
            setQuantity(ownedShares > 0 ? Math.min(1, ownedShares) : 1);
          }}
          className={`py-2 text-sm font-semibold rounded-lg transition-all ${
            mode === 'SELL'
              ? 'bg-rose-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Sell {stock.symbol}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Quantity Input */}
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="text-xs font-medium text-slate-300">Quantity (Shares)</label>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, (parseInt(q, 10) || 1) + 1))}
                className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700"
              >
                +1
              </button>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, (parseInt(q, 10) || 1) + 5))}
                className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700"
              >
                +5
              </button>
              <button
                type="button"
                onClick={handleSetMax}
                className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-indigo-300 hover:bg-slate-700 border border-slate-700"
              >
                Max
              </button>
            </div>
          </div>

          <div className="relative">
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={quantity}
              onChange={handleQuantityChange}
              placeholder="0"
              className="w-full bg-slate-900 border border-border focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-2.5 text-white font-mono text-base placeholder-slate-600 outline-none transition-all"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500">
              SHARES
            </span>
          </div>
        </div>

        {/* Breakdown details */}
        <div className="bg-slate-900/60 rounded-xl p-3.5 border border-border/80 space-y-2 text-xs">
          <div className="flex justify-between text-slate-400">
            <span>Market Price</span>
            <span className="font-mono text-slate-200">{formatINR(currentPrice)}</span>
          </div>

          <div className="flex justify-between text-slate-400">
            <span>Owned Shares</span>
            <span className="font-mono text-slate-200 font-semibold">{ownedShares}</span>
          </div>

          <div className="flex justify-between text-slate-400">
            <span>Available Virtual Cash</span>
            <span className="font-mono text-emerald-400 font-medium">
              {formatINR(cashBalance)}
            </span>
          </div>

          <div className="border-t border-border pt-2 flex justify-between items-center text-sm">
            <span className="font-semibold text-slate-200">
              {mode === 'BUY' ? 'Estimated Cost' : 'Estimated Return'}
            </span>
            <span className="font-mono font-bold text-white text-base">
              {formatINR(estimatedTotal)}
            </span>
          </div>
        </div>

        {/* Validation Error Notices */}
        {isInsufficientCash && (
          <div className="flex items-center gap-2 p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>Insufficient balance. Required: {formatINR(estimatedTotal)}</span>
          </div>
        )}

        {isInsufficientShares && (
          <div className="flex items-center gap-2 p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>You only hold {ownedShares} share(s) of {stock.symbol}.</span>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={!canExecute || isTrading}
          className={`w-full py-3 px-4 rounded-xl font-semibold text-sm transition-all duration-200 flex items-center justify-center gap-2 shadow-lg ${
            !canExecute || isTrading
              ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/50'
              : mode === 'BUY'
              ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-950/40 active:scale-[0.99]'
              : 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-950/40 active:scale-[0.99]'
          }`}
        >
          {isTrading ? (
            <span>Processing Order...</span>
          ) : mode === 'BUY' ? (
            <>
              <ShoppingCart className="w-4 h-4" />
              <span>Buy {parsedQty > 0 ? `${parsedQty} Shares` : ''}</span>
            </>
          ) : (
            <>
              <ArrowDownLeft className="w-4 h-4" />
              <span>Sell {parsedQty > 0 ? `${parsedQty} Shares` : ''}</span>
            </>
          )}
        </button>

        <p className="text-[11px] text-center text-slate-500">
          Virtual simulation • No real funds or broker connected
        </p>
      </form>
    </div>
  );
};
