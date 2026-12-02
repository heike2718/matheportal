package de.mathejungalt.minikaenguru.anwendung.infrastructure.logging;

import java.util.logging.Filter;
import java.util.logging.LogRecord;

import io.quarkus.logging.LoggingFilter;

import org.hibernate.exception.ConstraintViolationException;

import de.mathejungalt.minikaenguru.anwendung.domain.exception.ExcpetionUtils;
import de.mathejungalt.minikaenguru.anwendung.infrastructure.persistence.entities.KlasseEntity;

/**
 * KlassenConflictLoggingFilter. Unterdrückt Transaktionswarnungen bei bereits vergebenen Klassennamen.
 */
@LoggingFilter(name = "klassen-conflict")
public final class KlassenConflictLoggingFilter implements Filter {

    @Override
    public boolean isLoggable(final LogRecord record) {

        return ExcpetionUtils
                .findCause(record.getThrown(), ConstraintViolationException.class)
                .map(exception -> !KlasseEntity.UK_NAME_KLASSEN.equals(exception.getConstraintName()))
                .orElse(true);
    }
}
