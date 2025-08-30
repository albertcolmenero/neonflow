import axios from 'axios';

export interface ExchangeRateData {
  success: boolean;
  timestamp: number;
  base: string;
  date: string;
  rates: Record<string, number>;
}

export interface CurrencyConversion {
  from: string;
  to: string;
  amount: number;
  convertedAmount: number;
  rate: number;
  timestamp: number;
}

class CurrencyService {
  private cache: Map<string, { data: ExchangeRateData; timestamp: number }> = new Map();
  private readonly CACHE_DURATION = 60 * 60 * 1000; // 1 hour in milliseconds
  private readonly API_KEY = process.env.EXCHANGE_RATE_API_KEY;
  private readonly BASE_URL = 'https://v6.exchangerate-api.com/v6';

  /**
   * Get exchange rates for a specific base currency
   */
  async getExchangeRates(baseCurrency: string = 'USD'): Promise<ExchangeRateData> {
    const cacheKey = `rates_${baseCurrency}`;

    // Check cache first
    const cached = this.cache.get(cacheKey);
    if (cached && (Date.now() - cached.timestamp) < this.CACHE_DURATION) {
      return cached.data;
    }

    // If no API key is configured, use fallback rates
    if (!this.API_KEY || this.API_KEY === 'your-api-key-here') {
      console.warn('ExchangeRate-API key not configured, using fallback rates');
      return this.getFallbackExchangeRates(baseCurrency);
    }

    try {
      const url = `${this.BASE_URL}/${this.API_KEY}/latest/${baseCurrency}`;
      const response = await axios.get<ExchangeRateData>(url);

      if (response.data.success) {
        // Cache the result
        this.cache.set(cacheKey, {
          data: response.data,
          timestamp: Date.now()
        });

        return response.data;
      } else {
        throw new Error('Exchange rate API returned error');
      }
    } catch (error) {
      console.error('Error fetching exchange rates:', error);

      // Return cached data if available, even if expired
      if (cached) {
        console.warn('Using expired cached exchange rates due to API error');
        return cached.data;
      }

      // Fall back to default rates if API fails
      console.warn('Falling back to default exchange rates due to API error');
      return this.getFallbackExchangeRates(baseCurrency);
    }
  }

  /**
   * Convert currency amount from one currency to another
   */
  async convertCurrency(
    amount: number,
    fromCurrency: string,
    toCurrency: string
  ): Promise<CurrencyConversion> {
    if (fromCurrency === toCurrency) {
      return {
        from: fromCurrency,
        to: toCurrency,
        amount,
        convertedAmount: amount,
        rate: 1,
        timestamp: Date.now()
      };
    }

    // Get exchange rates with USD as base for consistency
    const ratesData = await this.getExchangeRates('USD');

    // If converting from USD, use direct rate
    if (fromCurrency === 'USD') {
      const rate = ratesData.rates[toCurrency];
      if (!rate) {
        throw new Error(`Exchange rate not available for ${toCurrency}`);
      }

      return {
        from: fromCurrency,
        to: toCurrency,
        amount,
        convertedAmount: amount * rate,
        rate,
        timestamp: ratesData.timestamp * 1000
      };
    }

    // If converting to USD, use inverse rate
    if (toCurrency === 'USD') {
      const rate = ratesData.rates[fromCurrency];
      if (!rate) {
        throw new Error(`Exchange rate not available for ${fromCurrency}`);
      }

      return {
        from: fromCurrency,
        to: toCurrency,
        amount,
        convertedAmount: amount / rate,
        rate: 1 / rate,
        timestamp: ratesData.timestamp * 1000
      };
    }

    // For cross-currency conversion, convert through USD
    const fromRate = ratesData.rates[fromCurrency];
    const toRate = ratesData.rates[toCurrency];

    if (!fromRate || !toRate) {
      throw new Error(`Exchange rates not available for ${fromCurrency} or ${toCurrency}`);
    }

    const usdAmount = amount / fromRate;
    const finalAmount = usdAmount * toRate;
    const rate = toRate / fromRate;

    return {
      from: fromCurrency,
      to: toCurrency,
      amount,
      convertedAmount: finalAmount,
      rate,
      timestamp: ratesData.timestamp * 1000
    };
  }

  /**
   * Get fallback exchange rates when API is not available
   */
  private getFallbackExchangeRates(baseCurrency: string = 'USD'): ExchangeRateData {
    // Fallback exchange rates (approximate as of 2024)
    const fallbackRates: Record<string, Record<string, number>> = {
      USD: {
        EUR: 0.85,
        GBP: 0.73,
        CAD: 1.25,
        AUD: 1.35,
        JPY: 110.0,
        CHF: 0.92,
        CNY: 6.45,
        SEK: 8.5,
        NZD: 1.4,
      },
      EUR: {
        USD: 1.18,
        GBP: 0.86,
        CAD: 1.47,
        AUD: 1.59,
        JPY: 129.0,
        CHF: 1.08,
        CNY: 7.6,
        SEK: 10.0,
        NZD: 1.65,
      },
      GBP: {
        USD: 1.37,
        EUR: 1.16,
        CAD: 1.71,
        AUD: 1.85,
        JPY: 150.0,
        CHF: 1.26,
        CNY: 8.8,
        SEK: 11.6,
        NZD: 1.92,
      }
    };

    const rates = fallbackRates[baseCurrency.toUpperCase()] || fallbackRates.USD;

    return {
      success: true,
      timestamp: Date.now(),
      base: baseCurrency.toUpperCase(),
      date: new Date().toISOString().split('T')[0],
      rates
    };
  }

  /**
   * Get supported currencies
   */
  async getSupportedCurrencies(): Promise<string[]> {
    // If API key is not configured, return fallback currencies
    if (!this.API_KEY || this.API_KEY === 'your-api-key-here') {
      return ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'CHF', 'CNY', 'SEK', 'NZD'];
    }

    try {
      const ratesData = await this.getExchangeRates('USD');
      return ['USD', ...Object.keys(ratesData.rates).sort()];
    } catch (error) {
      console.error('Error fetching supported currencies:', error);
      // Return common currencies as fallback
      return ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'CHF', 'CNY', 'SEK', 'NZD'];
    }
  }

  /**
   * Format currency amount with proper locale
   */
  formatCurrency(amount: number, currency: string, locale: string = 'en-US'): string {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(amount);
  }

  /**
   * Get currency symbol for a given currency code
   */
  getCurrencySymbol(currency: string): string {
    const symbols: Record<string, string> = {
      USD: '$',
      EUR: '€',
      GBP: '£',
      JPY: '¥',
      CAD: 'C$',
      AUD: 'A$',
      CHF: 'CHF',
      CNY: '¥',
      SEK: 'kr',
      NZD: 'NZ$',
      NOK: 'kr',
      DKK: 'kr',
      SGD: 'S$',
      HKD: 'HK$',
      KRW: '₩',
      INR: '₹',
      BRL: 'R$',
      MXN: '$',
      ZAR: 'R',
      TRY: '₺',
      RUB: '₽',
      PLN: 'zł',
      THB: '฿',
      IDR: 'Rp',
      MYR: 'RM',
    };

    return symbols[currency.toUpperCase()] || currency.toUpperCase();
  }

  /**
   * Clear cache (useful for testing or manual refresh)
   */
  clearCache(): void {
    this.cache.clear();
  }

  /**
   * Get cache statistics
   */
  getCacheStats(): { size: number; entries: string[] } {
    return {
      size: this.cache.size,
      entries: Array.from(this.cache.keys())
    };
  }
}

// Export singleton instance
export const currencyService = new CurrencyService();

export default currencyService;
