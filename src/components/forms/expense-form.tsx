'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Plus, Calculator } from 'lucide-react';
import { CurrencyConverter } from '@/components/currency/currency-converter';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown } from 'lucide-react';

interface ExpenseFormData {
  amount: number;
  currency: string;
  category: string;
  description: string;
  vendor: string;
  location: string;
  expenseDate: string;
  isTaxDeductible: boolean;
  deductionPercentage: number;
  notes: string;
  tags: string[];
  // Mileage specific fields
  mileage?: {
    startingLocation: string;
    endingLocation: string;
    miles: number;
    purpose: string;
    roundTrip: boolean;
  };
}

const expenseCategories = [
  { value: 'TRAVEL_FLIGHTS', label: 'Travel - Flights', group: 'Travel' },
  { value: 'TRAVEL_MILEAGE', label: 'Travel - Mileage', group: 'Travel' },
  { value: 'TRAVEL_LODGING', label: 'Travel - Lodging', group: 'Travel' },
  { value: 'TRAVEL_MEALS', label: 'Travel - Meals', group: 'Travel' },
  { value: 'OFFICE_RENT', label: 'Office - Rent', group: 'Office' },
  { value: 'OFFICE_UTILITIES', label: 'Office - Utilities', group: 'Office' },
  { value: 'OFFICE_EQUIPMENT', label: 'Office - Equipment', group: 'Office' },
  { value: 'OFFICE_SUPPLIES', label: 'Office - Supplies', group: 'Office' },
  { value: 'OFFICE_SOFTWARE', label: 'Office - Software', group: 'Office' },
  { value: 'OFFICE_INTERNET', label: 'Office - Internet', group: 'Office' },
  { value: 'MARKETING_ADVERTISING', label: 'Marketing - Advertising', group: 'Marketing' },
  { value: 'MARKETING_EVENTS', label: 'Marketing - Events', group: 'Marketing' },
  { value: 'PROFESSIONAL_FEES', label: 'Professional - Fees', group: 'Professional' },
  { value: 'PROFESSIONAL_TRAINING', label: 'Professional - Training', group: 'Professional' },
  { value: 'PROFESSIONAL_LICENCES', label: 'Professional - Licenses', group: 'Professional' },
  { value: 'INSURANCE_HEALTH', label: 'Insurance - Health', group: 'Insurance' },
  { value: 'INSURANCE_BUSINESS', label: 'Insurance - Business', group: 'Insurance' },
  { value: 'INSURANCE_LIABILITY', label: 'Insurance - Liability', group: 'Insurance' },
  { value: 'VEHICLE_LEASE', label: 'Vehicle - Lease', group: 'Vehicle' },
  { value: 'VEHICLE_MAINTENANCE', label: 'Vehicle - Maintenance', group: 'Vehicle' },
  { value: 'VEHICLE_FUEL', label: 'Vehicle - Fuel', group: 'Vehicle' },
  { value: 'HOME_OFFICE', label: 'Home Office', group: 'Other' },
  { value: 'MISCELLANEOUS', label: 'Miscellaneous', group: 'Other' },
];

const currencies = [
  { value: 'USD', label: 'USD ($)' },
  { value: 'EUR', label: 'EUR (€)' },
  { value: 'GBP', label: 'GBP (£)' },
  { value: 'CAD', label: 'CAD (C$)' },
  { value: 'AUD', label: 'AUD (A$)' },
];

