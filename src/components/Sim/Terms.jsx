import React from "react";

export default function PrivacyPolicy() {
  return (
    <div className="bg-[#fffaf6] text-gray-900 font-poppins min-h-screen">
      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Header */}
        <header className="text-center mb-10">
          <h1 className="text-4xl font-semibold mb-2">Privacy Policy</h1>
          <p className="text-gray-600">Last updated: December 3, 2025</p>
        </header>

        {/* Intro */}
        <article className="prose prose-lg lg:prose-xl mx-auto text-justify">
          <p>
            Sree Lakshmi Bhavan mithai Sweets & Bakery (“we”, “us”, or “our”) operates{" "}
            <a href="https://www.sreelakshmibhavan.com" className="text-orange-600 hover:underline">
              sreelakshmibhavan.com
            </a>{" "}
            (the “Site”). This Privacy Policy describes how we collect, use, disclose, and protect your
            personal information when you visit or make a purchase through the Site.
          </p>

          <h2>1. Information We Collect</h2>
          <p>
            We collect information you provide directly and information automatically collected about your device
            and how you interact with the Site.
          </p>
          <h3>Personal information you provide</h3>
          <ul>
            <li>Name, email address, phone number, shipping and billing address.</li>
            <li>Payment information (processed by our payment processors).</li>
            <li>Account registration details, order history, and customer service communications.</li>
            <li>Records of your communications with us (emails, chats, support tickets).</li>
          </ul>

          <h3>Automatically collected & technical data</h3>
          <ul>
            <li>IP address, browser type and version, operating system, device identifiers.</li>
            <li>Usage data such as pages visited, time on pages, referring/exit pages, and errors.</li>
            <li>Cookies and similar technologies (see the Cookies section below).</li>
          </ul>

          <h2>2. How We Use Your Information</h2>
          <p>We use collected information for purposes including:</p>
          <ul>
            <li>Processing and fulfilling orders, payments, returns and exchanges.</li>
            <li>Providing, maintaining and improving our Site and services.</li>
            <li>Communicating with you about orders, updates, offers, and newsletters (where you opt-in).</li>
            <li>Detecting, preventing and addressing fraud, security or technical issues.</li>
            <li>Personalizing content and marketing (subject to your choices and applicable law).</li>
            <li>Complying with legal obligations and enforcing our policies and terms of service.</li>
          </ul>

          <h2>3. Sharing & Disclosure</h2>
          <p>
            We may share information with third parties for business purposes — for example with:
          </p>
          <ul>
            <li>Service providers who perform services on our behalf (payment processors, shipping partners, CRM, analytics).</li>
            <li>Advertising and marketing partners for analytics and ad targeting (subject to your opt-outs where required by law).</li>
            <li>Law enforcement, regulators, or other third parties when required by law or to protect rights and safety.</li>
            <li>Acquirers or other parties in connection with a merger, sale, or reorganization of our business.</li>
          </ul>
          <p>
            Where applicable law treats certain disclosures as a “sale” or “sharing” of personal data, we will comply with
            your region’s opt-out mechanisms. To exercise rights related to data sharing or sales, use the opt-out pages
            or contact us (see Contact section).
          </p>

          <h2>4. Cookies & Tracking Technologies</h2>
          <p>
            We and third-party partners use cookies, web beacons, local storage and similar technologies to operate
            the Site, remember preferences, analyze usage and provide interest-based advertising. You can manage
            cookie preferences through your browser settings or via any cookie controls presented on the Site.
          </p>

          <h2>5. Third-Party Services</h2>
          <p>
            Our Site may contain links or integrate with third-party services (payment gateways, analytics, social
            networks). These services have their own privacy practices. We are not responsible for the privacy practices
            or content of those third parties.
          </p>

          <h2>6. Your Rights & Choices</h2>
          <p>
            Depending on your jurisdiction, you may have rights to access, correct, delete, or restrict processing of
            your personal data, and to object to or opt-out of certain uses (including targeted advertising).
            Where required by law, we provide mechanisms to exercise these rights. For data-sharing opt-outs (for example
            California or other state privacy laws), you may visit our data-sharing opt-out page or contact us directly.
          </p>

          <h2>7. Security</h2>
          <p>
            We implement reasonable administrative, technical and physical measures designed to protect personal
            information. However, no method of transmission or storage is completely secure and we cannot guarantee
            absolute security.
          </p>

          <h2>8. Data Retention</h2>
          <p>
            We retain personal information as long as necessary to provide the services, comply with legal obligations,
            resolve disputes, enforce our agreements and for legitimate business purposes. Specific retention periods
            vary by data type and legal requirements.
          </p>

          <h2>9. Children’s Privacy</h2>
          <p>
            Our Site is not directed to children under the age of 13 (or higher age where required by law). We do not
            knowingly collect personal information from children. If we learn that we have collected a child’s personal
            information in a way that violates applicable law, we will take steps to delete it.
          </p>

          <h2>10. International Transfers</h2>
          <p>
            We operate in and from India and may transfer, process and store your information in India and other countries.
            Where transfers occur, we take steps to ensure appropriate safeguards are in place in accordance with applicable law.
          </p>

          <h2>11. Changes to this Policy</h2>
          <p>
            We may update this Privacy Policy from time to time. When we do, we will revise the “Last updated” date above and,
            where required, provide notice. Continued use of the Site after changes constitutes acceptance of the updated policy.
          </p>

          <h2>12. Contact Us</h2>
          <p>
            If you have questions about this Privacy Policy or want to exercise your rights, contact us at:
          </p>
          <p>
            <strong>Email:</strong>{" "}
            <a href="mailto:shreelakshmibhavan1@gmail.com" className="text-orange-600 hover:underline">
              shreelakshmibhavan1@gmail.com
            </a>
            <br />
            <strong>Phone:</strong>{" "}
            <a href="tel:+917305701199" className="text-orange-600 hover:underline">
              +91 7305701199
            </a>
          </p>

          <h2>13. Opt-Out (Data Sharing / Sale)</h2>
          <p>
            If you are in a jurisdiction that gives you the right to opt-out of sales or sharing of your personal information,
            you may visit our data-sharing opt-out page:{" "}
            <a href="/pages/data-sharing-opt-out" className="text-orange-600 hover:underline">
              Data Sharing Opt-Out
            </a>
            .
          </p>

          <footer className="mt-10 text-sm text-gray-600">
            <p>
              This policy applies to information collected through our website and other services we provide. This document
              is provided for informational purposes and does not create contractual or other legal rights.
            </p>
          </footer>
        </article>
      </div>
    </div>
  );
}