'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { ArrowRight, RefreshCw, TrendingUp } from 'lucide-react';
import currencyService, { CurrencyConversion } from '@/lib/services/currency';

interface CurrencyConverterProps {
  defaultFrom?: string;
  defaultTo?: string;
  defaultAmount?: number;
  showInCard?: boolean;
  onConversion?: (conversion: CurrencyConversion) => void;
}

export function CurrencyConverter({
  defaultFrom = 'USD',
  defaultTo = 'EUR',
  defaultAmount = 100,
  showInCard = true,
  onConversion
}: CurrencyConverterProps) {
  const [amount, setAmount] = useState(defaultAmount);
  const [fromCurrency, setFromCurrency] = useState(defaultFrom);
  const [toCurrency, setToCurrency] = useState(defaultTo);
  const [conversion, setConversion] = useState<CurrencyConversion | null>(null);
  const [currencies, setCurrencies] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load supported currencies on mount
  useEffect(() => {
    const loadCurrencies = async () => {
      try {
        const supportedCurrencies = await currencyService.getSupportedCurrencies();
        setCurrencies(supportedCurrencies);
      } catch (err) {
        console.error('Failed to load currencies:', err);
        // Fallback to common currencies
        setCurrencies(['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY']);
      }
    };

    loadCurrencies();
  }, []);

  // Convert currency when inputs change
  useEffect(() => {
    if (amount > 0 && fromCurrency && toCurrency) {
      convertCurrency();
    }
  }, [amount, fromCurrency, toCurrency]);

  const convertCurrency = async () => {
    if (amount <= 0) return;

    setLoading(true);
    setError(null);

    try {
      const result = await currencyService.convertCurrency(amount, fromCurrency, toCurrency);
      setConversion(result);
      onConversion?.(result);
    } catch (err) {
      console.error('Currency conversion error:', err);
      setError('Failed to convert currency. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const swapCurrencies = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  const formatCurrency = (amount: number, currency: string) => {
    return currencyService.formatCurrency(amount, currency);
  };

  const content = (
    <div className="space-y-6">
      {/* Amount Input */}
      <div className="space-y-2">
        <Label htmlFor="amount">Amount</Label>
        <Input
          id="amount"
          type="number"
          min="0.01"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
          placeholder="Enter amount"
        />
      </div>

      {/* Currency Selection */}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 items-end">
        <div className="space-y-2">
          <Label htmlFor="from-currency">From</Label>
          <Select value={fromCurrency} onValueChange={setFromCurrency}>
            <SelectTrigger>
              <SelectValue placeholder="Select currency" />
            </SelectTrigger>
            <SelectContent>
              {currencies.map((currency) => (
                <SelectItem key={currency} value={currency}>
                  {currency} - {currencyService.getCurrencySymbol(currency)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button
          variant="outline"
          size="icon"
          onClick={swapCurrencies}
          className="mb-0"
        >
          <ArrowRight className="h-4 w-4" />
        </Button>

        <div className="space-y-2">
          <Label htmlFor="to-currency">To</Label>
          <Select value={toCurrency} onValueChange={setToCurrency}>
            <SelectTrigger>
              <SelectValue placeholder="Select currency" />
            </SelectTrigger>
            <SelectContent>
              {currencies.map((currency) => (
                <SelectItem key={currency} value={currency}>
                  {currency} - {currencyService.getCurrencySymbol(currency)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Conversion Result */}
      {conversion && (
        <div className="space-y-4">
          <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-700 dark:text-blue-300">
                  {formatCurrency(conversion.amount, conversion.from)}
                </p>
                <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">
                  {formatCurrency(conversion.convertedAmount, conversion.to)}
                </p>
              </div>
              <div className="text-right">
                <div className="flex items-center text-sm text-blue-700 dark:text-blue-300">
                  <TrendingUp className="h-4 w-4 mr-1" />
                  Rate: {conversion.rate.toFixed(4)}
                </div>
                <p className="text-xs text-blue-600 dark:text-blue-400">
                  1 {conversion.from} = {conversion.rate.toFixed(4)} {conversion.to}
                </p>
              </div>
            </div>
          </div>

          <div className="text-xs text-muted-foreground">
            Last updated: {new Date(conversion.timestamp).toLocaleString()}
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 p-3 rounded-lg">
          <p className="text-red-700 dark:text-red-300 text-sm">{error}</p>
        </div>
      )}

      {/* Manual Convert Button */}
      <Button
        onClick={convertCurrency}
        disabled={loading || amount <= 0}
        className="w-full"
      >
        {loading ? (
          <>
            <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
            Converting...
          </>
        ) : (
          <>
            <RefreshCw className="h-4 w-4 mr-2" />
            Convert Currency
          </>
        )}
      </Button>
    </div>
  );

  if (!showInCard) {
    return content;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5" />
          Currency Converter
        </CardTitle>
      </CardHeader>
      <CardContent>
        {content}
      </CardContent>
    </Card>
  );
}
