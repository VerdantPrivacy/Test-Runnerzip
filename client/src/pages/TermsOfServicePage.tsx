import Navbar from "../components/sections/Navbar";
import Footer from "../components/sections/Footer";

const sections = [
  {
    title: "1. Acceptance of Terms",
    content: [
      "These Terms of Service (\"Terms\") constitute a legally binding agreement between you (\"User,\" \"you,\" or \"your\") and Stratify Protocol (\"Stratify,\" \"we,\" \"us,\" or \"our\") governing your access to and use of the Stratify platform, including all associated websites, applications, smart contracts, APIs, and services (collectively, the \"Platform\").",
      "By accessing, browsing, or using the Platform in any manner, you represent and warrant that you have read, understood, and agree to be bound by these Terms and our Privacy Policy. If you do not agree to these Terms, you must not access or use the Platform.",
      "We reserve the right to modify these Terms at any time. Material changes will be communicated through the Platform at least 30 days prior to taking effect. Your continued use of the Platform after the effective date of any modifications constitutes acceptance of the updated Terms.",
    ],
  },
  {
    title: "2. Eligibility",
    content: [
      "2.1 Age Requirement: You must be at least 18 years of age, or the age of legal majority in your jurisdiction (whichever is greater), to use the Platform.",
      "2.2 Jurisdiction: You represent and warrant that your use of the Platform complies with all applicable laws and regulations in your jurisdiction. The Platform is not available to individuals or entities in jurisdictions where the use of decentralized finance protocols or cryptocurrency trading is prohibited by law.",
      "2.3 Capacity: You represent that you have the legal capacity to enter into these Terms and that you are not subject to any sanctions, embargoes, or similar restrictions that would prohibit your use of the Platform.",
    ],
  },
  {
    title: "3. Platform Description",
    content: [
      "3.1 Stratify is a decentralized strategy infrastructure protocol built on the Solana blockchain. The Platform enables users to design, backtest, deploy, and monitor automated trading strategies across decentralized and centralized exchanges.",
      "3.2 The Platform is provided on an \"as is\" and \"as available\" basis. We do not guarantee uninterrupted, error-free, or secure operation of the Platform at all times. Scheduled maintenance, network congestion, and unforeseen technical issues may affect Platform availability.",
      "3.3 The Platform interacts with third-party blockchain networks, decentralized exchanges, and other external services. We do not control and are not responsible for the operation, availability, or security of these third-party systems.",
    ],
  },
  {
    title: "4. User Responsibilities",
    content: [
      "4.1 Wallet Security: You are solely responsible for maintaining the security of your blockchain wallet, including private keys, seed phrases, and passwords. Stratify does not have access to your private keys and cannot recover lost or compromised wallet credentials.",
      "4.2 Strategy Decisions: You acknowledge that all trading strategies created, deployed, and executed through the Platform are your own decisions. Stratify does not provide financial advice, investment recommendations, or trading signals. You are solely responsible for evaluating the risks associated with any strategy you deploy.",
      "4.3 Compliance: You are responsible for ensuring that your use of the Platform complies with all applicable laws, regulations, and tax obligations in your jurisdiction, including but not limited to securities regulations, anti-money laundering (AML) requirements, and tax reporting obligations.",
      "4.4 Prohibited Conduct: You agree not to: (a) use the Platform for any unlawful purpose; (b) attempt to manipulate markets or engage in wash trading; (c) reverse-engineer, decompile, or disassemble any component of the Platform; (d) interfere with or disrupt the Platform's infrastructure; (e) use automated systems to access the Platform in a manner that exceeds reasonable usage; or (f) misrepresent your identity or affiliation.",
    ],
  },
  {
    title: "5. Non-Custodial Nature",
    content: [
      "5.1 The Platform operates on a fully non-custodial basis. At no point does Stratify take custody, control, or possession of your digital assets. All transactions are executed directly through smart contracts on the Solana blockchain, signed by your wallet.",
      "5.2 You retain full ownership and control of your assets at all times. Stratify cannot freeze, seize, or transfer your assets. Smart contract interactions require your explicit wallet signature for every transaction.",
      "5.3 You understand and accept that blockchain transactions are irreversible once confirmed. Stratify cannot reverse, cancel, or modify any on-chain transaction after it has been submitted to the network.",
    ],
  },
  {
    title: "6. Fees",
    content: [
      "6.1 Platform Fees: Stratify may charge performance-based fees on profitable strategy returns, as specified on the Platform. Fee rates are transparent and visible before strategy deployment. Fee structures may be modified through governance processes with advance notice.",
      "6.2 Network Fees: All Solana network transaction fees (gas) are paid by you and are determined by the Solana network, not by Stratify. Stratify does not add markup to network transaction fees.",
      "6.3 Third-Party Fees: Decentralized exchanges, centralized exchanges, and other third-party services may charge their own fees for transactions executed through their platforms. These fees are independent of Stratify and are determined by the respective third-party providers.",
    ],
  },
  {
    title: "7. Intellectual Property",
    content: [
      "7.1 Platform IP: All intellectual property rights in the Platform, including but not limited to software, code, designs, trademarks, logos, documentation, and content, are owned by Stratify or its licensors. Nothing in these Terms grants you any right to use Stratify's intellectual property except as expressly provided herein.",
      "7.2 User Content: You retain ownership of any trading strategies, configurations, or content you create on the Platform. By using the Platform, you grant Stratify a non-exclusive, worldwide license to process and execute your strategies as necessary to provide the Platform services.",
      "7.3 Open Source: Certain components of the Platform may be released under open-source licenses. Such components are governed by their respective open-source license terms, which take precedence over these Terms with respect to those components.",
    ],
  },
  {
    title: "8. Risk Disclosures",
    content: [
      "8.1 Market Risk: Trading digital assets involves substantial risk of financial loss. The value of digital assets is highly volatile and can decrease significantly in a short period. Past performance of any trading strategy is not indicative of future results.",
      "8.2 Smart Contract Risk: The Platform relies on smart contracts deployed on the Solana blockchain. While these contracts are audited and tested, they may contain undiscovered vulnerabilities that could result in loss of funds.",
      "8.3 Technology Risk: The Platform depends on the continued operation of the Solana blockchain, internet connectivity, and various third-party services. Failures, outages, or security breaches in any of these systems could affect your ability to access or use the Platform.",
      "8.4 Regulatory Risk: The regulatory landscape for decentralized finance and digital assets is evolving. Changes in laws or regulations may adversely affect the Platform, restrict its availability, or impact the value of digital assets.",
      "8.5 Liquidity Risk: Decentralized exchanges may have limited liquidity for certain trading pairs. Low liquidity may result in slippage, partial fills, or inability to execute trades at desired prices.",
    ],
  },
  {
    title: "9. Limitation of Liability",
    content: [
      "9.1 To the maximum extent permitted by applicable law, Stratify, its affiliates, officers, directors, employees, and agents shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including but not limited to loss of profits, loss of data, loss of digital assets, or business interruption, arising out of or related to your use of the Platform.",
      "9.2 In no event shall Stratify's total aggregate liability for all claims arising out of or related to these Terms or the Platform exceed the total fees paid by you to Stratify in the twelve (12) months preceding the claim.",
      "9.3 The limitations set forth in this section apply regardless of the theory of liability, whether based on contract, tort (including negligence), strict liability, or any other basis.",
    ],
  },
  {
    title: "10. Indemnification",
    content: [
      "You agree to indemnify, defend, and hold harmless Stratify, its affiliates, officers, directors, employees, and agents from and against any and all claims, damages, losses, liabilities, costs, and expenses (including reasonable attorneys' fees) arising out of or related to: (a) your use of the Platform; (b) your violation of these Terms; (c) your violation of any applicable law or regulation; or (d) your violation of any third-party rights.",
    ],
  },
  {
    title: "11. Dispute Resolution",
    content: [
      "11.1 Informal Resolution: Before initiating any formal dispute resolution proceeding, you agree to first attempt to resolve any dispute informally by contacting us at legal@stratify-protocol.xyz. We will attempt to resolve the dispute informally within 30 days.",
      "11.2 Arbitration: Any dispute that cannot be resolved informally shall be resolved through binding arbitration in accordance with the rules of a mutually agreed-upon arbitration body. The arbitration shall be conducted in English.",
      "11.3 Class Action Waiver: You agree that any dispute resolution proceedings will be conducted only on an individual basis and not in a class, consolidated, or representative action.",
    ],
  },
  {
    title: "12. Termination",
    content: [
      "12.1 You may discontinue use of the Platform at any time by disconnecting your wallet and ceasing all Platform access.",
      "12.2 We reserve the right to suspend or terminate your access to the Platform at any time, with or without cause, if we determine that your use violates these Terms or poses a risk to the Platform, its users, or third parties.",
      "12.3 Upon termination, all provisions of these Terms that by their nature should survive shall remain in effect, including but not limited to intellectual property rights, limitation of liability, indemnification, and dispute resolution provisions.",
    ],
  },
  {
    title: "13. General Provisions",
    content: [
      "13.1 Entire Agreement: These Terms, together with the Privacy Policy, constitute the entire agreement between you and Stratify with respect to the Platform and supersede all prior agreements and understandings.",
      "13.2 Severability: If any provision of these Terms is found to be invalid or unenforceable, the remaining provisions shall continue in full force and effect.",
      "13.3 Waiver: The failure of Stratify to enforce any right or provision of these Terms shall not constitute a waiver of such right or provision.",
      "13.4 Assignment: You may not assign or transfer these Terms or any rights or obligations hereunder without our prior written consent. We may assign these Terms without restriction.",
      "For questions regarding these Terms of Service, please contact us at legal@stratify-protocol.xyz.",
    ],
  },
];

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-[#0D0D0D]">
      <Navbar />

      <div className="max-w-[900px] mx-auto px-6 lg:px-10 pt-[120px] pb-20">
        <div className="mb-12">
          <span className="inline-block px-3 py-1 bg-[#1a1a1a] rounded-md text-[10px] font-mono tracking-widest uppercase text-[#8CF2C3] mb-6">
            LEGAL
          </span>
          <h1 className="text-white font-bold text-3xl lg:text-5xl tracking-wider uppercase mb-4">
            TERMS OF SERVICE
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
