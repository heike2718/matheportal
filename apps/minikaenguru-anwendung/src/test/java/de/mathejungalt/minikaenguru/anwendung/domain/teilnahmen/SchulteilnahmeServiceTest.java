package de.mathejungalt.minikaenguru.anwendung.domain.teilnahmen;

import java.security.Principal;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import io.quarkus.security.identity.SecurityIdentity;

import de.mathejungalt.minikaenguru.anwendung.domain.auditevents.AuditEventService;
import de.mathejungalt.minikaenguru.anwendung.domain.auditevents.AuditEventType;
import de.mathejungalt.minikaenguru.anwendung.domain.authorization.MinikaenguruAuthorizationException;
import de.mathejungalt.minikaenguru.anwendung.domain.exception.MinikaenguruConflictException;
import de.mathejungalt.minikaenguru.anwendung.domain.generated.Auswertungsart;
import de.mathejungalt.minikaenguru.anwendung.domain.generated.Schule;
import de.mathejungalt.minikaenguru.anwendung.domain.generated.Schulteilnahme;
import de.mathejungalt.minikaenguru.anwendung.domain.generated.Wettbewerb;
import de.mathejungalt.minikaenguru.anwendung.domain.generated.Wettbewerbsdurchfuehrungsart;
import de.mathejungalt.minikaenguru.anwendung.domain.generated.Wettbewerbsstatus;
import de.mathejungalt.minikaenguru.anwendung.domain.schulkatalog.SchulkatalogService;
import de.mathejungalt.minikaenguru.anwendung.domain.wettbewerb.WettbewerbService;
import de.mathejungalt.minikaenguru.anwendung.domain.wettbewerbsdurchfuehrende.WettbewerbsdurchfuehrendeService;
import de.mathejungalt.minikaenguru.anwendung.infrastructure.persistence.dao.CountDao;
import de.mathejungalt.minikaenguru.anwendung.infrastructure.persistence.dao.TeilnahmeDao;
import de.mathejungalt.minikaenguru.anwendung.infrastructure.persistence.entities.TeilnahmeEntity;
import de.mathejungalt.minikaenguru.anwendung.infrastructure.persistence.entities.WettbewerbsdurchfuehrenderEntity;

import static org.junit.jupiter.api.Assertions.assertAll;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.doReturn;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * SchulteilnahmeServiceTest.
 */
@ExtendWith(MockitoExtension.class)
public class SchulteilnahmeServiceTest {

    private static final String USER_UUID = "abcdef-123456";

    private static final String KUERZEL = "S1234567";
    private static final Auswertungsart AUSWERTUNGSART = Auswertungsart.ONLINE;

    private final WettbewerbsdurchfuehrenderEntity lehrperson = WettbewerbsdurchfuehrenderEntity
            .builder()
            .art(Wettbewerbsdurchfuehrungsart.SCHULE)
            .schulkuerzel(KUERZEL)
            .build();

    // Ort und Land sind an dieser Stelle unwichtig.
    private final Schule schule = new Schule().kuerzel(KUERZEL).name("Baumschule");

    // Wanduhr zeigt die Stunde des Instant an mit ZoneId Z, also UTC (Greenwitch)
    // damit man mental nicht rechnen muss, gehen wir auf UTC
    // In PROD sagt die Systemzeit UTC, die env-Variable für die Zeitzone verschiebt
    // es für LocalDateTime.now(clock) auf die Wanduhrzeit von Berlin.
    private final Clock fixedClock = Clock.fixed(Instant.parse("2026-04-08T10:15:30Z"), ZoneOffset.UTC);

    private Principal principal;

    @Mock
    SecurityIdentity securityIdentity;

    @Mock
    WettbewerbService wettbewerbService;

    @Mock
    WettbewerbsdurchfuehrendeService wettbewerbsdurchfuehrendeService;

    @Mock
    TeilnahmeDao teilnahmeDao;

    @Mock
    CountDao countDao;

    @Mock
    Clock clock;

    @Mock
    AuditEventService auditEventService;

    @Mock
    TeilnahmenService teilnahmenService;

    @Mock
    SchulkatalogService schulkatalogService;

    @InjectMocks
    SchulteilnahmeService schulteilnahmeService;

    @BeforeEach
    void setUp() {

        principal = new Principal() {

            @Override
            public String getName() {
                return USER_UUID;
            }

        };
    }

