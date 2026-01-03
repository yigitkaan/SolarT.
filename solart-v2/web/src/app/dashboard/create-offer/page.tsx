import { Metadata } from 'next';
import { OfferWizard } from '@/components/offer/offer-wizard';

export const metadata: Metadata = {
    title: 'Create Solar Request | SolarT.',
    description: 'Get free quotes from certified solar contractors near you.',
};

export default function CreateOfferPage() {
    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
            <div className="container mx-auto px-4 py-8 md:py-12">
                <OfferWizard />
            </div>
        </div>
    );
}
