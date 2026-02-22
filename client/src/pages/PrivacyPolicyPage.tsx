import Navbar from "../components/sections/Navbar";
import Footer from "../components/sections/Footer";

const sections = [
  {
    title: "1. Introduction",
    content: [
      "This Privacy Policy (\"Policy\") describes how Stratify Protocol (\"Stratify,\" \"we,\" \"us,\" or \"our\") collects, uses, stores, and protects information obtained from users (\"you\" or \"your\") of the Stratify platform, including the website, application interfaces, and associated services (collectively, the \"Platform\").",
      "By accessing or using the Platform, you acknowledge that you have read, understood, and agree to be bound by this Policy. If you do not agree with any provision of this Policy, you must discontinue use of the Platform immediately.",
      "This Policy is effective as of January 1, 2026, and applies to all users of the Platform regardless of geographic location.",
    ],
  },
  {
    title: "2. Information We Collect",
    content: [
      "2.1 Wallet Information: When you connect a blockchain wallet to the Platform, we collect your public wallet address. We do not collect, store, or have access to your private keys, seed phrases, or wallet passwords at any time.",
      "2.2 Transaction Data: All transactions executed through the Platform are recorded on the Solana blockchain and are publicly accessible. We aggregate and index this on-chain data to provide you with performance analytics, trade history, and portfolio metrics.",
      "2.3 Usage Data: We collect anonymized usage data including pages visited, features used, session duration, device type, browser type, operating system, and referring URLs. This data is used exclusively for platform improvement and does not contain personally identifiable information.",
      "2.4 Communication Data: If you subscribe to our newsletter or contact our support team, we collect the email address you provide. This information is used solely for the purpose for which it was provided and is not shared with third parties.",
      "2.5 Cookies and Similar Technologies: The Platform uses essential cookies required for basic functionality such as session management and security. We do not use tracking cookies or third-party advertising cookies.",
    ],
  },
  {
    title: "3. How We Use Your Information",
    content: [
      "3.1 Platform Operations: Wallet addresses and transaction data are used to execute trading strategies, display portfolio information, and calculate performance metrics as requested by you.",
      "3.2 Platform Improvement: Anonymized usage data is analyzed to identify performance bottlenecks, improve user experience, and prioritize feature development.",
      "3.3 Communications: Email addresses provided for newsletter subscriptions are used to deliver ecosystem updates, research publications, and product announcements. You may unsubscribe at any time using the link provided in each communication.",
      "3.4 Security and Compliance: We may process information as necessary to detect, prevent, and respond to security incidents, fraudulent activity, or violations of our Terms of Service.",
    ],
  },
  {
    title: "4. Data Storage and Security",
    content: [
      "4.1 Storage: Off-chain data is stored on encrypted servers with access controls limited to authorized personnel. On-chain data is inherently stored on the Solana blockchain and is subject to the immutability and transparency properties of distributed ledger technology.",
      "4.2 Encryption: All data transmitted between your device and our servers is encrypted using TLS 1.3. Data at rest is encrypted using AES-256 encryption standards.",
      "4.3 Retention: We retain usage data for a maximum of 24 months from the date of collection. Email addresses for newsletter subscriptions are retained until you unsubscribe. On-chain transaction data is permanent and cannot be deleted due to the nature of blockchain technology.",
      "4.4 Breach Notification: In the event of a data breach that affects your personal information, we will notify affected users within 72 hours of becoming aware of the breach, in accordance with applicable data protection regulations.",
    ],
  },
  {
    title: "5. Data Sharing and Disclosure",
    content: [
      "5.1 No Sale of Data: We do not sell, rent, or trade your personal information to third parties under any circumstances.",
      "5.2 Service Providers: We may share anonymized, aggregated data with infrastructure providers (such as RPC node operators and analytics services) to maintain and improve Platform performance. These providers are contractually obligated to process data only as instructed by us.",
      "5.3 Legal Requirements: We may disclose information if required to do so by law, regulation, legal process, or governmental request. We will make reasonable efforts to notify you of such disclosure unless prohibited by law.",
      "5.4 On-Chain Transparency: Transactions executed through the Platform are recorded on the Solana blockchain and are publicly visible. This is an inherent property of blockchain technology and is not a disclosure by Stratify.",
    ],
  },
  {
    title: "6. Your Rights",
    content: [
      "6.1 Access: You may request a copy of the personal data we hold about you at any time by contacting our support team.",
      "6.2 Correction: You may request correction of any inaccurate personal data we hold about you.",
      "6.3 Deletion: You may request deletion of your off-chain personal data. Please note that on-chain transaction data cannot be deleted due to the immutable nature of blockchain technology.",
      "6.4 Opt-Out: You may unsubscribe from marketing communications at any time. You may also disconnect your wallet from the Platform to cease further data collection.",
      "6.5 Data Portability: You may request an export of your data in a standard machine-readable format.",
    ],
  },
  {
    title: "7. Third-Party Services",
    content: [
      "The Platform may integrate with third-party services including blockchain wallets, decentralized exchanges, and oracle providers. These third-party services operate under their own privacy policies, and we are not responsible for their data practices. We recommend reviewing the privacy policies of any third-party services you interact with through the Platform.",
    ],
  },
  {
    title: "8. International Data Transfers",
    content: [
      "The Platform operates globally and may process data in jurisdictions outside your country of residence. Where such transfers occur, we ensure that appropriate safeguards are in place to protect your information in accordance with applicable data protection laws.",
    ],
  },
  {
    title: "9. Children's Privacy",
    content: [
      "The Platform is not intended for individuals under the age of 18. We do not knowingly collect personal information from minors. If we become aware that we have collected information from a minor, we will take immediate steps to delete such information.",
    ],
  },
  {
    title: "10. Changes to This Policy",
    content: [
      "We reserve the right to update this Policy at any time. Material changes will be communicated through the Platform or via email to registered users. Your continued use of the Platform after any changes constitutes acceptance of the updated Policy.",
      "For questions, concerns, or requests regarding this Privacy Policy, please contact us at privacy@stratify-protocol.xyz.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#0D0D0D]">
      <Navbar />

      <div className="max-w-[900px] mx-auto px-6 lg:px-10 pt-[120px] pb-20">
        <div className="mb-12">
          <span className="inline-block px-3 py-1 bg-[#1a1a1a] rounded-md text-[10px] font-mono tracking-widest uppercase text-[#8CF2C3] mb-6">
            LEGAL
          </span>
          <h1 className="text-white font-bold text-3xl lg:text-5xl tracking-wider uppercase mb-4">
            PRIVACY POLICY
          </h1>
          <p className="text-[#999] font-mono text-sm">
            Last updated: February 17, 2026
          </p>
        </div>

        <div className="space-y-12">
          {sections.map((section, i) => (
            <div key={i}>
              <h2 className="text-white font-bold text-xl tracking-wider uppercase mb-5 pb-3 border-b border-[#1a1a1a]">
                {section.title}
              </h2>
              <div className="space-y-4">
                {section.content.map((paragraph, j) => (
                  <p key={j} className="text-[#ccc] text-sm lg:text-base font-mono leading-[1.85]">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <Footer />
    </div>
  );
}
