import { Link } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { SEOHead } from '@/components/seo/SEOHead';
import { authorProfiles } from '@/data/authorData';
import { User } from 'lucide-react';

export default function AuthorsIndex() {
  const authors = Object.entries(authorProfiles).filter(([slug]) => slug);

  return (
    <Layout>
      <SEOHead
        title="Authors & Contributors | The Grid Nexus"
        description="Meet the writers behind The Grid Nexus: named bylines, expertise areas and links to every article, guide and threat brief published under each author."
        url="https://thegridnexus.com/author"
        type="website"
        canonicalUrl="https://thegridnexus.com/author"
        itemList={{
          name: 'Authors',
          items: authors.map(([slug, profile], i) => ({
            name: profile.name,
            url: `https://thegridnexus.com/author/${slug}`,
            position: i + 1,
          })),
        }}
      />
      <div className="container mx-auto px-4 py-12">
        <header className="mb-10 max-w-3xl">
          <h1 className="font-display font-bold text-4xl mb-4">Authors and contributors</h1>
          <p className="text-lg text-muted-foreground">
            Every article on The Grid Nexus carries a real byline. Open a profile to read the bio,
            expertise areas, and the full set of pieces published under that name.
          </p>
        </header>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {authors.map(([slug, profile]) => (
            <li key={slug}>
              <Link
                to={`/author/${slug}`}
                className="flex h-full flex-col gap-3 rounded-lg border border-border bg-card p-6 transition-colors hover:border-primary/40"
              >
                <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-muted">
                  {profile.imageUrl ? (
                    <img src={profile.imageUrl} alt={profile.name} className="h-full w-full object-cover" />
                  ) : (
                    <User className="h-7 w-7 text-muted-foreground" />
                  )}
                </div>
                <div>
                  <h2 className="font-semibold text-xl text-foreground">{profile.name}</h2>
                  <p className="text-sm text-primary">{profile.jobTitle}</p>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-4">{profile.bio}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Layout>
  );
}
