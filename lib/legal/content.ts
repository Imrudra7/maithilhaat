export interface LegalSection {
  title: string;
  body: string[];
}

export const LEGAL_META = {
  brand: "MaithilHaat",
  domain: "maithilart.in",
  supportEmail: "support@maithilart.in",
  location: "Darbhanga, Bihar — 846004",
  effectiveDate: "December 2026",
} as const;

export const PRIVACY_POLICY_SECTIONS: LegalSection[] = [
  {
    title: "1. Information We Collect",
    body: [
      "Account Information: When you register or sign in (including via Google OAuth 2.0), we collect your name, email address, and optional profile details such as your phone number and saved delivery addresses.",
      "Order & Transaction Data: Items purchased, shipping address, billing totals, applied promo codes, and payment confirmation references.",
      "Device & Usage Signals: Basic technical logs (IP address, browser type, and session cookies) used strictly for security, fraud prevention, rate limiting, and site reliability.",
    ],
  },
  {
    title: "2. How We Use Your Information",
    body: [
      "To process, package, ship, and track your MaithilHaat orders and send transactional updates (order confirmation, dispatch, delivery, and password reset emails).",
      "To synchronize your shopping bag and saved wishlist seamlessly across devices once you sign in.",
      "To prevent unauthorized access, abuse, and duplicate transactions through idempotent security checks.",
    ],
  },
  {
    title: "3. Payment Security",
    body: [
      "All online payments are processed through PCI-DSS compliant payment gateways (Razorpay and verified UPI rails). MaithilHaat never stores your credit/debit card numbers, CVV, or UPI PINs on our servers.",
    ],
  },
  {
    title: "4. Google Sign-In & Third-Party Services",
    body: [
      "If you choose 'Continue with Google', we only request your basic identity profile (name and verified email address) to authenticate or link your existing MaithilHaat account. We do not access your contacts, Drive, or other Google services.",
      "We share only the minimum necessary delivery details (name, address, phone) with our shipping partners to fulfill your orders. We never sell or rent your personal data to third-party advertisers.",
    ],
  },
  {
    title: "5. Cookies & Local Storage",
    body: [
      "We use secure HTTP-only cookies for authentication sessions and browser local storage to preserve guest cart/wishlist items and your preferred Light/Dark theme.",
    ],
  },
  {
    title: "6. Your Rights & Data Deletion",
    body: [
      "You may view or update your profile and addresses anytime from your Collector Profile page. To request account deletion or a copy of your stored data, email us at support@maithilart.in from your registered email address and we will process it within 7 business days.",
    ],
  },
  {
    title: "7. Contact & Grievance Officer",
    body: [
      "For any privacy questions or concerns under the Information Technology Act, 2000 and applicable Indian data protection laws, please contact MaithilHaat Support at support@maithilart.in (Darbhanga, Bihar — 846004).",
    ],
  },
];

export const TERMS_SECTIONS: LegalSection[] = [
  {
    title: "1. Acceptance of Terms",
    body: [
      "By accessing or placing an order on maithilart.in ('MaithilHaat'), you agree to be bound by these Terms & Conditions and our Privacy Policy. If you do not agree, please discontinue use of the platform.",
    ],
  },
  {
    title: "2. Handmade Artwork & Natural Variations",
    body: [
      "Every Madhubani painting, Sikki craft, and handloom piece on MaithilHaat is individually handcrafted by artisans. Subtle variations in brushwork, natural pigment tone, or weave texture are inherent hallmarks of authentic handmade art and are not considered defects.",
    ],
  },
  {
    title: "3. Pricing, Promo Codes & Payments",
    body: [
      "All prices are listed in Indian Rupees (INR) inclusive of applicable taxes unless stated otherwise. Promotional coupon codes are subject to minimum order value, per-user limits, global caps, and expiry dates.",
      "Orders are confirmed upon successful payment via Razorpay/UPI or upon Cash on Delivery confirmation. We reserve the right to cancel orders in case of obvious pricing errors or suspected fraudulent activity.",
    ],
  },
  {
    title: "4. Shipping, Cancellations & Returns",
    body: [
      "Orders are dispatched from our Darbhanga/Madhubani hub with protective archival packaging. Standard delivery across India takes 4–8 business days depending on destination pincode.",
      "Cancellations: You may cancel an order directly from your Order History before it is shipped.",
      "Damaged or Incorrect Items: If an artwork arrives damaged in transit or differs materially from your order, please email unboxing photos to support@maithilart.in within 48 hours of delivery for a free replacement or full refund.",
    ],
  },
  {
    title: "5. Intellectual Property",
    body: [
      "All original artwork designs, photography, branding, and site content belong to MaithilHaat and its partner artisans. Purchasing a physical artwork grants ownership of the physical piece, not commercial reproduction rights.",
    ],
  },
  {
    title: "6. Account Responsibility",
    body: [
      "You are responsible for maintaining the confidentiality of your account credentials and for all activity under your account. Please notify support@maithilart.in immediately if you suspect unauthorized access.",
    ],
  },
  {
    title: "7. Governing Law & Jurisdiction",
    body: [
      "These Terms are governed by the laws of India. Any disputes arising from use of MaithilHaat shall be subject to the exclusive jurisdiction of the courts in Darbhanga, Bihar.",
    ],
  },
];
