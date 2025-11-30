import React from 'react';

interface InfoPageProps {
    title: string;
    children: React.ReactNode;
}

const InfoPage: React.FC<InfoPageProps> = ({ title, children }) => {
    return (
        <div className="min-h-screen flex flex-col bg-warm-50 dark:bg-warm-900">
            {/* Hero Header */}
            <div className="bg-gradient-to-r from-warm-600 dark:from-warm-800 to-warm-800 dark:to-warm-900 text-white py-16">
                <div className="max-w-4xl mx-auto px-4">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4">{title}</h1>
                    <div className="h-1 w-24 bg-warm-300 dark:bg-warm-500"></div>
                </div>
            </div>

            {/* Content */}
            <main className="flex-1">
                <div className="max-w-4xl mx-auto px-4 py-12">
                    <div className="bg-white dark:bg-warm-800 rounded-lg shadow-lg p-8 prose prose-lg dark:prose-invert max-w-none prose-headings:text-warm-800 dark:prose-headings:text-warm-100 prose-p:text-warm-700 dark:prose-p:text-warm-200 prose-strong:text-warm-800 dark:prose-strong:text-warm-100 prose-li:text-warm-700 dark:prose-li:text-warm-200">
                        {children}
                    </div>
                </div>
            </main>
        </div>
    );
};

export const AboutPage: React.FC = () => (
    <InfoPage title="About MullaiFarm">
        <p>
            Welcome to MullaiFarm, your trusted partner in finding the perfect puppy companion.
            Since 2020, we've been dedicated to ethical dog breeding practices that prioritize
            the health, well-being, and happiness of both our puppies and their future families.
        </p>

        <h2>Our Mission</h2>
        <p>
            To connect loving families with healthy, well-bred puppies while maintaining the highest
            standards of ethical breeding practices. We believe every puppy deserves a loving home
            and every family deserves a healthy, happy companion.
        </p>

        <h2>Why Choose MullaiFarm?</h2>
        <ul>
            <li><strong>Health First:</strong> All puppies come with complete health records and age-appropriate vaccinations</li>
            <li><strong>KCI Registered:</strong> Kennel Club of India certified breeding practices</li>
            <li><strong>Ongoing Support:</strong> We provide lifetime guidance and support for puppy parents</li>
            <li><strong>Pan-India Delivery:</strong> Safe and reliable delivery across major Indian cities</li>
        </ul>

        <h2>Our Commitment</h2>
        <p>
            Every puppy at MullaiFarm is raised with love in a family environment. We ensure proper
            socialization, nutrition, and veterinary care from birth. Our breeding practices follow
            strict ethical guidelines to prevent health issues and promote strong, happy puppies.
        </p>
    </InfoPage>
);

export const FAQPage: React.FC = () => (
    <InfoPage title="Frequently Asked Questions">
        <h2>General Questions</h2>

        <h3>Do you deliver across India?</h3>
        <p>
            Yes! We provide safe and reliable delivery to major cities across India including Mumbai,
            Delhi, Bangalore, Chennai, Hyderabad, Kolkata, and more. Delivery costs vary by location.
        </p>

        <h3>What documents do you provide?</h3>
        <p>
            Every puppy comes with:
        </p>
        <ul>
            <li>Complete health records and vaccination certificate</li>
            <li>KCI (Kennel Club of India) registration papers</li>
            <li>Pedigree certificate (if applicable)</li>
            <li>Diet chart and care instructions</li>
            <li>Health guarantee certificate</li>
        </ul>

        <h3>Can I visit and meet the puppies?</h3>
        <p>
            Absolutely! We encourage families to visit our facility and meet the puppies before making
            a decision. Please contact us to schedule a visit.
        </p>

        <h2>Health & Care</h2>

        <h3>Are puppies vaccinated?</h3>
        <p>
            Yes, all puppies receive age-appropriate vaccinations before going to their new homes.
            We provide a complete vaccination schedule and health record.
        </p>

        <h3>Do you offer health guarantees?</h3>
        <p>
            Yes, all our puppies come with a comprehensive health guarantee. We stand behind the
            quality and health of every puppy we place.
        </p>

        <h2>Payment & Booking</h2>

        <h3>Can I reserve a puppy?</h3>
        <p>
            Yes, you can reserve a puppy by submitting an inquiry through our website. We'll guide
            you through the reservation process and payment options.
        </p>

        <h3>What payment methods do you accept?</h3>
        <p>
            We accept bank transfers, UPI, and other secure payment methods. Payment plans may be
            available - contact us for details.
        </p>
    </InfoPage>
);