    @ParameterizedTest
    @EnumSource(value = Wettbewerbsstatus.class, names = { "ANMELDUNG", "DOWNLOAD_LEHRER", "DOWNLOAD_PRIVAT" })
    void should_schulteilnahmeAnlegene_work_with_auswertungsart_online(final Wettbewerbsstatus wettbewerbsstatus) {

        // arrange
        doReturn(fixedClock.instant()).when(clock).instant();
        doReturn(fixedClock.getZone()).when(clock).getZone();

        when(securityIdentity.getPrincipal()).thenReturn(principal);

        when(wettbewerbsdurchfuehrendeService.loadWettbewerbsdurchfuehrendenAndAuditMissing(anyString()))
                .thenReturn(lehrperson);

        final Wettbewerb aktuellerWettbewerb = new Wettbewerb().status(wettbewerbsstatus).jahr(2026);
        when(wettbewerbService.loadAktuellenWettbewerb()).thenReturn(aktuellerWettbewerb);

        when(teilnahmeDao.loadTeilnahmereferenzen(KUERZEL)).thenReturn(new ArrayList<>());
        doNothing().when(teilnahmeDao).insertTeilnahme(any(TeilnahmeEntity.class));

        when(schulkatalogService.loadSchulenByKuerzel(any(String[].class))).thenReturn(List.of(schule));

        final Schulteilnahme teilnahme = schulteilnahmeService.schulteilnahmeAnlegen(KUERZEL, Auswertungsart.ONLINE);

        // assert
        assertAll(() -> assertNotNull(teilnahme), () -> assertNotNull(teilnahme.getSchule()),
                () -> assertEquals(2026, teilnahme.getJahr()),
                () -> assertEquals(Auswertungsart.ONLINE, teilnahme.getAuswertungsart()),
                () -> assertNull(teilnahme.getAngemeldetDurch()), () -> assertEquals(0, teilnahme.getAnzahlKinder()),
                () -> assertEquals(0, teilnahme.getAnzahlKlassen()),
                () -> assertEquals(0, teilnahme.getAnzahlLoesungszettel()),
                () -> assertEquals("08.04.2026 10:15:30", teilnahme.getAngemeldetAm()),
                () -> verify(securityIdentity).getPrincipal(),
                () -> verify(wettbewerbService).loadAktuellenWettbewerb(),
                () -> verify(wettbewerbsdurchfuehrendeService)
                        .loadWettbewerbsdurchfuehrendenAndAuditMissing(anyString()),
                () -> verify(teilnahmeDao).loadTeilnahmereferenzen(KUERZEL),
                () -> verify(teilnahmeDao).insertTeilnahme(any(TeilnahmeEntity.class)),
                () -> verify(schulkatalogService).loadSchulenByKuerzel(any(String[].class)));

    }

    @ParameterizedTest
    @EnumSource(value = Wettbewerbsstatus.class, names = { "ANMELDUNG", "DOWNLOAD_LEHRER", "DOWNLOAD_PRIVAT" })
    void should_schulteilnahmeAnlegene_work_with_auswertungsart_offline(final Wettbewerbsstatus wettbewerbsstatus) {

        // arrange
        doReturn(fixedClock.instant()).when(clock).instant();
        doReturn(fixedClock.getZone()).when(clock).getZone();

        when(securityIdentity.getPrincipal()).thenReturn(principal);

        when(wettbewerbsdurchfuehrendeService.loadWettbewerbsdurchfuehrendenAndAuditMissing(anyString()))
                .thenReturn(lehrperson);

        final Wettbewerb aktuellerWettbewerb = new Wettbewerb().status(wettbewerbsstatus).jahr(2026);
        when(wettbewerbService.loadAktuellenWettbewerb()).thenReturn(aktuellerWettbewerb);

        when(schulkatalogService.loadSchulenByKuerzel(any(String[].class))).thenReturn(List.of(schule));

        when(teilnahmeDao.loadTeilnahmereferenzen(KUERZEL)).thenReturn(new ArrayList<>());
        doNothing().when(teilnahmeDao).insertTeilnahme(any(TeilnahmeEntity.class));

        final Schulteilnahme teilnahme = schulteilnahmeService.schulteilnahmeAnlegen(KUERZEL, Auswertungsart.OFFLINE);

        // assert
        assertAll(() -> assertNotNull(teilnahme), () -> assertNotNull(teilnahme.getSchule()),
                () -> assertEquals(2026, teilnahme.getJahr()),
                () -> assertEquals(Auswertungsart.OFFLINE, teilnahme.getAuswertungsart()),
                () -> assertNull(teilnahme.getAngemeldetDurch()), () -> assertEquals(0, teilnahme.getAnzahlKinder()),
                () -> assertEquals(0, teilnahme.getAnzahlKlassen()),
                () -> assertEquals(0, teilnahme.getAnzahlLoesungszettel()),
                () -> assertEquals("08.04.2026 10:15:30", teilnahme.getAngemeldetAm()),
                () -> verify(securityIdentity).getPrincipal(),
                () -> verify(wettbewerbService).loadAktuellenWettbewerb(),
                () -> verify(wettbewerbsdurchfuehrendeService)
                        .loadWettbewerbsdurchfuehrendenAndAuditMissing(anyString()),
                () -> verify(teilnahmeDao).loadTeilnahmereferenzen(KUERZEL),
                () -> verify(teilnahmeDao).insertTeilnahme(any(TeilnahmeEntity.class)),
                () -> verify(schulkatalogService).loadSchulenByKuerzel(any(String[].class)));

    }

