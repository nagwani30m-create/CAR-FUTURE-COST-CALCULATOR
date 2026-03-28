/**
 * Car Future Cost Predictor (India) - Core Logic Engine
 * 
 * This engine uses a combination of:
 * 1. Brand Multipliers (Maruti, Hyundai, Honda, German, etc.)
 * 2. Age-Based Wear (0-3, 3-5, 5-8, 8+ years)
 * 3. KM-Based Component Failure (60k, 80k, 100k milestones)
 * 4. City Tier Adjustments (Tier 1, 2, 3)
 * 5. Driving Pattern Impact (City vs Highway)
 * 6. Service History & Condition Weights
 * 7. 12-Month Future Event Simulation
 */

export type FuelType = 'Petrol' | 'Diesel' | 'CNG' | 'Electric';
export type Transmission = 'Manual' | 'Automatic';
export type CityTier = 'Tier 1' | 'Tier 2' | 'Tier 3';
export type DrivingPattern = 'City' | 'Highway' | 'Mixed';
export type ServiceHistory = 'Full' | 'Partial' | 'Unknown';
export type CarCondition = 'Excellent' | 'Good' | 'Average' | 'Poor';

export interface CarInput {
  brand: string;
  model: string;
  year: number;
  km: number;
  fuelType: FuelType;
  transmission: Transmission;
  cityTier: CityTier;
  drivingPattern: DrivingPattern;
  ownershipCount: number;
  serviceHistory: ServiceHistory;
  condition: CarCondition;
}

export interface PredictionResult {
  totalCostRange: [number, number];
  monthlyBreakdown: { month: string; cost: number; event: string }[];
  componentCosts: { name: string; cost: number; risk: number }[];
  riskScore: number;
  verdict: 'Good Buy' | 'Buy with Caution' | 'Avoid';
  confidenceLevel: number;
  hiddenAlerts: string[];
  worstCase: number;
  bestCase: number;
  costVsValuePercent: number;
}

// Sample Brand Database
const BRAND_DATA: Record<string, { multiplier: number; reliability: number }> = {
  'Maruti Suzuki': { multiplier: 1.0, reliability: 90 },
  'Hyundai': { multiplier: 1.2, reliability: 85 },
  'Tata': { multiplier: 1.1, reliability: 80 },
  'Mahindra': { multiplier: 1.15, reliability: 82 },
  'Honda': { multiplier: 1.3, reliability: 88 },
  'Toyota': { multiplier: 1.25, reliability: 95 },
  'Volkswagen': { multiplier: 1.8, reliability: 75 },
  'Skoda': { multiplier: 1.85, reliability: 72 },
  'Ford': { multiplier: 1.5, reliability: 78 },
  'MG': { multiplier: 1.4, reliability: 80 },
  'Kia': { multiplier: 1.25, reliability: 84 },
  'BMW': { multiplier: 2.5, reliability: 70 },
  'Mercedes-Benz': { multiplier: 2.6, reliability: 72 },
  'Audi': { multiplier: 2.7, reliability: 68 },
};

// Base Maintenance Costs (Annual)
const BASE_ANNUAL_COST = 8000; // Standard hatchback service

