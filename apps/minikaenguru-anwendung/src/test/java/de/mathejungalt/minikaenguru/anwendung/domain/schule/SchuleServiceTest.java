package de.mathejungalt.minikaenguru.anwendung.domain.schule;

import java.security.Principal;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;

import jakarta.persistence.OptimisticLockException;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import io.quarkus.security.identity.SecurityIdentity;

import de.mathejungalt.minikaenguru.anwendung.domain.exception.MinikaenguruConflictException;
import de.mathejungalt.minikaenguru.anwendung.domain.exception.ResourceNotFoundException;
import de.mathejungalt.minikaenguru.anwendung.domain.generated.KlasseRequest;
import de.mathejungalt.minikaenguru.anwendung.infrastructure.persistence.dao.KlasseDao;
import de.mathejungalt.minikaenguru.anwendung.infrastructure.persistence.entities.KlasseEntity;

import static org.junit.jupiter.api.Assertions.assertAll;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doReturn;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
public class SchuleServiceTest {

    private static final String USER_UUID = "abcdef-123456";

    // Wanduhr zeigt die Stunde des Instant an mit ZoneId Z, also UTC (Greenwitch)
    // damit man mental nicht rechnen muss, gehen wir auf UTC
    // In PROD sagt die Systemzeit UTC, die env-Variable für die Zeitzone verschiebt
    // es für LocalDateTime.now(clock) auf die Wanduhrzeit von Berlin.
    private final Clock fixedClock = Clock.fixed(Instant.parse("2026-04-08T10:15:30Z"), ZoneOffset.UTC);

    private Principal principal;

    @Mock
    KlasseDao klasseDao;

    @Mock
    Clock clock;

    @Mock
    SecurityIdentity securityIdentity;

    @InjectMocks
    SchuleService schuleService;

    @BeforeEach
    void setUp() {

        principal = new Principal() {

            @Override
            public String getName() {
                return USER_UUID;
            }

        };
    }

    @Test
    void should_klasseAendern_throwResourceNotFoundException_when_klasse_from_other_school() {

        // arrange
        final String klasseId = "abcdef";
        final String schulkuerzel = "S1234567";
        final KlasseEntity klasseEntity = KlasseEntity
                .builder()
                .name("Fuchsklasse")
                .schulkuerzel("7654321")
                .uuid(klasseId)
                .version(3)
                .build();
        final KlasseRequest klasseRequest = new KlasseRequest().name("Luchsklasse").version(2);

        when(klasseDao.findKlasseByPrimaryKey(klasseId)).thenReturn(klasseEntity);

        // act
        assertThrows(ResourceNotFoundException.class,
                () -> schuleService.klasseAendern(schulkuerzel, klasseId, klasseRequest));
    }

    @Test
    void should_klasseAendern_throwMinikaenguruConflictException_when_requestVersion_differs_from_entity_version() {

        // arrange
        final String klasseId = "abcdef";
        final String schulkuerzel = "S1234567";
        final KlasseEntity klasseEntity = KlasseEntity
                .builder()
                .name("Fuchsklasse")
                .schulkuerzel(schulkuerzel)
                .uuid(klasseId)
                .version(3)
                .build();
        final KlasseRequest klasseRequest = new KlasseRequest().name("Luchsklasse").version(2);

        when(klasseDao.findKlasseByPrimaryKey(klasseId)).thenReturn(klasseEntity);

        // act
        final MinikaenguruConflictException exception = assertThrows(MinikaenguruConflictException.class,
                () -> schuleService.klasseAendern(schulkuerzel, klasseId, klasseRequest));

        // assert
        assertAll(() -> assertEquals("Die Klasse wurde in der Zwischenzeit geändert.", exception.getMessage()),
                () -> verify(klasseDao).findKlasseByPrimaryKey(klasseId),
                () -> verify(klasseDao, never()).updateKlasse(any(KlasseEntity.class)));
    }

    @Test
    void should_klasseAendern_throwMinikaenguruConflictException_when_OptimisticLockException_is_thrown() {

        // arrange
        doReturn(fixedClock.instant()).when(clock).instant();
        doReturn(fixedClock.getZone()).when(clock).getZone();

        when(securityIdentity.getPrincipal()).thenReturn(principal);

        final String klasseId = "abcdef";
        final String schulkuerzel = "S1234567";
        final KlasseEntity klasseEntity = KlasseEntity
                .builder()
                .name("Fuchsklasse")
                .schulkuerzel(schulkuerzel)
                .uuid(klasseId)
                .version(2)
                .build();
        final KlasseRequest klasseRequest = new KlasseRequest().name("Luchsklasse").version(2);

        when(klasseDao.findKlasseByPrimaryKey(klasseId)).thenReturn(klasseEntity);
        when(klasseDao.updateKlasse(any(KlasseEntity.class))).thenThrow(new OptimisticLockException());

        // act
        final MinikaenguruConflictException exception = assertThrows(MinikaenguruConflictException.class,
                () -> schuleService.klasseAendern(schulkuerzel, klasseId, klasseRequest));

        // assert
        assertAll(() -> assertEquals("Die Klasse wurde in der Zwischenzeit geändert.", exception.getMessage()),
                () -> verify(klasseDao).findKlasseByPrimaryKey(klasseId),
                () -> verify(klasseDao).updateKlasse(any(KlasseEntity.class)));
    }
}
