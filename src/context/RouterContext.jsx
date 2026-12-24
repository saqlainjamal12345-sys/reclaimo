import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

const RouterContext = createContext(null);

export const routeMeta = {
  '/': {
    title: 'Reclaimo Sustainable Energy — Pan-India Used Cooking Oil Collection & Biodiesel',
    description:
      'FSSAI RUCO-compliant Used Cooking Oil Collection across Pan-India. Restaurant Oil Pickup, Waste Oil Management & Sustainable Biodiesel Processing.',
  },
  '/about': {
    title: 'About Reclaimo Sustainable Energy — Founded in 2023 in Dehradun | Pan-India',
    description:
      'Founded in 2023 in Dehradun, Reclaimo Sustainable Energy transforms used cooking oil from kitchens across India into clean B100 biodiesel.',
  },
  '/founders': {
    title: 'Founders & Executive Leadership — Reclaimo Sustainable Energy',
    description:
      'Meet Founder & CEO Ravishankar Yadav and the leadership team driving Pan-India Used Cooking Oil procurement, supply chain, finance, operations, management, and sales.',
  },
  '/services': {
    title: 'Services & All-India Availability — Reclaimo Sustainable Energy',
    description:
      'Used Cooking Oil Collection, Restaurant Oil Pickup, Biodiesel Production, Waste Oil Management, Compliance Support & Sustainability Consulting across all Indian states.',
  },
  '/how-it-works': {
    title: 'How It Works — 6-Step UCO to Biodiesel Process | Reclaimo Sustainable Energy',
    description:
      'Safe UCO storage, scheduled pickup, digital TPC testing, GPS transport, biodiesel refining & RUCO certificate generation across India.',
  },
  '/certificates': {
    title: 'Certificates & FSSAI RUCO Compliance | Reclaimo Sustainable Energy',
    description:
      'View UCO Collection Certificates, Pickup Acknowledgements, Sustainability & Recycling Compliance Certificates and FSSAI RUCO guidelines.',
  },
  '/partners': {
    title: 'Pan-India Partner Restaurants & Sweet Houses | Reclaimo Sustainable Energy',
    description:
      'Explore Reclaimo Sustainable Energy partners across Varanasi, Dehradun, and Pan-India, and apply to join our RUCO-compliant network.',
  },
  '/aggregators': {
    title: 'Registered UCO Aggregators & Onboarding — Reclaimo Sustainable Energy',
    description:
      'Browse registered Used Cooking Oil aggregators across India and register to become a verified collector partner with Reclaimo Sustainable Energy.',
  },
  '/careers': {
    title: 'Careers — Join Reclaimo Sustainable Energy | Pan-India Openings',
    description:
      'Explore career opportunities across fleet logistics, biodiesel quality labs, hospitality partnerships, and clean-energy engineering at Reclaimo Sustainable Energy.',
  },
  '/gallery': {
    title: 'Operations Gallery — Collection, Biodiesel Plant & Team | Reclaimo Sustainable Energy',
    description:
      'Explore Reclaimo Sustainable Energy field pickups, restaurant visits, biodiesel storage tanks, team photos, certificates, and awareness campaigns.',
  },
  '/blog': {
    title: 'Blog & Sustainability Guides — UCO & Biodiesel Insights | Reclaimo Sustainable Energy',
    description:
      'Learn what UCO is, harmful effects of reusing oil, biodiesel benefits, kitchen waste management, and FSSAI RUCO compliance guides.',
  },
  '/contact': {
    title: 'Contact Us — Pan-India Dispatch & Hubs | Reclaimo Sustainable Energy',
    description:
      'Contact Reclaimo Sustainable Energy across Pan-India via phone, WhatsApp, email, or our national coordination desk.',
  },
  '/pickup': {
    title: 'Schedule UCO Pickup — Restaurant Oil Pickup | Reclaimo Sustainable Energy',
    description:
      'Create your Kitchen Account and request doorstep Used Cooking Oil pickup anywhere in India.',
  },
  '/verify': {
    title: 'Verify Certificate — Authentic RUCO Disposal Check | Reclaimo Sustainable Energy',
    description:
      'Verify authenticity of any Reclaimo Sustainable Energy UCO Collection or Sustainability Certificate ID and download PDF.',
  },
  '/dashboard': {
    title: 'Kitchen Partner Dashboard — Pickups & Certificates | Reclaimo Sustainable Energy',
    description:
      'Reclaimo Sustainable Energy Kitchen Dashboard for partner restaurants across India to track UCO supplied, pickup schedules, and compliance reports.',
  },
  '/admin': {
    title: 'Admin Command Panel — Reclaimo Sustainable Energy',
    description:
      'Reclaimo Sustainable Energy Admin Console for managing Pan-India collections, partner approvals, pickups, certificates, staff, and Google Sheets.',
  },
};

function parseHashPath() {
  if (typeof window === 'undefined') return '/';
  const raw = window.location.hash.replace(/^#/, '');
  if (!raw || raw === '') return '/';
  const clean = raw.split('?')[0];
  return clean.startsWith('/') ? clean : `/${clean}`;
}

export function RouterProvider({ children }) {
  const [currentPath, setCurrentPath] = useState(parseHashPath);

  useEffect(() => {
    const handleHashChange = () => {
      setCurrentPath(parseHashPath());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    const meta = routeMeta[currentPath] || routeMeta['/'];
    document.title = meta.title;
    const descTag = document.querySelector('meta[name="description"]');
    if (descTag) descTag.setAttribute('content', meta.description);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', meta.title);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', meta.description);
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical && typeof window !== 'undefined') {
      canonical.setAttribute('href', `${window.location.origin}/#${currentPath}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentPath]);

  const navigate = useCallback((to) => {
    const normalized = to.startsWith('/') ? to : `/${to}`;
    window.location.hash = `#${normalized}`;
    setCurrentPath(normalized);
  }, []);

  return (
    <RouterContext.Provider value={{ currentPath, navigate }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter() {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error('useRouter must be used inside RouterProvider');
  return ctx;
}

export function Link({ to, className = '', children, onClick, ...rest }) {
  const { navigate } = useRouter();
  const handleClick = (e) => {
    if (onClick) onClick(e);
    if (e.defaultPrevented) return;
    e.preventDefault();
    navigate(to);
  };

  return (
    <a href={`#${to}`} onClick={handleClick} className={className} {...rest}>
      {children}
    </a>
  );
}