    @ParameterizedTest
    @EnumSource(value = Wettbewerbsstatus.class, names = { "ERFASST", "BEENDET" })
    void should_schulteilnahmeAnlegen_throwConflictException_because_of_wettbewerbsstatus(
            final Wettbewerbsstatus wettbewerbsstatus) {

        // arrange
        when(wettbewerbsdurchfuehrendeService.loadWettbewerbsdurchfuehrendenAndAuditMissing(anyString()))
                .thenReturn(lehrperson);

        final Wettbewerb aktuellerWettbewerb = new Wettbewerb().status(wettbewerbsstatus).jahr(2026);
        when(wettbewerbService.loadAktuellenWettbewerb()).thenReturn(aktuellerWettbewerb);

        // act
        final MinikaenguruConflictException exception = assertThrows(MinikaenguruConflictException.class,
                () -> schulteilnahmeService.schulteilnahmeAnlegen(KUERZEL, AUSWERTUNGSART));

        // assert
        assertAll(() -> assertEquals("Der aktuelle Wettbewerb lässt keine Anmeldung zu.", exception.getMessage()),
                () -> verify(securityIdentity, never()).getPrincipal(),
                () -> verify(wettbewerbService).loadAktuellenWettbewerb(),
                () -> verify(wettbewerbsdurchfuehrendeService)
                        .loadWettbewerbsdurchfuehrendenAndAuditMissing(anyString()),
                () -> verify(teilnahmeDao, never()).loadTeilnahmereferenzen(KUERZEL),
                () -> verify(teilnahmeDao, never()).insertTeilnahme(any(TeilnahmeEntity.class)),
                () -> verify(schulkatalogService, never()).loadSchulenByKuerzel(any(String[].class)));

    }

    @Test
    void should_schulteilnahmeAnlegen_throwAuthorizationException_when_durchfuehrender_lehrperson() {

        // arrange
        doNothing().when(auditEventService).recordAuditEvent(any(AuditEventType.class), anyString());
        // when(securityIdentity.getPrincipal()).thenReturn(principal);

        final WettbewerbsdurchfuehrenderEntity privatperson = WettbewerbsdurchfuehrenderEntity
                .builder()
                .art(Wettbewerbsdurchfuehrungsart.PRIVAT)
                .privatkuerzel(KUERZEL)
                .build();

        when(wettbewerbsdurchfuehrendeService.loadWettbewerbsdurchfuehrendenAndAuditMissing(anyString()))
                .thenReturn(privatperson);

        // act
        final MinikaenguruAuthorizationException exception = assertThrows(MinikaenguruAuthorizationException.class,
                () -> schulteilnahmeService.schulteilnahmeAnlegen(KUERZEL, AUSWERTUNGSART));

        // assert
        assertAll(
                () -> assertEquals("Sie können keine Schule zum Minikänguru-Wettbewerb anmelden.",
                        exception.getMessage()),
                () -> verify(securityIdentity, never()).getPrincipal(),
                () -> verify(wettbewerbService, never()).loadAktuellenWettbewerb(),
                () -> verify(wettbewerbsdurchfuehrendeService)
                        .loadWettbewerbsdurchfuehrendenAndAuditMissing(anyString()),
                () -> verify(teilnahmeDao, never()).loadTeilnahmereferenzen(KUERZEL),
                () -> verify(teilnahmeDao, never()).insertTeilnahme(any(TeilnahmeEntity.class)),
                () -> verify(auditEventService).recordAuditEvent(any(AuditEventType.class), anyString()),
                () -> verify(schulkatalogService, never()).loadSchulenByKuerzel(any(String[].class)));
    }
}
