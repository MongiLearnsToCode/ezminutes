// src/lib/pricingManager.ts
export interface PricingPlan {
  id: string;
  name: string;
  price: number;
  period: 'month' | 'year';
  description: string;
  features: string[];
  limitations?: string[];
  cta: string;
  popular?: boolean;
  maxGenerations?: number;
}

export interface Feature {
  id: string;
  name: string;
  description: string;
  availableInPlans: string[];
  comingSoon?: boolean;
}

// Pricing plans
export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    period: 'month',
    description: 'Perfect for individuals getting started',
    features: [
      'Up to 3 meeting minutes per month',
      'Basic formatting',
      'Email support'
    ],
    limitations: [
      'Limited to 3 generations per month',
      'No priority processing',
      'Basic export options'
    ],
    cta: 'Get Started',
    maxGenerations: 3
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 9.99,
    period: 'month',
    description: 'For professionals and teams',
    features: [
      'Unlimited meeting minutes',
      'Advanced formatting options',
      'Priority processing',
      'Export to PDF, Word, and other formats',
      'Email and chat support'
    ],
    cta: 'Upgrade to Pro',
    popular: true,
    maxGenerations: Infinity
  },
  {
    id: 'team',
    name: 'Team',
    price: 29.99,
    period: 'month',
    description: 'For teams and organizations',
    features: [
      'Everything in Pro',
      'Team collaboration',
      'Shared templates',
      'Advanced analytics',
      'Dedicated account manager',
      'SLA guarantee'
    ],
    cta: 'Upgrade to Team',
    maxGenerations: Infinity
  }
];

// Features
export const FEATURES: Feature[] = [
  {
    id: 'unlimited',
    name: 'Unlimited Generations',
    description: 'Generate as many meeting minutes as you need',
    availableInPlans: ['pro', 'team']
  },
  {
    id: 'formats',
    name: 'Multiple Export Formats',
    description: 'Export to PDF, Word, and other formats',
    availableInPlans: ['pro', 'team']
  },
  {
    id: 'priority',
    name: 'Priority Processing',
    description: 'Get your minutes faster with priority processing',
    availableInPlans: ['pro', 'team']
  },
  {
    id: 'collaboration',
    name: 'Team Collaboration',
    description: 'Work together with your team on meeting minutes',
    availableInPlans: ['team']
  },
  {
    id: 'templates',
    name: 'Custom Templates',
    description: 'Create and use custom meeting templates',
    availableInPlans: ['team'],
    comingSoon: true
  },
  {
    id: 'analytics',
    name: 'Advanced Analytics',
    description: 'Get insights into your meeting patterns',
    availableInPlans: ['team'],
    comingSoon: true
  }
];

// Get a pricing plan by ID
export function getPricingPlanById(id: string): PricingPlan | undefined {
  return PRICING_PLANS.find(plan => plan.id === id);
}

// Get features for a specific plan
export function getFeaturesForPlan(planId: string): Feature[] {
  return FEATURES.filter(feature => 
    feature.availableInPlans.includes(planId)
  );
}

// Check if a feature is available in a plan
export function isFeatureAvailableInPlan(featureId: string, planId: string): boolean {
  const feature = FEATURES.find(f => f.id === featureId);
  return feature ? feature.availableInPlans.includes(planId) : false;
}

// Get the next plan for upgrade
export function getNextPlanForUpgrade(currentPlanId: string): PricingPlan | undefined {
  const currentIndex = PRICING_PLANS.findIndex(plan => plan.id === currentPlanId);
  if (currentIndex >= 0 && currentIndex < PRICING_PLANS.length - 1) {
    return PRICING_PLANS[currentIndex + 1];
  }
  return undefined;
}

// Format price for display
export function formatPrice(price: number, period: 'month' | 'year'): string {
  if (price === 0) {
    return 'Free';
  }
  
  const formattedPrice = price.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  });
  
  return `${formattedPrice}/${period}`;
}