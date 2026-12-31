import React from 'react';

interface LegalPageProps {
  mode: 'privacy' | 'terms';
}

export function LegalPage({ mode }: LegalPageProps) {
  const isPrivacy = mode === 'privacy';

  return (
    <article className="bg-white text-[#0A0A0A]">
      <section className="border-b border-[#E4E3DF] bg-[#F5F5F3]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-10 py-16 md:py-20">
          <p className="text-xs font-medium tracking-[0.16em] text-[#8F6F3D]">Legal</p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-normal mt-3">
            {isPrivacy ? 'Privacy Policy' : 'Terms of Use'}
          </h1>
          <p className="text-xs text-[#525252] mt-4">
            Draft placeholder policy · Effective date: [DD Month YYYY]
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-10 py-16 space-y-10 text-[15px] leading-[1.8] text-[#404040]">
        {isPrivacy ? (
          <>
            <section className="space-y-3">
              <h2 className="font-editorial text-2xl text-[#0A0A0A]">1. Information We Collect</h2>
              <p>
                The Future Fashion Council of India (FFCI) collects information voluntarily
                submitted through event registration forms, membership applications, contact
                enquiries, and newsletter subscriptions. This may include name, email address,
                telephone number, city, organization or institute name, and portfolio links.
              </p>
            </section>
            <section className="space-y-3">
              <h2 className="font-editorial text-2xl text-[#0A0A0A]">2. Use of Information</h2>
              <p>
                Submitted information is used solely to administer council memberships, manage
                event accreditation, respond to enquiries, and distribute official FFCI updates.
                FFCI does not sell personal information to third parties.
              </p>
            </section>
            <section className="space-y-3">
              <h2 className="font-editorial text-2xl text-[#0A0A0A]">3. Payment Processing</h2>
              <p>
                Where online membership fee checkout is enabled, payment transactions are processed
                through Razorpay under their security and privacy terms. FFCI does not store full
                card or banking credentials on council servers.
              </p>
            </section>
            <section className="space-y-3">
              <h2 className="font-editorial text-2xl text-[#0A0A0A]">4. Data Rights & Contact</h2>
              <p>
                To request correction or removal of stored contact records, write to the FFCI
                secretariat at [secretariat@ffci-placeholder.org]. Legal review by qualified counsel
                is recommended before public launch.
              </p>
            </section>
          </>
        ) : (
          <>
            <section className="space-y-3">
              <h2 className="font-editorial text-2xl text-[#0A0A0A]">1. Acceptance of Terms</h2>
              <p>
                By accessing the Future Fashion Council of India (FFCI) website, submitting an
                application, or registering for events, you agree to abide by these Terms of Use and
                applicable Indian laws.
              </p>
            </section>
            <section className="space-y-3">
              <h2 className="font-editorial text-2xl text-[#0A0A0A]">2. Original Content & Marks</h2>
              <p>
                The FFCI name, logo mark, editorial layouts, and original copy belong to the
                council. Designer portfolios and archival media remain the property of their
                respective credited owners.
              </p>
            </section>
            <section className="space-y-3">
              <h2 className="font-editorial text-2xl text-[#0A0A0A]">3. Membership & Fees</h2>
              <p>
                Submission of an online application does not automatically constitute membership
                approval. All applications remain subject to board review, eligibility checks, and
                ratified fee confirmation.
              </p>
            </section>
            <section className="space-y-3">
              <h2 className="font-editorial text-2xl text-[#0A0A0A]">4. Updates to Terms</h2>
              <p>
                FFCI reserves the right to revise these placeholder terms prior to formal council
                ratification and periodically thereafter. Continued use of the platform signals
                acceptance of the latest published version.
              </p>
            </section>
          </>
        )}
      </div>
    </article>
  );
}