export function ExpenseForm() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [currentTag, setCurrentTag] = useState('');
  const [showCurrencyConverter, setShowCurrencyConverter] = useState(false);

  const [formData, setFormData] = useState<ExpenseFormData>({
    amount: 0,
    currency: 'USD',
    category: '',
    description: '',
    vendor: '',
    location: '',
    expenseDate: new Date().toISOString().split('T')[0],
    isTaxDeductible: true,
    deductionPercentage: 100,
    notes: '',
    tags: [],
  });

  const isMileageCategory = formData.category === 'TRAVEL_MILEAGE';

  // Calculate mileage deduction
  const calculateMileageDeduction = () => {
    if (!isMileageCategory || !formData.mileage) return 0;

    const IRS_RATE = 0.67; // 2024 IRS standard mileage rate
    const miles = formData.mileage.roundTrip
      ? formData.mileage.miles * 2
      : formData.mileage.miles;

    return miles * IRS_RATE;
  };

  // Calculate deductible amount
  const calculateDeductibleAmount = () => {
    const baseAmount = isMileageCategory ? calculateMileageDeduction() : formData.amount;
    return baseAmount * (formData.deductionPercentage / 100);
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }

    if (!formData.category) {
      newErrors.category = 'Category is required';
    }

    if (formData.amount <= 0 && !isMileageCategory) {
      newErrors.amount = 'Amount must be greater than 0';
    }

    if (isMileageCategory && formData.mileage) {
      if (!formData.mileage.startingLocation.trim()) {
        newErrors.startingLocation = 'Starting location is required';
      }
      if (!formData.mileage.endingLocation.trim()) {
        newErrors.endingLocation = 'Ending location is required';
      }
      if (!formData.mileage.purpose.trim()) {
        newErrors.purpose = 'Business purpose is required for mileage';
      }
      if (formData.mileage.miles <= 0) {
        newErrors.miles = 'Miles must be greater than 0';
      }
    }

    const expenseDate = new Date(formData.expenseDate);
    if (expenseDate > new Date()) {
      newErrors.expenseDate = 'Expense date cannot be in the future';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCategoryChange = (category: string) => {
    setFormData(prev => ({
      ...prev,
      category,
      // Reset mileage data when changing away from mileage category
      mileage: category === 'TRAVEL_MILEAGE' ? prev.mileage || {
        startingLocation: '',
        endingLocation: '',
        miles: 0,
        purpose: '',
        roundTrip: false,
      } : undefined,
      // Reset amount if switching to mileage (will be calculated)
      amount: category === 'TRAVEL_MILEAGE' ? 0 : prev.amount,
    }));
  };

  const addTag = () => {
    if (currentTag.trim() && !formData.tags.includes(currentTag.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, currentTag.trim()]
      }));
      setCurrentTag('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    try {
      // Prepare the data for submission
      const submitData = {
        ...formData,
        amount: isMileageCategory ? calculateMileageDeduction() : formData.amount,
      };

      const response = await fetch('/api/expenses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submitData),
      });

      const result = await response.json();

      if (result.success) {
        router.push('/expenses');
      } else {
        setErrors({ submit: result.error || 'Failed to create expense' });
      }
    } catch (error) {
      console.error('Error creating expense:', error);
      setErrors({ submit: 'An error occurred while creating the expense' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle>Expense Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="description">Description *</Label>
              <Input
                id="description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="What was this expense for?"
                className={errors.description ? 'border-red-500' : ''}
              />
              {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description}</p>}
            </div>

            <div>
              <Label htmlFor="category">Category *</Label>
              <Select value={formData.category} onValueChange={handleCategoryChange}>
                <SelectTrigger className={errors.category ? 'border-red-500' : ''}>
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {['Travel', 'Office', 'Marketing', 'Professional', 'Insurance', 'Vehicle', 'Other'].map(group => (
                    <div key={group}>
                      <div className="px-2 py-1 text-sm font-semibold text-gray-500 uppercase tracking-wide">
                        {group}
                      </div>
                      {expenseCategories
                        .filter(cat => cat.group === group)
                        .map((category) => (
                          <SelectItem key={category.value} value={category.value}>
                            {category.label}
                          </SelectItem>
                        ))}
                    </div>
                  ))}
                </SelectContent>
              </Select>
              {errors.category && <p className="text-red-500 text-sm mt-1">{errors.category}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {!isMileageCategory && (
              <div>
                <Label htmlFor="amount">Amount *</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                    {formData.currency === 'USD' ? '$' :
                     formData.currency === 'EUR' ? '€' :
                     formData.currency === 'GBP' ? '£' :
                     formData.currency === 'CAD' ? 'C$' :
                     formData.currency === 'AUD' ? 'A$' : '$'}
                  </span>
                  <Input
                    id="amount"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.amount}
                    onChange={(e) => setFormData(prev => ({ ...prev, amount: parseFloat(e.target.value) || 0 }))}
                    className={`pl-8 ${errors.amount ? 'border-red-500' : ''}`}
                  />
                </div>
                {errors.amount && <p className="text-red-500 text-sm mt-1">{errors.amount}</p>}
              </div>
            )}

            <div>
              <Label htmlFor="currency">Currency</Label>
              <Select value={formData.currency} onValueChange={(value) =>
                setFormData(prev => ({ ...prev, currency: value }))
              }>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {currencies.map((currency) => (
                    <SelectItem key={currency.value} value={currency.value}>
                      {currency.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="expenseDate">Date *</Label>
              <Input
                id="expenseDate"
                type="date"
                value={formData.expenseDate}
                onChange={(e) => setFormData(prev => ({ ...prev, expenseDate: e.target.value }))}
                className={errors.expenseDate ? 'border-red-500' : ''}
              />
              {errors.expenseDate && <p className="text-red-500 text-sm mt-1">{errors.expenseDate}</p>}
            </div>
          </div>

          {/* Currency Converter */}
          <div className="mt-6">
            <Collapsible open={showCurrencyConverter} onOpenChange={setShowCurrencyConverter}>
              <CollapsibleTrigger asChild>
                <Button variant="outline" className="w-full">
                  <ChevronDown className="h-4 w-4 mr-2" />
                  {showCurrencyConverter ? 'Hide' : 'Show'} Currency Converter
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-4">
                <CurrencyConverter
                  defaultFrom={formData.currency}
                  defaultAmount={isMileageCategory ? calculateMileageDeduction() : formData.amount}
                  showInCard={false}
                />
              </CollapsibleContent>
            </Collapsible>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="vendor">Vendor</Label>
              <Input
                id="vendor"
                value={formData.vendor}
                onChange={(e) => setFormData(prev => ({ ...prev, vendor: e.target.value }))}
                placeholder="Who did you pay?"
              />
            </div>

            <div>
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                placeholder="Where was this expense incurred?"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Mileage Section (only for TRAVEL_MILEAGE category) */}
      {isMileageCategory && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-5 w-5" />
              Mileage Calculation
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="startingLocation">Starting Location *</Label>
                <Input
                  id="startingLocation"
                  value={formData.mileage?.startingLocation || ''}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    mileage: {
                      ...prev.mileage!,
                      startingLocation: e.target.value
                    }
                  }))}
                  placeholder="City, State"
                  className={errors.startingLocation ? 'border-red-500' : ''}
                />
                {errors.startingLocation && <p className="text-red-500 text-sm mt-1">{errors.startingLocation}</p>}
              </div>

              <div>
                <Label htmlFor="endingLocation">Ending Location *</Label>
                <Input
                  id="endingLocation"
                  value={formData.mileage?.endingLocation || ''}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    mileage: {
                      ...prev.mileage!,
                      endingLocation: e.target.value
                    }
                  }))}
                  placeholder="City, State"
                  className={errors.endingLocation ? 'border-red-500' : ''}
                />
                {errors.endingLocation && <p className="text-red-500 text-sm mt-1">{errors.endingLocation}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="miles">Miles *</Label>
                <Input
                  id="miles"
                  type="number"
                  min="0.1"
                  step="0.1"
                  value={formData.mileage?.miles || 0}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    mileage: {
                      ...prev.mileage!,
                      miles: parseFloat(e.target.value) || 0
                    }
                  }))}
                  className={errors.miles ? 'border-red-500' : ''}
                />
                {errors.miles && <p className="text-red-500 text-sm mt-1">{errors.miles}</p>}
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="roundTrip"
                  checked={formData.mileage?.roundTrip || false}
                  onCheckedChange={(checked) => setFormData(prev => ({
                    ...prev,
                    mileage: {
                      ...prev.mileage!,
                      roundTrip: checked as boolean
                    }
                  }))}
                />
                <Label htmlFor="roundTrip">Round Trip</Label>
              </div>
            </div>

            <div>
              <Label htmlFor="purpose">Business Purpose *</Label>
              <Textarea
                id="purpose"
                value={formData.mileage?.purpose || ''}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  mileage: {
                    ...prev.mileage!,
                    purpose: e.target.value
                  }
                }))}
                placeholder="Describe the business purpose of this trip..."
                rows={3}
                className={errors.purpose ? 'border-red-500' : ''}
              />
              {errors.purpose && <p className="text-red-500 text-sm mt-1">{errors.purpose}</p>}
            </div>

            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="font-medium text-blue-900 mb-2">Mileage Calculation</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-blue-700">Miles:</span>
                  <span className="ml-2 font-medium">
                    {formData.mileage ? (formData.mileage.roundTrip ? formData.mileage.miles * 2 : formData.mileage.miles) : 0}
                  </span>
                </div>
                <div>
                  <span className="text-blue-700">Rate:</span>
                  <span className="ml-2 font-medium">$0.67/mile</span>
                </div>
                <div className="col-span-2">
                  <span className="text-blue-700">Deduction:</span>
                  <span className="ml-2 font-medium text-lg">
                    {formData.currency} {calculateMileageDeduction().toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tax Information */}
      <Card>
        <CardHeader>
          <CardTitle>Tax Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="isTaxDeductible"
              checked={formData.isTaxDeductible}
              onCheckedChange={(checked) => setFormData(prev => ({
                ...prev,
                isTaxDeductible: checked as boolean
              }))}
            />
            <Label htmlFor="isTaxDeductible">This expense is tax deductible</Label>
          </div>

          {formData.isTaxDeductible && (
            <div>
              <Label htmlFor="deductionPercentage">Deduction Percentage</Label>
              <div className="flex items-center space-x-2">
                <Input
                  id="deductionPercentage"
                  type="number"
                  min="0"
                  max="100"
                  value={formData.deductionPercentage}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    deductionPercentage: parseFloat(e.target.value) || 0
                  }))}
                  className="w-24"
                />
                <span className="text-gray-500">%</span>
              </div>
            </div>
          )}

          {formData.isTaxDeductible && (
            <div className="bg-green-50 p-4 rounded-lg">
              <h4 className="font-medium text-green-900 mb-2">Tax Deduction Summary</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-green-700">Total Amount:</span>
                  <span className="ml-2 font-medium">
                    {formData.currency} {(isMileageCategory ? calculateMileageDeduction() : formData.amount).toFixed(2)}
                  </span>
                </div>
                <div>
                  <span className="text-green-700">Deductible Amount:</span>
                  <span className="ml-2 font-medium">
                    {formData.currency} {calculateDeductibleAmount().toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tags and Notes */}
      <Card>
        <CardHeader>
          <CardTitle>Additional Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              placeholder="Any additional notes about this expense..."
              rows={3}
            />
          </div>

          <div>
            <Label>Tags</Label>
            <div className="flex flex-wrap gap-2 mb-2">
              {formData.tags.map((tag, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    className="ml-1 text-blue-600 hover:text-blue-800"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                value={currentTag}
                onChange={(e) => setCurrentTag(e.target.value)}
                placeholder="Add a tag..."
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTag();
                  }
                }}
              />
              <Button type="button" variant="outline" onClick={addTag}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {errors.submit && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-red-800">{errors.submit}</p>
        </div>
      )}

      <div className="flex gap-4">
        <Button type="submit" disabled={isSubmitting} className="flex-1">
          {isSubmitting ? 'Creating Expense...' : 'Create Expense'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
