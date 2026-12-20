// Imports
import Container from "@/components/Container";
import SectionHeading from "@/components/resume/SectionHeading";
import SkillBadge from "@/components/resume/SkillBadge";
import TimelineItem from "@/components/resume/TimeLineItem";
import Image from "next/image";
import ContactDialog from "@/features/contact/ContactDialog";
import { getTranslations } from "next-intl/server";
import { getPrintContact } from "@/features/resume/printContact";
//-----------------------------

// Resume Page Component
type Props = {
  searchParams: Promise<{ pdf?: string | string[] }>;
};

export default async function ResumePage({ searchParams }: Props) {
  const t = await getTranslations("resume");
  const { pdf } = await searchParams;
  const printContact = getPrintContact(
    typeof pdf === "string" ? pdf : undefined,
  );

  return (
    <main className="flex-1 py-16 print:py-0 print-[zoom:0.85]">
      {" "}
      <Container>
        <section className="mb-16 flex flex-col items-center gap-8 border-b border-slate-200 pb-12 text-center sm:flex-row sm:text-left print:mb-8 print:flex-row print:pb-6 print:text-left dark:border-slate-800">
          <Image
            src="/img/Tasi-biela.jpeg"
            alt="Tahssain Amir"
            width={128}
            height={128}
            loading="eager"
            className="h-32 w-32 shrink-0 rounded-full object-cover shadow-md"
          />
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-indigo-600">
              {t("greeting")}
            </p>
            <h1 className="text-4xl font-bold text-slate-900 sm:text-5xl dark:text-slate-100">
              {t("name")}
            </h1>
            <p className="mt-3 text-lg text-slate-500 dark:text-slate-400">
              {t("role")}
            </p>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-3 print:grid-cols-3 print:gap-8">
          <aside className="space-y-10 lg:col-span-1 print:col-span-1 print:space-y-6">
            <div>
              <SectionHeading>{t("aboutTitle")}</SectionHeading>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {t("about")}
              </p>
            </div>

            <div>
              <SectionHeading>{t("contactTitle")}</SectionHeading>
              <ul className="mb-4 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li>{t("contactLocation")}</li>
                {printContact?.email && (
                  <li>
                    <a href={`mailto:${printContact.email}`}>
                      {printContact.email}
                    </a>
                  </li>
                )}
                {printContact?.phone && (
                  <li>
                    <a href={`tel:${printContact.phone.replace(/\s/g, "")}`}>
                      {printContact.phone}
                    </a>
                  </li>
                )}
              </ul>
              <ContactDialog />
            </div>

            <div>
              <SectionHeading>{t("skillsTitle")}</SectionHeading>
              <div className="flex flex-wrap gap-2">
                <SkillBadge>TypeScript</SkillBadge>
                <SkillBadge>JavaScript</SkillBadge>
                <SkillBadge>React</SkillBadge>
                <SkillBadge>Next.js</SkillBadge>
                <SkillBadge>Node.js</SkillBadge>
                <SkillBadge>Tailwind CSS</SkillBadge>
                <SkillBadge>Bootstrap</SkillBadge>
                <SkillBadge>HTML</SkillBadge>
                <SkillBadge>CSS</SkillBadge>
                <SkillBadge>GitHub</SkillBadge>
              </div>
            </div>

            <div>
              <SectionHeading>{t("languagesTitle")}</SectionHeading>
              <ul className="space-y-1 text-sm text-slate-600 dark:text-slate-400">
                <li>{t("languageSlovak")}</li>
                <li>{t("languageEnglish")}</li>
                <li>{t("languageGerman")}</li>
              </ul>
            </div>
          </aside>

          <div className="space-y-12 lg:col-span-2 print:col-span-2 print:space-y-8">
            <div>
              <SectionHeading>{t("experienceTitle")}</SectionHeading>
              <TimelineItem
                period={t("exp1Period")}
                title={t("exp1Title")}
                subtitle={t("exp1Subtitle")}
                description={t("exp1Description")}
              />
              <TimelineItem
                period={t("exp2Period")}
                title={t("exp2Title")}
                subtitle={t("exp2Subtitle")}
                description={t("exp2Description")}
              />
              <TimelineItem
                period={t("exp3Period")}
                title={t("exp3Title")}
                subtitle={t("exp3Subtitle")}
                description={t("exp3Description")}
              />
            </div>

            <div>
              <SectionHeading>{t("educationTitle")}</SectionHeading>
              <TimelineItem
                period={t("edu1Period")}
                title={t("edu1Title")}
                subtitle={t("edu1Subtitle")}
                description={t("edu1Description")}
              />
              <TimelineItem
                period={t("edu2Period")}
                title={t("edu2Title")}
                subtitle={t("edu2Subtitle")}
                description={t("edu2Description")}
              />
              <TimelineItem
                period={t("edu3Period")}
                title={t("edu3Title")}
                subtitle={t("edu3Subtitle")}
                description={t("edu3Description")}
              />
              <TimelineItem
                period={t("edu4Period")}
                title={t("edu4Title")}
                subtitle={t("edu4Subtitle")}
                description={t("edu4Description")}
              />
              <TimelineItem
                period={t("edu5Period")}
                title={t("edu5Title")}
                subtitle={t("edu5Subtitle")}
                description={t("edu5Description")}
              />
            </div>
          </div>
        </div>
      </Container>
    </main>
  );
}
