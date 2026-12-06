package de.mathejungalt.minikaenguru.anwendung.domain.teilnahmen;

import java.time.Clock;
import java.time.LocalDateTime;
import java.util.List;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;

import io.quarkus.security.identity.SecurityIdentity;

import de.mathejungalt.minikaenguru.anwendung.domain.auditevents.AuditEventService;
import de.mathejungalt.minikaenguru.anwendung.domain.auditevents.AuditEventType;
import de.mathejungalt.minikaenguru.anwendung.domain.authorization.MinikaenguruAuthorizationException;
import de.mathejungalt.minikaenguru.anwendung.domain.exception.MinikaenguruConflictException;
import de.mathejungalt.minikaenguru.anwendung.domain.exception.ResourceNotFoundException;
import de.mathejungalt.minikaenguru.anwendung.domain.generated.Anmeldestatus;
import de.mathejungalt.minikaenguru.anwendung.domain.generated.Auswertungsart;
import de.mathejungalt.minikaenguru.anwendung.domain.generated.Schule;
import de.mathejungalt.minikaenguru.anwendung.domain.generated.Schulteilnahme;
import de.mathejungalt.minikaenguru.anwendung.domain.generated.TeilnahmeReferenz;
import de.mathejungalt.minikaenguru.anwendung.domain.generated.Wettbewerb;
import de.mathejungalt.minikaenguru.anwendung.domain.generated.Wettbewerbsdurchfuehrungsart;
import de.mathejungalt.minikaenguru.anwendung.domain.schulkatalog.SchulkatalogService;
import de.mathejungalt.minikaenguru.anwendung.domain.utils.MappingUtils;
import de.mathejungalt.minikaenguru.anwendung.domain.wettbewerb.WettbewerbService;
import de.mathejungalt.minikaenguru.anwendung.domain.wettbewerbsdurchfuehrende.WettbewerbsdurchfuehrendeService;
import de.mathejungalt.minikaenguru.anwendung.infrastructure.authorization.AuthorizationKey;
import de.mathejungalt.minikaenguru.anwendung.infrastructure.authorization.KuerzelZugriff;
import de.mathejungalt.minikaenguru.anwendung.infrastructure.persistence.dao.CountDao;
import de.mathejungalt.minikaenguru.anwendung.infrastructure.persistence.dao.TeilnahmeDao;
import de.mathejungalt.minikaenguru.anwendung.infrastructure.persistence.entities.TeilnahmeEntity;
import de.mathejungalt.minikaenguru.anwendung.infrastructure.persistence.entities.WettbewerbsdurchfuehrenderEntity;

/**
 * SchulteilnahmeService.
 */
@ApplicationScoped
public class SchulteilnahmeService {

    @Inject
    SecurityIdentity securityIdentity;

    @Inject
    WettbewerbService wettbewerbService;

    @Inject
    WettbewerbsdurchfuehrendeService wettbewerbsdurchfuehrendeService;

    @Inject
    SchulkatalogService schulkatalogService;

    @Inject
    AuditEventService auditEventService;

    @Inject
    TeilnahmenService teilnahmenService;

    @Inject
    TeilnahmeDao teilnahmeDao;

    @Inject
    CountDao countDao;

    @Inject
    Clock clock;

