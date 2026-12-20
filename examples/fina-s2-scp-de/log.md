# Änderungsprotokoll

## 2026-12-15
* **Update**: Armin Pfarr hat jede Seite geprüft. Jede Seite mit Front Matter trägt `verified: { by: "human:armin-pfarr", at: "2026-12-15T12:00:00Z" }`, der Text ist unverändert.

## 2026-12-11
* **Update**: jeder Sicherheitshinweis steht wieder dort, wo er im Text stand, als Einbettung seines Gefahrenhinweises, ein Link mit dem Titel `embed` allein in seinem Absatz. Ein Leser, der Einbettungen kennt, zeigt den Gefahrenhinweis dort als Box, jeder andere zeigt den Link. Die geänderten Seiten tragen Revision 3.
* **Update**: die Sicherheitshinweise sind eigene Seiten vom Typ `OKF-Hazard` unter [Gefahrenhinweise](safety/hazards/index.md), jede mit ihrer Stufe in `x-okf-hazard`. Die Seiten, in denen sie standen, nennen sie mit der Relation `has-hazard` und tragen eine höhere Revision. Die drei Hinweise zur Umwelt bleiben als Blöcke im Text.

## 2026-12-10
* **Create**: deutsche Fassung des Bundles `fina-s2-scp`, übersetzt aus dem Englischen. Jede Seite trägt die Konzept-id, die Revision und die Relation `variant-of` ihrer englischen Seite, die Wurzel die Sprache `de`. Seiten, die die Fina S2 mit der Fina S1 teilt, haben denselben Text wie im Bundle `fina-s1-scp-de`. Ordner, Dateinamen und Bilder sind die des englischen Bundles. Die Anker des [Glossars](appendix/glossary.md) folgen den deutschen Begriffen.
