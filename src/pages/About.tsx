import { Layout } from '@/components/layout/Layout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { Target, Users, Zap, Shield, BookOpen, Award, CheckCircle, Mail } from 'lucide-react';
import { SEOHead } from '@/components/seo/SEOHead';
import { authorProfiles } from '@/data/authorData';

const FEATURED_AUTHORS = [
  'kim-njuki',
];

export default function About() {
  const team = FEATURED_AUTHORS.map((slug) => ({ slug, ...authorProfiles[slug] })).filter(Boolean);

  return (
    <Layout>
      <SEOHead
        title="About The Grid Nexus | Gaming Security for Players"
        description="The Grid Nexus is a publication covering gaming security for players — account protection, scam awareness, and platform-specific guidance with claims cited to primary sources."
        url={typeof window !== 'undefined' ? `${window.location.origin}/about` : '/about'}
        keywords={['about the grid nexus', 'gaming security', 'account protection', 'scam awareness']}
      />
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-5xl mx-auto">

          {/* ── Hero ─────────────────────────────────────────────────────── */}
          <div className="text-center mb-14">
            <h1 className="text-4xl md:text-5xl font-bold mb-5">About The Grid Nexus</h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Gaming security for players — plain-language answers to &ldquo;is this safe, and what do I do right now?&rdquo;
            </p>
          </div>

          {/* ── Our Story ────────────────────────────────────────────────── */}
          <section className="mb-14">
            <h2 className="text-3xl font-bold mb-6">Our Story</h2>
            <div className="prose prose-lg max-w-none space-y-4 text-muted-foreground">
              <p className="text-lg leading-relaxed">
                The Grid Nexus was founded in 2024 with a simple mandate: give players plain-language answers
                to the security questions that keep them up at night. Account takeovers, in-game scams, phishing
                campaigns, platform data-sharing practices — these are real risks that affect tens of millions
                of gamers every year, yet most of the coverage buried them inside enterprise-focused security
                blogs or generalised tech journalism. The Grid Nexus was built to fix that.
              </p>
              <p className="text-lg leading-relaxed">
                The publication is managed by <strong>Kim Njuki</strong>, a technology journalist and digital
                media strategist who spent years watching players lose accounts, get scammed, and have no
                clear resource to turn to. The Grid Nexus is his answer: a single, authoritative destination
                where any gamer can find out whether a platform is safe, how to recover a compromised account,
                and which threats are actively targeting people like them — right now.
              </p>
              <p className="text-lg leading-relaxed">
                Our coverage is written and edited by the founder, <strong>Kim Njuki</strong>. Every article
                is held to a strict standard: factual security claims must cite an official vendor advisory,
                platform changelog, or published security research, and carry the date they were verified.
                We do not publish press releases as news, we do not accept payment for editorial coverage,
                and we do not fabricate tests, survey data, or telemetry that was not actually performed.
                Where we do not know something, we say so.
              </p>
              <p className="text-lg leading-relaxed">
                Since launch, The Grid Nexus has published player-focused guides on securing Steam, PlayStation,
                Xbox, Epic Games, and Discord accounts; in-depth security-grade reviews of popular titles;
                threat reports on active scam campaigns; and step-by-step account-recovery walkthroughs.
                Our readers are everyday gamers, parents of young players, and competitive teams who need
                accurate, actionable guidance — not headlines.
              </p>
            </div>
          </section>

          {/* ── Mission & Values ─────────────────────────────────────────── */}
          <section className="mb-14">
            <h2 className="text-3xl font-bold mb-6">Mission &amp; Values</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardContent className="p-6">
                  <Target className="h-8 w-8 text-primary mb-4" />
                  <h3 className="text-xl font-semibold mb-3">Our Mission</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    To be the trust layer for gamers — giving every player clear, accurate answers on account
                    safety, platform security grades, scam awareness, and recovery — so they can game with
                    confidence and act fast when something goes wrong.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <Users className="h-8 w-8 text-primary mb-4" />
                  <h3 className="text-xl font-semibold mb-3">Who We Serve</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    PC and console players who want to protect their accounts and libraries, parents keeping
                    younger gamers safe, competitive players defending against targeted threats, and anyone
                    who needs a straight answer on whether a platform, tool, or offer is trustworthy.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <Zap className="h-8 w-8 text-primary mb-4" />
                  <h3 className="text-xl font-semibold mb-3">What Makes Us Different</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    We write for players, not security engineers. Every guide is tested and graded for
                    real-world usefulness. Security claims link to primary sources. Game security grades
                    are based on published data-privacy policies and verifiable account-protection features
                    — not vendor marketing.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <Shield className="h-8 w-8 text-primary mb-4" />
                  <h3 className="text-xl font-semibold mb-3">Editorial Independence</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Our editorial decisions are made independently of our advertising and affiliate
                    relationships. Sponsored content is always clearly labelled. We never accept payment
                    for positive coverage, and our reviews reflect genuine, unbiased assessment.
                  </p>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* ── Editorial Standards ──────────────────────────────────────── */}
          <section className="mb-14">
            <h2 className="text-3xl font-bold mb-6">Our Editorial Standards</h2>
            <div className="prose prose-lg max-w-none text-muted-foreground space-y-4">
              <p className="text-lg leading-relaxed">
                Every piece of content published on The Grid Nexus is held to a strict set of editorial
                standards designed to protect our readers and maintain the trust we have built with our audience.
              </p>
            </div>
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { icon: CheckCircle, title: 'Accuracy First', desc: 'All factual claims are verified against primary sources, official documentation, or expert testimony before publication.' },
                { icon: BookOpen, title: 'Source Transparency', desc: 'We cite our sources clearly. When sources must remain confidential, we explain why and provide corroborating context.' },
                { icon: Award, title: 'Expert Review', desc: 'Technical articles are reviewed by practitioners with direct domain expertise — not just generalist editors.' },
                { icon: Shield, title: 'Corrections Policy', desc: 'Errors are corrected promptly and transparently. Corrections are noted in the article with a timestamp.' },
              ].map(({ icon: Icon, title, desc }) => (
                <div key={title} className="flex gap-4 p-4 rounded-lg border border-border bg-card">
                  <Icon className="h-6 w-6 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold mb-1">{title}</h4>
                    <p className="text-sm text-muted-foreground">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ── Team ─────────────────────────────────────────────────────── */}
          <section className="mb-14">
            <h2 className="text-3xl font-bold mb-2">The Editor</h2>
            <p className="text-muted-foreground mb-8 text-lg">
              The Grid Nexus is a single-editor publication. Articles are written, fact-checked, and edited by its
              founder — no invented bylines, no stock-photo experts.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {team.map((author) => (
                <Card key={author.slug} className="overflow-hidden">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      {author.imageUrl && (
                        <img
                          src={author.imageUrl}
                          alt={author.name}
                          className="w-16 h-16 rounded-full object-cover flex-shrink-0"
                          loading="lazy"
                        />
                      )}
                      <div className="min-w-0">
                        <h3 className="font-bold text-lg leading-tight">{author.name}</h3>
                        <p className="text-sm text-primary font-medium mb-2">{author.jobTitle}</p>
                        <p className="text-sm text-muted-foreground leading-relaxed mb-3">{author.bio}</p>
                        <div className="flex flex-wrap gap-1">
                          {author.expertise?.slice(0, 3).map((skill) => (
                            <Badge key={skill} variant="secondary" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          {/* ── Coverage Areas ───────────────────────────────────────────── */}
          <section className="mb-14">
            <h2 className="text-3xl font-bold mb-6">What We Cover</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="border-gaming/30 bg-gaming/5">
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold text-gaming mb-3">Account Recovery</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                    Step-by-step recovery guides for hacked or locked gaming accounts across Steam,
                    PlayStation, Xbox, Epic Games, and Discord — written in plain language and kept
                    current with each platform's latest process.
                  </p>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Steam account recovery</li>
                    <li>• PlayStation &amp; Xbox account lockouts</li>
                    <li>• Epic Games &amp; Discord recovery</li>
                    <li>• What to do first if you're hacked</li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="border-security/30 bg-security/5">
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold text-security mb-3">Safety Verdicts</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                    Clear yes/no verdicts on whether a platform, tool, offer, or giveaway is safe —
                    with the evidence cited so you can verify it yourself. No hedging, no vague disclaimers.
                  </p>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Scam &amp; phishing alerts</li>
                    <li>• Fake giveaway investigations</li>
                    <li>• Third-party key reseller risks</li>
                    <li>• Social-engineering tactics</li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="border-gaming/30 bg-gaming/5">
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold text-gaming mb-3">Game Security Grades</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                    Every game we review gets a Nexus Security Score — a letter grade based on its
                    data-encryption practices, MFA support, and published data-sharing policy. Know
                    the risks before you create an account.
                  </p>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Data encryption &amp; MFA coverage</li>
                    <li>• Privacy policy plain-language summary</li>
                    <li>• Anti-cheat security posture</li>
                    <li>• Breach history &amp; response record</li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="border-security/30 bg-security/5">
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold text-security mb-3">Player Threat Intel</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                    Active threat campaigns targeting gamers — credential-stuffing attacks, gaming-client
                    malware, fake mod sites, and account-takeover waves — tracked and explained in
                    language players can act on.
                  </p>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Active scam &amp; phishing campaigns</li>
                    <li>• Gaming malware &amp; fake cheats</li>
                    <li>• Platform breach notifications</li>
                    <li>• Weekly threat digest</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* ── Contact ──────────────────────────────────────────────────── */}
          <section className="mb-8 p-8 rounded-xl border border-border bg-card text-center">
            <h2 className="text-2xl font-bold mb-3">Get in Touch</h2>
            <p className="text-muted-foreground mb-2 max-w-xl mx-auto">
              For editorial enquiries, press releases, corrections, or partnership opportunities,
              please reach out to our team.
            </p>
            <p className="text-muted-foreground mb-6">
              <Mail className="inline h-4 w-4 mr-1" />
              <a href="mailto:kimnjuki2@gmail.com" className="text-primary hover:underline font-medium">
                kimnjuki2@gmail.com
              </a>
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              <Button asChild>
                <Link to="/contact">Contact Us</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/editorial">Editorial Policy</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/disclosure">Disclosure</Link>
              </Button>
            </div>
          </section>

        </div>
      </div>
    </Layout>
  );
}