    /**
     * Legt eine Schulteilnahme zum aktuellen Wettbewerb an.
     *
     * @param schuleId       String das schulkuerzel
     * @param auswertungsart Auswertungsart
     * @return Schulteilnahme
     */
    @KuerzelZugriff("schule: Teilnahme anlegen")
    public Schulteilnahme schulteilnahmeAnlegen(final @AuthorizationKey String schuleId,
            final Auswertungsart auswertungsart) {

        // es ist einfacher, diese Methode zu verwenden. Es wird an dieser Stelle nie
        // ein AuditEvent ausgelöst werden wegen der interceptorgesteuerten
        // Autorisierung
        final WettbewerbsdurchfuehrenderEntity durchfuehrender = wettbewerbsdurchfuehrendeService
                .loadWettbewerbsdurchfuehrendenAndAuditMissing("Laden der aktuellen Schulteilnahme");

        if (Wettbewerbsdurchfuehrungsart.PRIVAT == durchfuehrender.getArt()) {
            final String message = "Wettbewerbsanmeldung Schule: Benutzer ist Privatperson";
            auditEventService.recordAuditEvent(AuditEventType.ACCESS_DENIED, message);
            throw new MinikaenguruAuthorizationException(
                    "Sie können keine Schule zum Minikänguru-Wettbewerb anmelden.");
        }

        final Wettbewerb aktuellerWettbewerb = wettbewerbService.loadAktuellenWettbewerb();

        if (!TeilnahmeUtils.laesstWettbewerbsstatusAnmeldungZu(aktuellerWettbewerb)) {
            throw new MinikaenguruConflictException("Der aktuelle Wettbewerb lässt keine Anmeldung zu.");
        }

        final List<TeilnahmeReferenz> teilnahmerefs = teilnahmeDao.loadTeilnahmereferenzen(schuleId);

        if (Anmeldestatus.BEREITS_ANGEMELDET == TeilnahmeUtils
                .berechneAnmeldestatus(aktuellerWettbewerb, teilnahmerefs)) {
            throw new MinikaenguruConflictException("Die Schule ist bereits zum aktuellen Wettbewerb angemeldet.");
        }

        final LocalDateTime now = LocalDateTime.now(clock);

        final TeilnahmeEntity teilnahmeEntity = TeilnahmeEntity
                .builder()
                .teilnahmeart(Wettbewerbsdurchfuehrungsart.SCHULE)
                .teilnahmekuerzel(schuleId)
                .createdAt(now)
                .angemeldetDurch(securityIdentity.getPrincipal().getName())
                .auswertungsart(auswertungsart)
                .jahr(aktuellerWettbewerb.getJahr())
                .build();

        teilnahmeDao.insertTeilnahme(teilnahmeEntity);

        return mapFromEntity(teilnahmeEntity, getSchule(schuleId), true);
    }

    /**
     * Läd die Teilnahme der gegebenen Schule am aktuellen Wettbewerb.
     *
     * @param schuleId String das schulkuerzel
     * @return Teilnahme
     */
    @KuerzelZugriff("schule: aktuelle Teilnahme laden")
    public Schulteilnahme loadAktuelleSchulteilnahme(final @AuthorizationKey String schuleId) {

        // es ist einfacher, diese Methode zu verwenden. Es wird an dieser Stelle nie
        // ein AuditEvent ausgelöst werden wegen der interceptorgesteuerten
        // Autorisierung
        final WettbewerbsdurchfuehrenderEntity durchfuehrender = wettbewerbsdurchfuehrendeService
                .loadWettbewerbsdurchfuehrendenAndAuditMissing("Laden der aktuellen Schulteilnahme");

        if (Wettbewerbsdurchfuehrungsart.PRIVAT == durchfuehrender.getArt()) {
            final String message = "Laden der aktuellen Teilnahme einer Schule: Benutzer ist Privatperson";
            auditEventService.recordAuditEvent(AuditEventType.ACCESS_DENIED, message);
            throw new MinikaenguruAuthorizationException("Sie können keine Schulteilnahmen laden.");
        }

        final TeilnahmeEntity teilnahmeEntity = teilnahmenService
                .findTeilnahmeEntityForTeilnahmekuerzelAktuellesWettbewerbsjahr(schuleId);

        if (teilnahmeEntity == null) {
            throw new ResourceNotFoundException("Diese Resource gibt es leider nicht oder nicht mehr.");
        }

        return mapFromEntity(teilnahmeEntity, getSchule(schuleId), false);
    }

    private Schule getSchule(final String schulkuerzel) {
        // Das ist in Ordnung: da niemand Schulen, die bereits einmal am Wettbwerb
        // teilgenommen haben, jemals löscht, gibt es diese Schule IMMER.
        return schulkatalogService.loadSchulenByKuerzel(new String[] { schulkuerzel }).getFirst();
    }

    private Schulteilnahme mapFromEntity(final TeilnahmeEntity entity, final Schule schule, final boolean isNeu) {
        final Schulteilnahme teilnahme = new Schulteilnahme()
                .jahr(entity.getJahr())
                .schule(schule)
                .angemeldetAm(MappingUtils.formatToDateWithTimeStringNullSave(entity.getCreatedAt()))
                .auswertungsart(entity.getAuswertungsart());

        if (isNeu) {
            teilnahme.setAnzahlKinder(0);
            teilnahme.setAnzahlKlassen(0);
            teilnahme.setAnzahlLoesungszettel(0);
        }

        teilnahme.setAnzahlKlassen(countDao.getAnzahlKlassenByKuerzelSchule(entity.getTeilnahmekuerzel()));
        teilnahme.setAnzahlKinder(countDao.getAnzahlKinderByTeilnahmekuerzel(entity.getTeilnahmekuerzel()));
        teilnahme
                .setAnzahlLoesungszettel(countDao
                        .getAnzahlLoesungszettelByTeilnahmekuerzelAndJahr(entity.getTeilnahmekuerzel(),
                                entity.getJahr()));

        return teilnahme;
    }

}
