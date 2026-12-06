# Gemeinsame UI-Komponenten: Struktur, Abhängigkeiten und Branding

- **Zweck:** gemeinsame, anwendungsübergreifende Komponenten.
- **Aufteilung und Tags:** shared-components-model und shared-components-ui.
- **Abhängigkeiten:** UI → Model
- **Branding:** Anwendung setzt über das InjectionToken BRANDING_CONTEXT als Kontext den namen aus [\_branding.scss](../libs/shared-ui-theme/src/lib/styles/_branding.scss). Komponenten übernehmen dieses als Host-Attribut 'data-brand'
- Warum nicht in [feedback-ui](../libs/portal/feedback/feedback-ui/)? module boundary: feedback-ui hat eine host-only-Grenze

## ConfirmDialog

**Zweck:** generischer Bestätigungsdialog: Dialog zeigt eine Frage an, mit Button "Nein" kann abgelehnt werden, mit Button "Ja" bestätigt
**Modell:** ConfirmDialogData mit question: string, ConfirmDialogOutcome mit confirmed: boolean
**Anfangsfokus:** Nein, um versehentliches Bestätigen zu unterbinden
**Doalogverhalten:** Nur über Klick auf einen der beiden Buttons
