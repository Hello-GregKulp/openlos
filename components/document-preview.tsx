/* eslint-disable @next/next/no-img-element */
import { formatDate, formatDateTime } from "@/lib/dates";
import { formatProvenanceFooter } from "@/lib/export/provenance";
import {
  chunkEndorsements,
  getExportPageCount,
  getSignatureDisplay,
} from "@/lib/export/rendering";
import type { ExportEndorsement, ProvenanceMetadata } from "@/lib/export/types";
import { shortHash } from "@/lib/hash";

export type PreviewEndorsement = ExportEndorsement;

type DocumentPreviewProps = {
  title: string;
  candidateName: string;
  content: string;
  version: string;
  frozenAt: string;
  contentHash: string;
  endorsements?: PreviewEndorsement[];
  provenance?: ProvenanceMetadata;
  showEndorsements?: boolean;
};

export function DocumentPreview({
  title,
  candidateName,
  content,
  version,
  frozenAt,
  contentHash,
  endorsements = [],
  provenance,
  showEndorsements = false,
}: DocumentPreviewProps) {
  const endorsementPages = showEndorsements ? chunkEndorsements(endorsements) : [];
  const totalPages = showEndorsements ? getExportPageCount(endorsements.length) : 1;

  return (
    <div className="mx-auto grid w-full max-w-[8.5in] gap-8">
      <article className="flex min-h-[11in] flex-col border bg-white px-8 py-10 text-neutral-950 shadow-document sm:px-16 sm:py-14">
        <header className="border-b border-neutral-200 pb-7">
          <p className="text-xs uppercase text-neutral-500">{title}</p>
          <h2 className="mt-4 font-serif text-4xl font-semibold tracking-normal">
            Letter of Support
          </h2>
          <dl className="mt-7 grid gap-3 text-sm text-neutral-700 sm:grid-cols-2">
            <Meta label="Candidate" value={candidateName} />
            <Meta label="Date" value={formatDate(frozenAt)} />
            <Meta label="Frozen version" value={version} />
            <Meta label="Frozen timestamp" value={formatDateTime(frozenAt)} />
          </dl>
        </header>

        <section className="max-w-[6.5in] flex-1 whitespace-pre-wrap py-10 font-serif text-[16px] leading-8 text-neutral-800">
          {content}
        </section>

        {showEndorsements ? (
          <p className="mb-6 border-t border-neutral-200 pt-5 text-sm leading-6 text-neutral-600">
            Endorsements associated with this frozen version appear on the following page.
          </p>
        ) : null}
        <PageFooter
          provenance={provenance}
          contentHash={contentHash}
          pageNumber={1}
          totalPages={totalPages}
        />
      </article>

      {showEndorsements
        ? endorsementPages.map((pageEndorsements, pageIndex) => (
            <article
              className="flex min-h-[11in] flex-col border bg-white px-6 py-10 text-neutral-950 shadow-document sm:px-12 sm:py-14"
              key={pageIndex}
            >
              <header className="border-b border-neutral-200 pb-6">
                <h2 className="font-serif text-3xl font-semibold tracking-normal">
                  Endorsements
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-neutral-600">
                  Supporters below endorsed frozen {version}. Endorsement status reflects
                  the validity date recorded with each endorsement.
                </p>
              </header>
              <div className="flex-1 overflow-x-auto py-7">
                <EndorsementTable endorsements={pageEndorsements} />
              </div>
              <PageFooter
                provenance={provenance}
                contentHash={contentHash}
                pageNumber={pageIndex + 2}
                totalPages={totalPages}
              />
            </article>
          ))
        : null}
    </div>
  );
}

function EndorsementTable({ endorsements }: { endorsements: PreviewEndorsement[] }) {
  return (
    <table className="w-full min-w-[720px] border-collapse text-left text-[12px] leading-5">
      <thead>
        <tr className="border-b border-neutral-300 text-[11px] uppercase text-neutral-500">
          <th className="w-[16%] py-2 pr-3 font-medium">Supporter</th>
          <th className="w-[15%] px-3 py-2 font-medium">Role/title</th>
          <th className="w-[22%] px-3 py-2 font-medium">Relationship</th>
          <th className="w-[11%] px-3 py-2 font-medium">Signed</th>
          <th className="w-[11%] px-3 py-2 font-medium">Valid through</th>
          <th className="w-[9%] px-3 py-2 font-medium">Status</th>
          <th className="w-[16%] py-2 pl-3 font-medium">Signature</th>
        </tr>
      </thead>
      <tbody>
        {endorsements.length ? (
          endorsements.map((endorsement) => {
            const signature = getSignatureDisplay(endorsement);

            return (
              <tr className="border-b border-neutral-200 align-top" key={endorsement.id ?? endorsement.fullName}>
                <td className="py-4 pr-3 font-medium text-neutral-950">
                  {endorsement.fullName}
                </td>
                <td className="px-3 py-4 text-neutral-700">{endorsement.roleTitle}</td>
                <td className="px-3 py-4 text-neutral-700">{endorsement.relationship}</td>
                <td className="px-3 py-4 text-neutral-700">
                  {endorsement.signedAtLabel ?? formatDate(endorsement.signedAt)}
                </td>
                <td className="px-3 py-4 text-neutral-700">
                  {endorsement.endorsementExpiresAtLabel ??
                    formatDate(endorsement.endorsementExpiresAt)}
                </td>
                <td className="px-3 py-4 text-neutral-700">{endorsement.status}</td>
                <td className="py-4 pl-3">
                  {signature.kind === "image" ? (
                    <img
                      alt={signature.label + " for " + endorsement.fullName}
                      className="max-h-14 max-w-36 object-contain"
                      src={signature.value}
                    />
                  ) : (
                    <span className="font-serif text-lg italic text-neutral-950">
                      {signature.value}
                    </span>
                  )}
                </td>
              </tr>
            );
          })
        ) : (
          <tr>
            <td className="py-5 text-sm text-neutral-600" colSpan={7}>
              No endorsements recorded for this frozen version.
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
}

function PageFooter({
  provenance,
  contentHash,
  pageNumber,
  totalPages,
}: {
  provenance?: ProvenanceMetadata;
  contentHash: string;
  pageNumber: number;
  totalPages: number;
}) {
  const text = provenance
    ? formatProvenanceFooter(provenance, { pageNumber, totalPages })
    : `OpenLOS provenance | SHA-256 ${shortHash(contentHash)} | Page: ${pageNumber} of ${totalPages}`;

  return (
    <footer className="border-t border-neutral-200 pt-4 text-[10px] leading-4 text-neutral-500">
      {text}
    </footer>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1">
      <dt className="text-xs uppercase text-neutral-500">{label}</dt>
      <dd className="break-words text-neutral-900">{value}</dd>
    </div>
  );
}
