package de.mathejungalt.minikaenguru.anwendung.domain.utils;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import de.mathejungalt.minikaenguru.anwendung.domain.generated.Sprache;

import static org.junit.jupiter.api.Assertions.assertEquals;

/**
 * PunkteFormatterTest.
 */
public class PunkteFormatterTest {

    @ParameterizedTest
    @CsvSource({ "0, '0,00'", "1500, '15,00'", "1025, '10,25'", "2350, '23,50'", "1075, '10,75'", "7500, '75,00'" })
    void should_format_deutsch_with_komma(final int punkte, final String expectedResult) {

        // act
        final String result = PunkteFormatter.formatPunkte(punkte, Sprache.DE);

        // assert
        assertEquals(expectedResult, result);
    }

    @ParameterizedTest
    @CsvSource({ "0, '0.00'", "1500, '15.00'", "1025, '10.25'", "2350, '23.50'", "1075, '10.75'", "7500, '75.00'" })
    void should_format_englisch_with_punkt(final int punkte, final String expectedResult) {

        // act
        final String result = PunkteFormatter.formatPunkte(punkte, Sprache.EN);

        // assert
        assertEquals(expectedResult, result);
    }

}
