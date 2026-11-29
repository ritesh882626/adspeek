export function OrganizationSchema() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: 'adspeek',
    url: 'https://www.adspeek.in',
    logo: 'https://www.adspeek.in/logo-square.png',
    telephone: '+91-8796279223',
    email: 'support@adspeek.in',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Sector 22',
      addressLocality: 'Gurugram',
      addressRegion: 'Haryana',
      postalCode: '122015',
      addressCountry: 'IN',
    },
    sameAs: [
      'https://instagram.com/adspeeek',
      'https://www.linkedin.com/in/adspeek-marketing-agency-74a742366/',
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export default OrganizationSchema;

