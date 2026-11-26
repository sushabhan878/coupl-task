// Static values from the supplied home-screen reference; no backend is used.
export const coupleProfile = {
  members: [
    { name: 'Shagun Kalra', initials: 'SK', role: 'Primary profile' },
    { name: 'Khushali Verma', initials: 'KV', role: 'Partner profile' },
  ],
  card: {
    name: 'RuPay Platinum Coupl Card',
    number: '3456 5678 2728 6778',
    expiry: '12/28',
    cvv: '234',
  },
  // Reserved example domain: copying/sharing works, but this is not a live page.
  profileUrl: 'https://coupl.example/u/shagun-khushali',
} as const;
