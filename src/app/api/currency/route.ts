import { NextRequest, NextResponse } from 'next/server';
import currencyService from '@/lib/services/currency';

// GET /api/currency - Get supported currencies
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');

    if (action === 'currencies') {
      // Return list of supported currencies
      const currencies = await currencyService.getSupportedCurrencies();
      return NextResponse.json({
        success: true,
        data: currencies
      });
    }

    if (action === 'rates') {
      // Return exchange rates for a specific base currency
      const base = searchParams.get('base') || 'USD';
      const rates = await currencyService.getExchangeRates(base);
      return NextResponse.json({
        success: true,
        data: rates
      });
    }

    if (action === 'convert') {
      // Convert currency
      const amount = parseFloat(searchParams.get('amount') || '0');
      const from = searchParams.get('from') || 'USD';
      const to = searchParams.get('to') || 'USD';

      if (amount <= 0) {
        return NextResponse.json({
          success: false,
          error: 'Amount must be greater than 0'
        }, { status: 400 });
      }

      const conversion = await currencyService.convertCurrency(amount, from, to);
      return NextResponse.json({
        success: true,
        data: conversion
      });
    }

    // Default response - return supported currencies
    const currencies = await currencyService.getSupportedCurrencies();
    return NextResponse.json({
      success: true,
      data: currencies
    });

  } catch (error) {
    console.error('Currency API error:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to process currency request'
    }, { status: 500 });
  }
}

// POST /api/currency/convert - Convert currency (alternative method)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { amount, from, to } = body;

    if (!amount || !from || !to) {
      return NextResponse.json({
        success: false,
        error: 'Missing required fields: amount, from, to'
      }, { status: 400 });
    }

    if (amount <= 0) {
      return NextResponse.json({
        success: false,
        error: 'Amount must be greater than 0'
      }, { status: 400 });
    }

    const conversion = await currencyService.convertCurrency(amount, from, to);
    return NextResponse.json({
      success: true,
      data: conversion
    });

  } catch (error) {
    console.error('Currency conversion error:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to convert currency'
    }, { status: 500 });
  }
}
