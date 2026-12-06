package de.mathejungalt.minikaenguru.anwendung.domain.schule;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import de.mathejungalt.minikaenguru.anwendung.domain.exception.MinikaenguruConflictException;
import de.mathejungalt.minikaenguru.anwendung.domain.exception.ResourceNotFoundException;
import de.mathejungalt.minikaenguru.anwendung.domain.generated.KlasseRequest;
import de.mathejungalt.minikaenguru.anwendung.infrastructure.persistence.dao.KlasseDao;
import de.mathejungalt.minikaenguru.anwendung.infrastructure.persistence.entities.KlasseEntity;

import static org.junit.jupiter.api.Assertions.assertAll;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
public class SchuleServiceTest {

    @Mock
    KlasseDao klasseDao;

    @InjectMocks
    SchuleService schuleService;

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
    void should_klasseAendern_throwMinikaenguruConflictException_when_concurrently_updated() {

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
                () -> verify(klasseDao).findKlasseByPrimaryKey(klasseId));
    }
}
