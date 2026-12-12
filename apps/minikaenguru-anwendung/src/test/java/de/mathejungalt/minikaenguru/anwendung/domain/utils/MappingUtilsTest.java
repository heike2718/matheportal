package de.mathejungalt.minikaenguru.anwendung.domain.utils;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

/**
 * MappingUtilsTest.
 */
public class MappingUtilsTest {

    @Test
    void should_normalizeToLowerCaseNullSafe_return_null_when_source_null() {

        // act
        final String result = MappingUtils.normalizeToLowerCaseNullSafe(null);

        // assert
        assertNull(result);
    }

    @ParameterizedTest
    @CsvSource({ "'', ''", "'   ', ''", "'  Schule Berlin-Mitte 2  ', 'schule berlin-mitte 2'", "'ÉÄÇ', 'éäç'",
            "'E\u0301A\u0308C\u0327', 'éäç'", "'ØŁß', 'øłß'" })
    void should_normalizeToLowerCaseNullSafe_return_the_expected_value(final String source,
            final String expectedResult) {

        // act
        final String result = MappingUtils.normalizeToLowerCaseNullSafe(source);

        // assert
        assertEquals(expectedResult, result);
    }
}
