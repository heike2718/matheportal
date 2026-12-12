package de.mathejungalt.minikaenguru.anwendung.domain.utils;

import java.text.Normalizer;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

/**
 * MappingUtils.
 */
public final class MappingUtils {

    private static final DateTimeFormatter DATE_TIME_FORMATTER = DateTimeFormatter.ofPattern("dd.MM.yyyy HH:mm:ss");

    /**
     * MappingUtils.
     */
    private MappingUtils() {
        //
    }

    /**
     * Formatiert das gegebene localDateTime zum Format 'dd.MM.yyyy HH:mm:ss'.
     *
     * @param localDateTime LocalDateTime
     * @return String und null wenn localDateTime null ist.
     */
    public static String formatToDateWithTimeStringNullSave(final LocalDateTime localDateTime) {
        if (localDateTime == null) {
            return null;
        }

        return DATE_TIME_FORMATTER.format(localDateTime);
    }

    /**
     * Normalisiert den gegebenen String in Kleinbuchstaben basierend auf dem Normalizer.
     *
     * @param source String darf null sein
     * @return String oder null
     */
    public static String normalizeToLowerCaseNullSafe(final String source) {
        if (source == null) {
            return null;
        }

        return Normalizer.normalize(source.strip().toLowerCase(Locale.ROOT), Normalizer.Form.NFC);
    }

}
