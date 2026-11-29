package de.mathejungalt.minikaenguru.anwendung.infrastructure.resources;

import jakarta.inject.Inject;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.Response.Status;

import io.quarkus.security.Authenticated;

import de.mathejungalt.minikaenguru.anwendung.domain.teilnahmen.PrivatteilnahmeService;
import de.mathejungalt.minikaenguru.anwendung.domain.wettbewerbsdurchfuehrende.WettbewerbsdurchfuehrendeService;
import de.mathejungalt.minikaenguru.anwendung.infrastructure.generated.PrivatpersonApi;

@Authenticated
public class PrivatpersonResource implements PrivatpersonApi {

    @Inject
    WettbewerbsdurchfuehrendeService wettbewerbsdurchfuehrendeService;

    @Inject
    PrivatteilnahmeService privatteilnahmeService;

    @Override
    public Response loadMyAktuelleTeilnahme() {
        return Response.status(Status.OK).entity(privatteilnahmeService.loadAktuellePrivatteilnahme()).build();
    }

    @Override
    public Response loadMyWettbewerbskontext() {
        return Response.ok(wettbewerbsdurchfuehrendeService.loadMyWettbewerbskontext()).build();
    }

    @Override
    public Response privatpersonAnmelden() {
        return Response.status(Status.CREATED).entity(privatteilnahmeService.privatteilnahmeAnlegen()).build();
    }
}
