import { Router } from 'express';

const router = Router();

const GEOPOLITICS_DATA = [
  {
    id: 'geo-001',
    title: 'Strait of Hormuz Security & Middle East Crude Flows',
    region: 'Middle East / Persian Gulf',
    primaryCountries: ['Iran', 'Saudi Arabia', 'UAE', 'India'],
    severity: 'critical',
    verifiedFacts: [
      'Over 40% of Indian crude oil imports transit the Strait of Hormuz daily.',
      'Indian Navy deployed INS Kolkata and offshore patrol vessels under Operation Sankalp for merchant escort.',
      'Insurance risk premiums for Arabian Gulf chartering remain elevated at 0.35% of ship hull value.'
    ],
    unconfirmedReports: [
      'Potential closure threats reported on non-state maritime advisory channels.'
    ],
    transmissionToIndia: [
      'Direct risk to Indian Current Account Deficit (CAD): Every $10/bbl jump expands CAD by ~0.5% of GDP.',
      'Upstream pressure on domestic retail petrol/diesel marketing margins for OMCs (IOCL, BPCL, HPCL).',
      'Potential rupee weakness toward 84.30 vs USD on foreign exchange demand from oil refiners.'
    ],
    scenarios: {
      bullishForIndia: 'OPEC+ unlocks spare capacity to offset regional disruptions, keeping Brent capped under $75/bbl.',
      bearishForIndia: 'Escalation damages regional export terminals, spiking Brent toward $95/bbl and pushing USD/INR past 84.50.',
      neutral: 'Diplomatic de-escalation allows regular tanker convoys under naval escort.'
    },
    confidenceLevel: 'High (82%)',
    lastUpdated: new Date().toISOString()
  },
  {
    id: 'geo-002',
    title: 'Rupee-Rouble Bilateral Settlement Mechanism & Energy Logistics',
    region: 'Eurasia / South Asia',
    primaryCountries: ['Russia', 'India'],
    severity: 'moderate',
    verifiedFacts: [
      'Russia remains India’s largest supplier of seaborne crude oil, accounting for ~36% of monthly intake.',
      'RBI approved 22 Special Rupee Vostro Accounts (SRVA) across leading banks for non-dollar bilateral settlement.',
      'Discount on Urals crude to Brent narrowed to $3.50-$4.00 per barrel.'
    ],
    unconfirmedReports: [
      'Secondary sanctions pressure on intermediary payment banks in UAE/Central Asia.'
    ],
    transmissionToIndia: [
      'Saves foreign exchange reserves of roughly $3-5 billion annually in dollar outlays.',
      'Accumulated rupee surplus in Russian accounts being channeled into Indian infrastructure bonds and defense parts.'
    ],
    scenarios: {
      bullishForIndia: 'Expanded trade in agriculture and machinery balances the bilateral deficit.',
      bearishForIndia: 'US Treasury secondary sanctions constrain tanker fleet availability.',
      neutral: 'Settlement continues in UAE Dirhams and Rupees with minor bank clearance friction.'
    },
    confidenceLevel: 'Very High (90%)',
    lastUpdated: new Date().toISOString()
  }
];

router.get('/', (req, res) => {
  res.json(GEOPOLITICS_DATA);
});

export default router;
