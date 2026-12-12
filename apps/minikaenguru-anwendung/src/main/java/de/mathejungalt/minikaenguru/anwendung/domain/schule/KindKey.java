package de.mathejungalt.minikaenguru.anwendung.domain.schule;

import de.mathejungalt.minikaenguru.anwendung.domain.generated.Klassenstufe;
import de.mathejungalt.minikaenguru.anwendung.domain.generated.Sprache;

import lombok.Builder;
import lombok.EqualsAndHashCode;
import lombok.Getter;

/**
 * KindKey. Fachlich eindeutiger Schlüssel eines Kindes.
 */
@Getter
@Builder
@EqualsAndHashCode
public class KindKey {

    private Klassenstufe klassenstufe;

    private Sprache sprache;

    private String vorname;

    private String nachname;

    private String zusatz;

}
