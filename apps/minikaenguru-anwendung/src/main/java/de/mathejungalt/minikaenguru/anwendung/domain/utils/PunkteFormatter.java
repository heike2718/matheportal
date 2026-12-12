package de.mathejungalt.minikaenguru.anwendung.domain.utils;

import java.math.BigDecimal;
import java.text.NumberFormat;
import java.util.Locale;

import de.mathejungalt.minikaenguru.anwendung.domain.generated.Sprache;

/**
 * PunkteFormatter. Formatiert Zahlen für die Wettbewerbssprache.
 */
public final class PunkteFormatter {

    /**
     * NumberFormatter.
     */
    private PunkteFormatter() {
        super();
    }

    /**
     * Formatiert die intern als Hundertfaches gespeicherte Punktzahl.
     *
     * @param punkte  das Hundertfache der tatsächlichen Punktzahl
     * @param sprache Wettbewerbssprache, darf nicht null sein
     * @return Punktzahl ohne Tausendertrennzeichen und ohne unnötige Nachkommastellen
     */
    public static String formatPunkte(final int punkte, final Sprache sprache) {

        final Locale locale = switch (sprache) {
        case DE -> Locale.GERMANY;
        case EN -> Locale.UK;
        };

        final NumberFormat formatter = NumberFormat.getNumberInstance(locale);
        formatter.setGroupingUsed(false);
        formatter.setMinimumFractionDigits(2);
        formatter.setMaximumFractionDigits(2);

        return formatter.format(BigDecimal.valueOf(punkte, 2));
    }
}