export const PrivacyPage: React.FC = () => (
    <InfoPage title="Privacy Policy">
        <p><em>Last updated: {new Date().toLocaleDateString('en-IN')}</em></p>

        <h2>1. Information We Collect</h2>
        <p>
            When you use MullaiFarm, we may collect:
        </p>
        <ul>
            <li>Personal information (name, email, phone number) when you submit an inquiry</li>
            <li>Usage data and browsing behavior on our website</li>
            <li>Communication preferences</li>
        </ul>

        <h2>2. How We Use Your Information</h2>
        <p>We use your information to:</p>
        <ul>
            <li>Process and respond to your puppy inquiries</li>
            <li>Provide customer support and ongoing guidance</li>
            <li>Improve our services and website experience</li>
            <li>Send important updates about your inquiry</li>
        </ul>

        <h2>3. Data Security</h2>
        <p>
            We implement appropriate technical and organizational measures to protect your personal
            information against unauthorized access, alteration, disclosure, or destruction.
        </p>

        <h2>4. Third-Party Services</h2>
        <p>
            We may use third-party services for analytics, payment processing, and communication.
            These services have their own privacy policies.
        </p>

        <h2>5. Your Rights</h2>
        <p>You have the right to:</p>
        <ul>
            <li>Access your personal information</li>
            <li>Request correction or deletion of your data</li>
            <li>Opt-out of marketing communications</li>
            <li>Withdraw consent at any time</li>
        </ul>

        <h2>6. Contact Us</h2>
        <p>
            For privacy-related questions, please contact us at: support@mullaifarms.com
        </p>
    </InfoPage>
);

export const TermsPage: React.FC = () => (
    <InfoPage title="Terms of Service">
        <p><em>Last updated: {new Date().toLocaleDateString('en-IN')}</em></p>

        <h2>1. Acceptance of Terms</h2>
        <p>
            By accessing and using MullaiFarm, you agree to comply with these Terms of Service.
            If you disagree with any part of these terms, please do not use our services.
        </p>

        <h2>2. Puppy Adoption Process</h2>
        <p>
            When you inquire about or purchase a puppy, you agree to:
        </p>
        <ul>
            <li>Provide accurate and complete information</li>
            <li>Ensure you can provide proper care for the puppy</li>
            <li>Follow the health and care guidelines provided</li>
            <li>Complete payment as agreed</li>
        </ul>

        <h2>3. Health Guarantee</h2>
        <p>
            All puppies are health-checked and vaccinated before delivery. Our health guarantee
            covers genetic defects for a specified period. Terms and conditions apply.
        </p>

        <h2>4. Refund and Return Policy</h2>
        <p>
            Due to the nature of our service, refunds are handled on a case-by-case basis.
            Please see our Refund Policy page for detailed information.
        </p>

        <h2>5. Website Use</h2>
        <p>You agree not to:</p>
        <ul>
            <li>Use our website for any illegal purpose</li>
            <li>Attempt to gain unauthorized access to our systems</li>
            <li>Interfere with the proper functioning of the website</li>
            <li>Use automated systems to access the website without permission</li>
        </ul>

        <h2>6. Limitation of Liability</h2>
        <p>
            MullaiFarm is not liable for indirect, incidental, or consequential damages arising
            from your use of our services or website.
        </p>

        <h2>7. Changes to Terms</h2>
        <p>
            We reserve the right to modify these terms at any time. Continued use of our services
            constitutes acceptance of modified terms.
        </p>
    </InfoPage>
);
