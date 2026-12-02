import IssueAnalytics from "@/components/analytics/issue-analytics";
import ComponentCard from "@/components/common/component-card";
import PageBreadcrumb from "@/components/common/page-breadcrumb";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

export const metadata: Metadata = {
  title: "Issue Analytics | PolicyFlow",
  description:
    "Issued policy analytics collected from the policy.issued Kafka events.",
};

export default async function IssueAnalyticsPage() {
  const t = await getTranslations("policyFlow.issueAnalytics");

  return (
    <div>
      <PageBreadcrumb pageTitle={t("title")} />

      <ComponentCard title={t("cardTitle")} desc={t("description")}>
        <IssueAnalytics />
      </ComponentCard>
    </div>
  );
}
