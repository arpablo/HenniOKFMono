import { format } from "./i18n";
import type { OkfLabels } from "./labels-en";
import type { Contract } from "@okfmono/okf/metadata";
import type { Attestability } from "@okfmono/okf/trust";
import { type Lookup, PathFieldView } from "./path-field";

/**
 * The contract card of an Attested Computation: runtime, parameters, where the computation is, executor
 * with its receipt, attester and the state line. The application never runs
 * anything: there is no button to run, no executor is called, no query is
 * sent. The card never says "attested", "verified value" or "passed"; a
 * viewer has no receipt and no verdict. "Attestable" only means that
 * a consumer could attest a run.
 */
export function ContractCard({
  contract: c,
  attestability: a,
  lookup,
  t,
}: {
  contract: Contract;
  attestability: Attestability;
  lookup: Lookup;
  t: OkfLabels;
}) {
  const reasons = a.reasons.map((r) => t.contract.reasons[r]).join(", ");
  const state = a.attestable
    ? t.contract.attestable
    : format(t.contract.notAttestable, { reasons });
  return (
    <section aria-labelledby="okf-contract-title" className="okf-panel okf-contract">
      <h2 id="okf-contract-title" className="okf-panel__title">
        {t.contract.title}
      </h2>
      <p
        className={`okf-contract__state okf-contract__state--${a.attestable ? "attestable" : "not-attestable"}`}
        data-attestable={a.attestable ? "yes" : "no"}
      >
        <strong>{state}</strong>
        {a.dueForReview && (
          <span className="okf-contract__due"> · {t.contract.dueForReview}</span>
        )}
      </p>
      <dl className="okf-contract__fields">
        <div>
          <dt>{t.contract.runtime}</dt>
          <dd>
            {c.runtime ? (
              <code>{c.runtime}</code>
            ) : (
              <span className="okf-missing">{t.contract.missing}</span>
            )}
          </dd>
        </div>
        <div>
          <dt>{t.contract.parameters}</dt>
          <dd>
            {c.parameters.length === 0 ? (
              t.contract.none
            ) : (
              <div
                className="okf-frame"
                role="region"
                aria-label={t.contract.parameters}
                tabIndex={0}
              >
                <table className="okf-contract__parameters">
                  <thead>
                    <tr>
                      <th scope="col">{t.contract.parameterName}</th>
                      <th scope="col">{t.contract.parameterType}</th>
                      <th scope="col">{t.contract.parameterRequired}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {c.parameters.map((p, i) => (
                      <tr key={i}>
                        <td>
                          <code>{p.name}</code>
                        </td>
                        <td>
                          <code>{p.type}</code>
                        </td>
                        <td>{p.required ? t.contract.yes : t.contract.no}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </dd>
        </div>
        <div>
          <dt>{t.contract.computation}</dt>
          <dd>
            {c.computation.source === "field" ? (
              <PathFieldView field={c.computation.field} lookup={lookup} t={t} />
            ) : c.computation.source === "inline" ? (
              <a href="#okf-computation">{t.contract.computationInline}</a>
            ) : (
              <>
                <span className="okf-missing">{t.contract.missing}</span>
                {c.computation.field && (
                  <>
                    {" "}
                    <PathFieldView field={c.computation.field} lookup={lookup} t={t} />
                  </>
                )}
              </>
            )}
          </dd>
        </div>
        <div>
          <dt>{t.contract.executor}</dt>
          <dd>
            {c.executor ? (
              <>
                <PathFieldView field={c.executor.resource} lookup={lookup} t={t} />
                {c.executor.receipt && c.executor.receipt.length > 0 && (
                  <span className="okf-contract__receipt">
                    {" · "}
                    {t.contract.receipt}:{" "}
                    {c.executor.receipt.map((r, i) => (
                      <span key={r}>
                        {i > 0 && ", "}
                        <code>{r}</code>
                      </span>
                    ))}
                  </span>
                )}
              </>
            ) : (
              t.contract.none
            )}
          </dd>
        </div>
        <div>
          <dt>{t.contract.attester}</dt>
          <dd>
            {c.attester ? (
              <PathFieldView field={c.attester.resource} lookup={lookup} t={t} />
            ) : (
              <span className="okf-missing">{t.contract.noAttester}</span>
            )}
          </dd>
        </div>
      </dl>
      <p className="okf-contract__note">
        {a.attestable ? t.contract.attestableNote : t.contract.note}
      </p>
    </section>
  );
}
