import { DashboardLayout } from '@/components/layouts/dashboard-layout';
import { CurrencyConverter } from '@/components/currency/currency-converter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calculator, Globe, TrendingUp } from 'lucide-react';

export default function CurrencyPage() {
  return (
    <DashboardLayout
      breadcrumbs={[
        { title: "Dashboard", href: "/dashboard" },
        { title: "Currency Converter" }
      ]}
    >
      <div className="space-y-8">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Currency Converter</h1>
          <p className="text-muted-foreground">
            Convert between currencies with real-time exchange rates for accurate international invoicing and expense tracking.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main Converter */}
          <div className="lg:col-span-2">
            <CurrencyConverter showInCard={true} />
          </div>

          {/* Info Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  Supported Currencies
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="grid grid-cols-2 gap-2">
                    <div>🇺🇸 USD - US Dollar</div>
                    <div>🇪🇺 EUR - Euro</div>
                    <div>🇬🇧 GBP - British Pound</div>
                    <div>🇨🇦 CAD - Canadian Dollar</div>
                    <div>🇦🇺 AUD - Australian Dollar</div>
                    <div>🇯🇵 JPY - Japanese Yen</div>
                    <div>🇨🇭 CHF - Swiss Franc</div>
                    <div>🇨🇳 CNY - Chinese Yuan</div>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-3">
                  And many more currencies supported via ExchangeRate-API
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Features
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    <Calculator className="h-4 w-4 text-green-600" />
                    Real-time exchange rates
                  </li>
                  <li className="flex items-center gap-2">
                    <Calculator className="h-4 w-4 text-green-600" />
                    1-hour cached rates
                  </li>
                  <li className="flex items-center gap-2">
                    <Calculator className="h-4 w-4 text-green-600" />
                    Cross-currency conversion
                  </li>
                  <li className="flex items-center gap-2">
                    <Calculator className="h-4 w-4 text-green-600" />
                    Professional formatting
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Usage Tips</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  <div>
                    <strong className="text-foreground">Invoice Creation:</strong>
                    <p className="text-muted-foreground">
                      Use converter when creating international invoices to show amounts in client currency.
                    </p>
                  </div>
                  <div>
                    <strong className="text-foreground">Expense Tracking:</strong>
                    <p className="text-muted-foreground">
                      Convert foreign expenses to your base currency for accurate financial reporting.
                    </p>
                  </div>
                  <div>
                    <strong className="text-foreground">Rate Updates:</strong>
                    <p className="text-muted-foreground">
                      Rates are updated every hour. For critical transactions, verify current rates.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