export function predictCosts(input: CarInput): PredictionResult {
  const currentYear = new Date().getFullYear();
  const age = currentYear - input.year;
  const brandInfo = BRAND_DATA[input.brand] || { multiplier: 1.3, reliability: 80 };

  let multiplier = brandInfo.multiplier;

  // 1. Age-Based Wear
  if (age <= 3) multiplier *= 0.8;
  else if (age <= 5) multiplier *= 1.2;
  else if (age <= 8) multiplier *= 1.6;
  else multiplier *= 2.2;

  // 2. KM-Based Component Failure
  const kmRiskMultiplier = 1 + (input.km / 100000) * 0.5;
  multiplier *= kmRiskMultiplier;

  // 3. City Tier Adjustment
  if (input.cityTier === 'Tier 1') multiplier *= 1.2;
  else if (input.cityTier === 'Tier 3') multiplier *= 0.9;

  // 4. Driving Pattern
  if (input.drivingPattern === 'City') multiplier *= 1.15; // More wear on clutch/brakes

  // 5. Service History
  if (input.serviceHistory === 'Full') multiplier *= 0.8;
  else if (input.serviceHistory === 'Unknown') multiplier *= 1.25;

  // 6. Condition
  if (input.condition === 'Excellent') multiplier *= 0.85;
  else if (input.condition === 'Average') multiplier *= 1.2;
  else if (input.condition === 'Poor') multiplier *= 1.5;

  // Fuel Type Adjustments
  if (input.fuelType === 'Diesel') multiplier *= 1.2;
  if (input.fuelType === 'Electric') multiplier *= 0.6; // Lower maintenance

  // Calculate Component Costs
  const base = BASE_ANNUAL_COST * multiplier;
  const componentCosts = [
    { name: 'Engine & Transmission', cost: base * 0.35, risk: age > 8 ? 70 : 20 },
    { name: 'Suspension', cost: base * 0.2, risk: input.km > 80000 ? 60 : 15 },
    { name: 'Brakes & Tyres', cost: base * 0.15, risk: input.km > 60000 ? 80 : 30 },
    { name: 'Electricals', cost: base * 0.15, risk: age > 5 ? 40 : 10 },
    { name: 'Consumables', cost: base * 0.15, risk: 10 },
  ];

  const totalBase = componentCosts.reduce((sum, c) => sum + c.cost, 0);

  // Future Event Simulation (12 Months)
  const months = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
  const monthlyBreakdown = months.map((month, i) => {
    let cost = totalBase / 12;
    let event = 'Regular Maintenance';

    if (i === 2) { event = 'Minor Service'; cost += 2000 * multiplier; }
    if (i === 5 && input.km > 60000) { event = 'Tyre Check/Rotation'; cost += 1500 * multiplier; }
    if (i === 8 && input.km > 80000) { event = 'Brake Pad Replacement Prob.'; cost += 4000 * multiplier; }
    if (i === 11) { event = 'Major Annual Service'; cost += 6000 * multiplier; }

    // Random Probability Repairs
    if (Math.random() < 0.1) { event = 'Battery Replacement'; cost += 5000 * multiplier; }
    if (input.km > 80000 && Math.random() < 0.2) { event = 'Clutch Overhaul Risk'; cost += 12000 * multiplier; }

    return { month, cost: Math.round(cost), event };
  });

  const totalYearly = monthlyBreakdown.reduce((sum, m) => sum + m.cost, 0);
  const minCost = totalYearly * 0.85;
  const maxCost = totalYearly * 1.25;

  // Risk Score (0-100)
  let riskScore = (age * 5) + (input.km / 5000) + (input.ownershipCount * 10);
  if (input.condition === 'Poor') riskScore += 30;
  if (input.serviceHistory === 'Unknown') riskScore += 20;
  riskScore = Math.min(100, Math.round(riskScore));

  // Verdict
  let verdict: 'Good Buy' | 'Buy with Caution' | 'Avoid' = 'Good Buy';
  if (riskScore > 70) verdict = 'Avoid';
  else if (riskScore > 40) verdict = 'Buy with Caution';

  // Hidden Alerts
  const hiddenAlerts = [];
  if (input.km > 80000 && input.fuelType === 'Diesel') hiddenAlerts.push('High risk of Injector failure (₹40k+)');
  if (age > 10) hiddenAlerts.push('Fitness Certificate (FC) renewal due soon');
  if (input.transmission === 'Automatic' && age > 7) hiddenAlerts.push('Gearbox sensor failure probability (₹25k+)');
  if (input.brand.includes('Volkswagen') || input.brand.includes('Skoda')) hiddenAlerts.push('ABS Sensor failures common in this model');

  return {
    totalCostRange: [Math.round(minCost), Math.round(maxCost)],
    monthlyBreakdown,
    componentCosts,
    riskScore,
    verdict,
    confidenceLevel: input.serviceHistory === 'Full' ? 95 : 70,
    hiddenAlerts,
    worstCase: Math.round(maxCost * 1.5),
    bestCase: Math.round(minCost * 0.9),
    costVsValuePercent: Math.round((totalYearly / (600000)) * 100), // Assuming 6L avg car value for demo
  };
}
