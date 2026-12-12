package de.mathejungalt.minikaenguru.anwendung.infrastructure.resources;

import jakarta.inject.Inject;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.Response.Status;

import io.quarkus.security.Authenticated;

import de.mathejungalt.minikaenguru.anwendung.domain.generated.KindRequest;
import de.mathejungalt.minikaenguru.anwendung.domain.schule.KlasseService;
import de.mathejungalt.minikaenguru.anwendung.domain.shared.PatternConstants;
import de.mathejungalt.minikaenguru.anwendung.infrastructure.generated.KlasseApi;

/**
 * KlasseResource.
 */
@Authenticated
public class KlasseResource implements KlasseApi {

    @Inject
    KlasseService klasseService;

    @Override
    public Response getKinder(
            @Pattern(regexp = PatternConstants.REGEXP_KUERZEL)
            @Size(max = PatternConstants.MAX_SIZE_KUERZEL_SCHULKATALOG) final String schuleId,
            @Pattern(regexp = PatternConstants.REGEXP_UUID)
            @Size(max = PatternConstants.MAX_SIZE_UUID) final String klasseId) {

        return Response.ok(klasseService.loadKinder(schuleId, klasseId)).build();
    }

    @Override
    public Response kindAnlegen(
            @Pattern(regexp = PatternConstants.REGEXP_KUERZEL)
            @Size(max = PatternConstants.MAX_SIZE_KUERZEL_SCHULKATALOG) final String schuleId,
            @Pattern(regexp = PatternConstants.REGEXP_UUID)
            @Size(max = PatternConstants.MAX_SIZE_UUID) final String klasseId,
            @Valid @NotNull final KindRequest kindRequest) {

        return Response
                .status(Status.CREATED)
                .entity(klasseService.kindAnlegen(schuleId, klasseId, kindRequest))
                .build();
    }

    @Override
    public Response kindAendern(
            @Pattern(regexp = PatternConstants.REGEXP_KUERZEL)
            @Size(max = PatternConstants.MAX_SIZE_KUERZEL_SCHULKATALOG) final String schuleId,
            @Pattern(regexp = PatternConstants.REGEXP_UUID)
            @Size(max = PatternConstants.MAX_SIZE_UUID) final String klasseId,
            @Pattern(regexp = PatternConstants.REGEXP_UUID)
            @Size(max = PatternConstants.MAX_SIZE_UUID) final String kindId,
            @Valid @NotNull final KindRequest kindRequest) {
        // TODO Auto-generated method stub
        throw new UnsupportedOperationException("Unimplemented method 'kindAendern'");
    }

    @Override
    public Response kindLoeschen(
            @Pattern(regexp = PatternConstants.REGEXP_KUERZEL)
            @Size(max = PatternConstants.MAX_SIZE_KUERZEL_SCHULKATALOG) final String schuleId,
            @Pattern(regexp = PatternConstants.REGEXP_UUID)
            @Size(max = PatternConstants.MAX_SIZE_UUID) final String klasseId,
            @Pattern(regexp = PatternConstants.REGEXP_UUID)
            @Size(max = PatternConstants.MAX_SIZE_UUID) final String kindId) {
        // TODO Auto-generated method stub
        throw new UnsupportedOperationException("Unimplemented method 'kindLoeschen'");
    }

}
